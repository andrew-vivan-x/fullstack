// src/app/admin/dashboard/page.tsx
import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { LOGIN_PATH } from "@/lib/auth/jwt";
import { requireSession } from "@/lib/auth/session";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";

export default async function AdminDashboardPage() {
  // Check here as well as in the layout, because layouts
  // don't re-run on client-side navigation between child routes.
  const session = await requireSession("/admin/dashboard");

  const user = await db.orm.public.User
    .where({ id: session.sub })
    .select("email", "role", "lastLoginAt")
    .first();
  if (!user) redirect(LOGIN_PATH);

  const lastLogin = user.lastLoginAt
    ? ` · last login ${user.lastLoginAt.toLocaleString("en-IN", {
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