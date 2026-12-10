// lib/auth/jwt.ts
import { SignJWT, jwtVerify } from "jose";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
export const ACCESS_TOKEN_TTL = 60 * 15; // 15 minutes (seconds)
export const REFRESH_TOKEN_TTL = 60 * 60 * 24 * 14; // 14 days (seconds)
// The refresh cookie is only sent to these endpoints, never on page or normal API requests
export const REFRESH_COOKIE_PATH = "/api/auth";

export const LOGIN_PATH = "/admin/login";
export const HOME_PATH = "/admin/dashboard";

const ISSUER = "app";

export type Role = "user" | "admin" | "superadmin";
export type Session = {
  sub: string;
  email: string;
  role: Role;
  jti: string;
  exp: number; // unix seconds
};

const isRole = (v: unknown): v is Role =>
  v === "user" || v === "admin" || v === "superadmin";

const key = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(s);
};

export async function signAccessToken(user: {
  id: string;
  email: string;
  role: Role;
}) {
  return new SignJWT({ email: user.email, role: user.role, typ: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer(ISSUER)
    .setJti(crypto.randomUUID())
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL}s`)
    .sign(key());
}

export async function verifyAccessToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, key(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
    });
    if (payload.typ !== "access") return null;
    if (!payload.sub || !payload.jti || !payload.exp) return null;
    if (!isRole(payload.role)) return null;
    return {
      sub: payload.sub,
      email: payload.email as string,
      role: payload.role,
      jti: payload.jti,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}