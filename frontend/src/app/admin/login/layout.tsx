// src/app/admin/login/layout.tsx
import { redirect } from "next/navigation";
import { HOME_PATH } from "@/lib/auth/jwt";
import { getSession } from "@/lib/auth/session";

export default async function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Full check (revocation + live role), so a stale cookie can't loop with the proxy
  if (await getSession()) redirect(HOME_PATH);
  return <>{children}</>;
}