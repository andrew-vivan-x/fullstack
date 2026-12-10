// app/api/auth/logout/route.ts
// Must live under /api/auth so the refresh cookie is sent with it.
import { NextResponse } from "next/server";
import { logout } from "@/lib/auth/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const ok = await logout(); // cookies are cleared either way
  return ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "Logout incomplete" }, { status: 500 });
}