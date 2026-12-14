"use client";

import DashboardHeader from "@/dashboard/layout/DashboardHeader";
import DashboardSidebar from "@/dashboard/layout/DashboardSidebar";
import { SessionProvider, useSession } from "@/auth";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, error, isLoading } = useSession();

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-gray-600">
        Loading…
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center text-sm text-red-700">
        {error}
      </div>
    );
  }

  // Signed out: useSession is already redirecting to login.
  if (!user) return null;

  return (
    <SessionProvider user={user}>
      <div className="flex min-h-screen flex-col">
        <DashboardHeader email={user.email} role={user.role} />
        <div className="flex flex-1 flex-col md:flex-row">
          <DashboardSidebar />
          {/* No padding here: DashboardPageLayout owns page spacing */}
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </SessionProvider>
  );
}