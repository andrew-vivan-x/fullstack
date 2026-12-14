// proxy.ts
import { NextRequest, NextResponse } from "next/server";
import { LOGIN_PATH } from "@/auth/auth.constants";

/**
 * A quick "is there a session?" redirect, not a security check: NestJS verifies
 * every API request. An expired access token is refreshed by the axios
 * interceptor on the first 401, so the refresh cookie is enough to get in.
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname === LOGIN_PATH) return NextResponse.next();

  if (req.cookies.has("access_token") || req.cookies.has("refresh_token")) {
    return NextResponse.next();
  }

  const login = new URL(LOGIN_PATH, req.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/admin/:path*"],
};