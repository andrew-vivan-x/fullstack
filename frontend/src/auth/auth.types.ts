// src/auth/auth.types.ts
export type UserRole = "user" | "admin" | "superadmin";

export type AuthUser = { id: string; email: string; role: UserRole };

/** What /auth/me returns. */
export type SessionUser = AuthUser & { lastLoginAt: string | null };

/** What Nest returns from /auth/login and /auth/refresh. The refresh token only travels in the httpOnly cookie. */
export type Session = { accessToken: string; expiresIn: number; user: AuthUser };