// src/lib/api/server.ts : calls from the Next.js server to Nest. Never import in client components.
import "server-only";

export const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:4000";

export function backendFetch(
  path: string,
  { token, headers, ...init }: RequestInit & { token?: string } = {},
): Promise<Response> {
  const h = new Headers(headers);
  if (token) h.set("authorization", `Bearer ${token}`);
  if (typeof init.body === "string" && !h.has("content-type")) {
    h.set("content-type", "application/json");
  }
  return fetch(new URL(path, BACKEND_URL), {
    ...init,
    headers: h,
    cache: "no-store",
  });
}
