import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";
import { ProductForm } from "@/products/components/ProductForm";

export default function NewProductPage() {
  return (
    <DashboardPageLayout
      title="Add product"
      back={{ href: "/admin/dashboard/products", label: "← Back to products" }}
      width="2xl"
    >
      <ProductForm />
    </DashboardPageLayout>
  );
}