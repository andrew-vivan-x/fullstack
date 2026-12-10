// app/api/auth/refresh/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/jwt";
import { rotateRefreshToken } from "@/lib/auth/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// For fetch() calls from the client (see auth-fetch.ts)
export async function POST() {
  const result = await rotateRefreshToken();
  return NextResponse.json(
    { ok: result.ok },
    { status: result.ok ? 200 : 401, headers: { "Cache-Control": "no-store" } }
  );
}

// For page navigations (proxy.ts and requireSession send expired sessions here)
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("next") ?? "";
  // Same-site relative paths only: blocks open redirects like //evil.com
  const next =
    raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")
      ? raw
      : HOME_PATH;

  const result = await rotateRefreshToken();
  // "race" means another tab already set fresh cookies, so going back is right
  const target = result.ok || result.reason === "race" ? next : LOGIN_PATH;

  return NextResponse.redirect(new URL(target, req.url));
}