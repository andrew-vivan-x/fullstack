// lib/auth/session.ts
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import {
  ACCESS_COOKIE,
  ACCESS_TOKEN_TTL,
  HOME_PATH,
  REFRESH_COOKIE_PATH,
  REFRESH_TOKEN_TTL,
  verifyAccessToken,
  type Role,
  type Session,
} from "./jwt";

// Roles allowed to hold a session in this app. Add "user" here to open it up.
export const ALLOWED_ROLES: Role[] = ["admin", "superadmin"];

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
};

export const accessCookieOptions = {
  ...base,
  path: "/",
  maxAge: ACCESS_TOKEN_TTL,
};

export const refreshCookieOptions = {
  ...base,
  path: REFRESH_COOKIE_PATH,
  maxAge: REFRESH_TOKEN_TTL,
};

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifyAccessToken(token);
  if (!claims) return null;

  // Only populated on explicit logout (kills a token before its 15 min are up)
  const revoked = await db.orm.public.RevokedToken.first({ jti: claims.jti });
  if (revoked) return null;

  // Check the current account, so deleted or demoted users lose access at once
  const user = await db.orm.public.User.first({ id: claims.sub });
  if (!user) return null;
  const role = user.role as Role;
  if (!ALLOWED_ROLES.includes(role)) return null;

  return { ...claims, email: user.email, role };
}

/**
 * For server components / layouts. Cookies can't be set while rendering, so a
 * missing or expired access token goes through the refresh route, which sets
 * new cookies and redirects back to `nextPath`, or on to the login page.
 *
 * `nextPath` is optional: proxy.ts already returns expired page loads to the
 * right page, so shared data functions can call this without knowing the page.
 *
 * The refresh cookie is scoped to /api/auth, so pages can't see it. That's why
 * this always redirects instead of checking for the cookie first.
 */
export async function requireSession(
  nextPath: string = HOME_PATH
): Promise<Session> {
  const session = await getSession();
  if (session) return session;
  redirect(`/api/auth/refresh?next=${encodeURIComponent(nextPath)}`);
}