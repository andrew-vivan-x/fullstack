// src/auth/auth.service.ts : server only (route handlers, server components). Talks to Nest and owns the cookies.
import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/api/server";
import type { AuthUser, BackendSession } from "./auth.types";

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

async function setSession(session: BackendSession) {
  const store = await cookies();
  const refreshDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7;

  store.set(ACCESS_COOKIE, session.accessToken, {
    ...cookieOptions,
    maxAge: Number(session.expiresIn) || 900,
  });
  store.set(REFRESH_COOKIE, session.refreshToken, {
    ...cookieOptions,
    maxAge: refreshDays * 24 * 60 * 60,
  });
}

async function clearSession() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

/** The signed-in user as Nest sees them now, or null. Read-only, so safe in Server Components. */
export async function getSession(): Promise<AuthUser | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;

  try {
    const res = await backendFetch("auth/me", { token });
    if (!res.ok) return null;
    return (await res.json()) as AuthUser;
  } catch {
    return null; // Backend unreachable: treat as signed out.
  }
}

/** Passes a Nest error through so the browser's toApiError() can read it. */
async function forwardError(res: Response) {
  const body = await res.json().catch(() => ({}));
  return NextResponse.json(body, { status: res.status });
}

const unavailable = () =>
  NextResponse.json({ message: "Service unavailable" }, { status: 503 });

export async function loginSession(input: { email: string; password: string }) {
  try {
    const res = await backendFetch("auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (!res.ok) return forwardError(res);

    const session: BackendSession = await res.json();
    await setSession(session);
    return NextResponse.json({ user: session.user });
  } catch {
    return unavailable();
  }
}

function requestRefresh(refreshToken: string) {
  return backendFetch("auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
}

export async function refreshSession() {
  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    return NextResponse.json({ message: "Session expired" }, { status: 401 });
  }

  try {
    const res = await requestRefresh(refreshToken);
    if (!res.ok) {
      if (res.status === 401) await clearSession();
      return forwardError(res);
    }
    await setSession(await res.json());
    return new NextResponse(null, { status: 204 });
  } catch {
    return unavailable();
  }
}

export async function logoutSession() {
  const store = await cookies();
  let accessToken = store.get(ACCESS_COOKIE)?.value;
  let refreshToken = store.get(REFRESH_COOKIE)?.value;

  const revoke = () =>
    backendFetch("auth/logout", {
      method: "POST",
      token: accessToken,
      body: JSON.stringify({ refreshToken }),
    });

  try {
    let res = accessToken ? await revoke() : null;

    // Nest needs a valid access token to revoke the refresh token, so renew it if expired.
    if ((!res || res.status === 401) && refreshToken) {
      const renewed = await requestRefresh(refreshToken);
      if (renewed.ok) {
        ({ accessToken, refreshToken } = (await renewed.json()) as BackendSession);
        res = await revoke();
      }
    }
  } catch {
    // Backend unreachable: still sign the browser out.
  }

  await clearSession();
  return new NextResponse(null, { status: 204 });
}