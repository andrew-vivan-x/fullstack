// proxy.ts
import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, LOGIN_PATH, verifyAccessToken } from "@/lib/auth/jwt";

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // The login page is public. It redirects signed-in users itself, after the
  // full session check, which avoids loops with revoked tokens.
  if (pathname === LOGIN_PATH) return NextResponse.next();

  const token = req.cookies.get(ACCESS_COOKIE)?.value;
  const session = token ? await verifyAccessToken(token) : null;

  // Valid signature and not expired: let it through. Pages still run the
  // full check (revocation, live role) via requireSession().
  if (session) return NextResponse.next();

  // Missing or expired access token. The refresh cookie is scoped to /api/auth,
  // so it is invisible here: let the refresh route decide. It sets new cookies
  // and returns to this page, or sends the visitor to the login page.
  const refresh = new URL("/api/auth/refresh", req.url);
  refresh.searchParams.set("next", pathname + search);
  return NextResponse.redirect(refresh);
}

export const config = {
  matcher: ["/admin/:path*"],
};