import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";
import { EditProduct } from "@/products/components/EditProduct";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <DashboardPageLayout
      title="Edit product"
      back={{ href: "/admin/dashboard/products", label: "← Back to products" }}
      width="2xl"
    >
      <EditProduct id={id} />
    </DashboardPageLayout>
  );
}