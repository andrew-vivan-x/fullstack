// src/auth/index.ts : browser-only exports.
export { LoginForm } from "./components/auth.login-form";
export { login, logout, restoreSession } from "./auth.api";
export { SessionProvider, useCurrentUser } from "./auth.context";
export { useLogin, useLogout, useSession } from "./auth.hooks";
export { loginSchema, type LoginInput, type LoginFieldErrors } from "./auth.schema";
export type { AuthUser, Session, SessionUser, UserRole } from "./auth.types";