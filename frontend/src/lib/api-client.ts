// src/lib/api-client.ts (client-side)
// Fetch wrapper for every API call from the browser. On a 401 it refreshes the
// session once (shared across concurrent calls), then retries the request.
let refreshing: Promise<boolean> | null = null;

function refreshOnce(): Promise<boolean> {
  // One in-flight refresh at a time, so parallel 401s don't trigger
  // multiple rotations and trip reuse detection.
  refreshing ??= fetch("/api/auth/refresh", { method: "POST" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(input, init);
  if (res.status !== 401) return res;

  if (await refreshOnce()) return fetch(input, init);

  window.location.href = "/admin/login"; // keep in sync with LOGIN_PATH in lib/auth/jwt.ts
  return res;
}