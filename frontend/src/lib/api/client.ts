// src/lib/api/client.ts (browser)
// Calls go straight to Nest. The access token lives in memory and is sent as a Bearer header.
// The refresh token is an httpOnly cookie set by Nest. On a 401 the session is refreshed once, then retried.
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { Session } from "@/auth/auth.types";
import { LOGIN_PATH } from "@/auth/auth.constants";
import { toApiError } from "./error-handler";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(
  /\/+$/,
  "",
);

/** Never persisted: lost on reload, restored through the refresh cookie. */
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function hasAccessToken() {
  return accessToken !== null;
}

// No default Content-Type: axios sets JSON or multipart (file uploads) itself.
const api = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  withCredentials: true,
  transitional: { clarifyTimeoutError: true },
});

/** For /auth/login and /auth/refresh only. No interceptors, so a 401 here never triggers a refresh. */
export const authClient = axios.create({
  baseURL: API_URL,
  timeout: 10_000,
  withCredentials: true,
  transitional: { clarifyTimeoutError: true },
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set("Authorization", `Bearer ${accessToken}`);
  return config;
});

let refreshing: Promise<Session> | null = null;

/** One refresh at a time: shared within a tab, and queued across tabs. Stores the new access token. */
export function refreshSession(): Promise<Session> {
  refreshing ??= (async () => {
    const run = async () => {
      try {
        const { data } = await authClient.post<Session>("/auth/refresh");
        accessToken = data.accessToken;
        return data;
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) accessToken = null;
        throw error;
      }
    };
    // Two refreshes with the same token would trip the backend's reuse detection.
    return navigator.locks ? navigator.locks.request("auth-refresh", run) : run();
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!original || original._retry || error.response?.status !== 401) {
      return Promise.reject(toApiError(error));
    }
    original._retry = true;

    try {
      await refreshSession();
    } catch (refreshError) {
      const apiError = toApiError(refreshError);
      // Only a 401 means the session is over. A server or network error does not.
      if (apiError.status === 401) {
        window.dispatchEvent(new CustomEvent("auth:expired"));
        window.location.assign(LOGIN_PATH);
      }
      return Promise.reject(apiError);
    }

    // The request interceptor attaches the new token on the retry.
    return api(original);
  },
);

export default api;