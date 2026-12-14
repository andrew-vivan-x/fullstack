// src/auth/auth.api.ts : browser -> NestJS
import api, {
  authClient,
  hasAccessToken,
  refreshSession,
  setAccessToken,
} from "@/lib/api/client";
import { toApiError } from "@/lib/api/error-handler";
import type { LoginInput } from "./auth.schema";
import type { AuthUser, Session, SessionUser } from "./auth.types";

export async function login(input: LoginInput): Promise<AuthUser> {
  try {
    const { data } = await authClient.post<Session>("/auth/login", input);
    setAccessToken(data.accessToken);
    return data.user;
  } catch (error) {
    throw toApiError(error);
  }
}

/**
 * The signed-in user as Nest sees them now, or null when signed out.
 * After a reload there is no token in memory, so the refresh cookie is exchanged for one first.
 */
export async function restoreSession(): Promise<SessionUser | null> {
  try {
    if (!hasAccessToken()) await refreshSession();
    const { data } = await api.get<SessionUser>("/auth/me");
    return data;
  } catch (error) {
    const apiError = toApiError(error);
    if (apiError.status === 401) return null;
    throw apiError;
  }
}

export async function logout(): Promise<void> {
  try {
    // `api`, not authClient: an expired access token is refreshed, then logout is retried.
    await api.post("/auth/logout");
  } catch (error) {
    throw toApiError(error);
  } finally {
    setAccessToken(null);
  }
}