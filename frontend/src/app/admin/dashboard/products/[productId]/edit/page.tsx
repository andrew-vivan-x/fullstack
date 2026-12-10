// src/app/admin/dashboard/products/[productId]/edit/page.tsx
import { notFound } from "next/navigation";
import ProductForm from "@/products/admin/components/ProductForm";
import { getProduct } from "@/products/admin/products.service";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  // getProduct() checks the session first, then validates the ID, so
  // signed-out visitors can't probe which IDs are valid.
  const product = await getProduct(productId);
  if (!product) notFound();

  return (
    <DashboardPageLayout width="2xl" title="Edit product">
      <ProductForm product={product} />
    </DashboardPageLayout>
  );
}