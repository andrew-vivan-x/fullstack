// src/app/admin/dashboard/layout.tsx
import DashboardHeader from "@/dashboard/layout/DashboardHeader";
import DashboardSidebar from "@/dashboard/layout/DashboardSidebar";
import { requireSession } from "@/lib/auth/session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // proxy.ts already handles expired tokens with the right return path, so this
  // only fails for revoked or demoted accounts, which end up at the login page.
  const session = await requireSession("/admin/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader email={session.email} role={session.role} />
      <div className="flex flex-1 flex-col md:flex-row">
        <DashboardSidebar />
        {/* No padding here: DashboardPageLayout owns page spacing */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}