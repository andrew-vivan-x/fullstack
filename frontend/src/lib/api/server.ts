// src/lib/api/server.ts
import "server-only";
import { API_URL } from "@/lib/config";

/** `path` is relative to API_URL, e.g. backendFetch("users?page=2") -> localhost:4000/api/users?page=2 */
export function backendFetch(
  path: string,
  { token, headers, ...init }: RequestInit & { token?: string } = {},
): Promise<Response> {
  const h = new Headers(headers);
  if (token) h.set("authorization", `Bearer ${token}`);
  if (typeof init.body === "string" && !h.has("content-type")) {
    h.set("content-type", "application/json");
  }
  // String join, not new URL(): new URL("/users", ".../api") would drop the /api prefix.
  return fetch(`${API_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`, {
    ...init,
    headers: h,
    cache: "no-store",
  });
}