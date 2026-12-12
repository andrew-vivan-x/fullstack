// src/lib/api/client.ts (browser)
// Calls go to Next.js, which adds the access token from the httpOnly cookie and
// forwards them to Nest. On a 401 the session is refreshed once, then retried.
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { LOGIN_PATH } from "@/lib/auth/jwt";
import { toApiError } from "./error-handler";

// No default Content-Type: axios sets JSON or multipart (file uploads) itself.
const api = axios.create({
  baseURL: "/api/backend",
  timeout: 15_000,
  transitional: { clarifyTimeoutError: true },
});

/** For /api/auth/* only. No interceptors, so a 401 here never triggers a refresh. */
export const authClient = axios.create({
  baseURL: "/api/auth",
  timeout: 10_000,
  transitional: { clarifyTimeoutError: true },
});

let refreshing: Promise<void> | null = null;

/** One refresh at a time: shared within a tab, and queued across tabs. */
function refreshSession(): Promise<void> {
  refreshing ??= (async () => {
    const run = async () => {
      await authClient.post("/refresh");
    };
    // Two refreshes with the same token would trip the backend's reuse detection.
    if (navigator.locks) await navigator.locks.request("auth-refresh", run);
    else await run();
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

    return api(original);
  },
);

export default api;
