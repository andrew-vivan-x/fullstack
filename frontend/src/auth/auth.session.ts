import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendFetch } from "@/lib/api/server";
import { LOGIN_PATH } from "./auth.constants";
import type { AuthUser } from "./auth.types";

type SessionUser = AuthUser & { lastLoginAt: string | null };

/** Cached per request, so a layout and its page share one call to Nest. */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return null;

  try {
    const res = await backendFetch("auth/me", {
      headers: { cookie: `access_token=${token}` },
    });
    if (!res.ok) return null;
    return (await res.json()) as SessionUser;
  } catch {
    return null;
  }
});

/** For admin pages: returns the user or redirects to login. */
export async function requireSession(returnPath: string): Promise<SessionUser> {
  const user = await getSession();
  if (!user || user.role === "user") {
    redirect(`${LOGIN_PATH}?next=${encodeURIComponent(returnPath)}`);
  }
  return user;
}