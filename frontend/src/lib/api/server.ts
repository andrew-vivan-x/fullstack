// src/lib/api/server.ts : calls from the Next.js server to Nest. Never import in client components.
import "server-only";

// Include the /api prefix. Trailing slashes are stripped.
export const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:4000/api").replace(
  /\/+$/,
  "",
);

/** `path` is relative to BACKEND_URL, e.g. backendFetch("users?page=2") -> localhost:4000/api/users?page=2 */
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
  return fetch(`${BACKEND_URL}/${path.replace(/^\/+/, "")}`, {
    ...init,
    headers: h,
    cache: "no-store",
  });
}