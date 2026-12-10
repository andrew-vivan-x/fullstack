// src/app/admin/dashboard/products/new/page.tsx
import { requireSession } from "@/lib/auth/session";
import ProductForm from "@/products/admin/components/ProductForm";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";

export default async function NewProductPage() {
  // The return path brings an expired session back to this page
  await requireSession("/admin/dashboard/products/new");

  return (
    <DashboardPageLayout width="2xl" title="New product">
      <ProductForm />
    </DashboardPageLayout>
  );
}