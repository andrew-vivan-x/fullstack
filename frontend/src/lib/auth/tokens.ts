// lib/auth/tokens.ts
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/prisma/db";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_TOKEN_TTL,
  signAccessToken,
  verifyAccessToken,
  type Role,
} from "./jwt";
import {
  ALLOWED_ROLES,
  accessCookieOptions,
  refreshCookieOptions,
} from "./session";

// A just-rotated token used again within this window is a multi-tab race,
// not theft. Past it, reuse is treated as a stolen token.
const REUSE_GRACE_MS = 10_000;

/* ------------------------------------------------------------------ *
 * DB layer, written in the same style as your login/logout routes.
 * Not verified against your ORM, so check these two in particular:
 *   1. `.where({ ..., revokedAt: null })`   (null filter in object form)
 *   2. `.updateAndCount(...)` returning a number (mirrors deleteAndCount)
 * ------------------------------------------------------------------ */
const refreshTokens = () => db.orm.public.RefreshToken;
const revokedTokens = () => db.orm.public.RevokedToken;

const store = {
  findByHash: (tokenHash: string) => refreshTokens().first({ tokenHash }),

  insert: (userId: string, tokenHash: string, expiresAt: Date) =>
    refreshTokens().create({ userId, tokenHash, expiresAt }),

  /** Atomic claim: revokes only if still active. True if THIS call won. */
  async claim(tokenHash: string): Promise<boolean> {
    const count = await refreshTokens()
      .where({ tokenHash, revokedAt: null })
      .updateAndCount({ revokedAt: new Date() });
    return count === 1;
  },

  revokeAllForUser: (userId: string) =>
    refreshTokens().where({ userId }).update({ revokedAt: new Date() }),

  async blacklistJti(jti: string, expiresAt: Date) {
    if (await revokedTokens().first({ jti })) return;
    try {
      await revokedTokens().create({ jti, expiresAt });
    } catch (error) {
      // A parallel logout may have inserted it first
      if (!(await revokedTokens().first({ jti }))) throw error;
    }
  },

  async purgeExpired() {
    const now = new Date();
    await refreshTokens().where((t) => t.expiresAt.lt(now)).deleteAndCount();
    await revokedTokens().where((t) => t.expiresAt.lt(now)).deleteAndCount();
  },
};

/* ------------------------------ helpers ----------------------------- */

const hash = (raw: string) => createHash("sha256").update(raw).digest("hex");
const newRefreshToken = () => randomBytes(32).toString("base64url");

async function clearAuthCookies() {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, "", { ...accessCookieOptions, maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { ...refreshCookieOptions, maxAge: 0 });
}

/* ------------------------------ public API -------------------------- */

/** Call from the login route after the password check succeeds. */
export async function issueSession(user: {
  id: string;
  email: string;
  role: Role;
}) {
  const jar = await cookies();

  const accessToken = await signAccessToken(user);
  const refreshToken = newRefreshToken();

  await store.insert(
    user.id,
    hash(refreshToken),
    new Date(Date.now() + REFRESH_TOKEN_TTL * 1000)
  );

  jar.set(ACCESS_COOKIE, accessToken, accessCookieOptions);
  jar.set(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
}

export type RotateResult = { ok: true } | { ok: false; reason: string };

/** Validates the refresh cookie, rotates it, and issues a fresh pair. */
export async function rotateRefreshToken(): Promise<RotateResult> {
  const jar = await cookies();
  const raw = jar.get(REFRESH_COOKIE)?.value;
  if (!raw) return { ok: false, reason: "missing" };

  const tokenHash = hash(raw);
  const row = await store.findByHash(tokenHash);

  if (!row) {
    await clearAuthCookies();
    return { ok: false, reason: "unknown" };
  }

  if (row.revokedAt) {
    const age = Date.now() - new Date(row.revokedAt).getTime();
    if (age <= REUSE_GRACE_MS) {
      // Another tab just rotated it; the browser already holds the new cookie.
      // Don't clear cookies here or we would wipe that new pair.
      return { ok: false, reason: "race" };
    }
    // Reuse of an old token: assume theft, kill every session for this user.
    await store.revokeAllForUser(row.userId);
    await clearAuthCookies();
    return { ok: false, reason: "reuse" };
  }

  if (new Date(row.expiresAt).getTime() <= Date.now()) {
    await clearAuthCookies();
    return { ok: false, reason: "expired" };
  }

  // Re-check the live account (deleted / demoted users can't refresh)
  const user = await db.orm.public.User.first({ id: row.userId });
  const role = user?.role as Role | undefined;
  if (!user || !role || !ALLOWED_ROLES.includes(role)) {
    await store.revokeAllForUser(row.userId);
    await clearAuthCookies();
    return { ok: false, reason: "forbidden" };
  }

  // Atomic claim so two simultaneous requests can't both rotate the same token
  if (!(await store.claim(tokenHash))) return { ok: false, reason: "race" };

  await issueSession({ id: user.id, email: user.email, role });
  return { ok: true };
}

/**
 * Revokes the refresh token and the current access token, then clears cookies.
 * Cookies are always cleared. Returns false if revocation itself failed.
 */
export async function logout(): Promise<boolean> {
  const jar = await cookies();
  let ok = true;

  try {
    const raw = jar.get(REFRESH_COOKIE)?.value;
    if (raw) await store.claim(hash(raw));

    const accessToken = jar.get(ACCESS_COOKIE)?.value;
    const claims = accessToken ? await verifyAccessToken(accessToken) : null;
    if (claims) {
      await store.blacklistJti(claims.jti, new Date(claims.exp * 1000));
    }
  } catch (error) {
    console.error("Token revocation failed:", error);
    ok = false;
  }

  // Housekeeping only, so a failure here must not fail the logout
  try {
    await store.purgeExpired();
  } catch (error) {
    console.error("Expired token cleanup failed:", error);
  }

  await clearAuthCookies();
  return ok;
}