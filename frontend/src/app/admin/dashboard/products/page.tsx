import Link from "next/link";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";
import { ProductList } from "@/products/components/ProductList";

export default function ProductsPage() {
  return (
    <DashboardPageLayout
      title="Products"
      subtitle="Manage the products in your catalogue."
      width="6xl"
    >
      <ProductList />
    </DashboardPageLayout>
  );
}