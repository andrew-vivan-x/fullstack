// app/api/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/prisma/db";
import { loginSchema } from "@/auth/auth.schema";
import type { Role } from "@/lib/auth/jwt";
import { ALLOWED_ROLES } from "@/lib/auth/session";
import { issueSession } from "@/lib/auth/tokens";

export const runtime = "nodejs";

const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);

// Basic brute-force protection. This is per server process and resets on restart.
// Use a shared store (such as Redis) if you run several instances or serverless.
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string) {
  const now = Date.now();
  for (const [k, v] of attempts) {
    if (v.resetAt <= now) attempts.delete(k);
  }
  const entry = attempts.get(key) ?? { count: 0, resetAt: now + WINDOW_MS };
  entry.count += 1;
  attempts.set(key, entry);
  return entry.count > MAX_ATTEMPTS;
}

const invalid = () =>
  NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  // Same schema as the form. The email comes back trimmed and lowercased.
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return invalid();
  const { email: normalizedEmail, password } = parsed.data;

  // x-forwarded-for is only trustworthy behind a proxy that sets it
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limitKey = `${ip}:${normalizedEmail}`;

  if (isRateLimited(limitKey)) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 }
    );
  }

  const user = await db.orm.public.User.first({ email: normalizedEmail });

  // Always compare, so response time does not reveal whether the email exists
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return invalid();

  const role = user.role as Role;
  if (!ALLOWED_ROLES.includes(role)) return invalid();

  attempts.delete(limitKey);

  await db.orm.public.User.where({ id: user.id }).update({
    lastLoginAt: new Date(),
  });

  // Sets the access_token and refresh_token cookies and stores the refresh hash
  await issueSession({ id: user.id, email: user.email, role });

  return NextResponse.json({ ok: true });
}