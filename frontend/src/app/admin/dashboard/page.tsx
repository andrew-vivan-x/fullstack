"use client";

import { useCurrentUser } from "@/auth";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";

export default function AdminDashboardPage() {
  // The layout only renders this page once the session is restored.
  const user = useCurrentUser();

  const lastLogin = user.lastLoginAt
    ? ` · last login ${new Date(user.lastLoginAt).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      })}`
    : "";

  return (
    <DashboardPageLayout
      title="Dashboard"
      subtitle={`Signed in as ${user.email} (${user.role})${lastLogin}`}
    >
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {["Users", "Listings", "Reports"].map((label) => (
          <div key={label} className="rounded-lg border p-4">
            <p className="text-sm text-gray-600">{label}</p>
            <p className="text-2xl font-semibold">—</p>
          </div>
        ))}
      </section>
    </DashboardPageLayout>
  );
}