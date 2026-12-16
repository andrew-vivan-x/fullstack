"use client";

import { useProduct } from "../products.hooks";
import { ProductForm } from "./ProductForm";

export function EditProduct({ id }: { id: string }) {
  const { data, error, isPending } = useProduct(id);

  if (isPending) return <p className="text-stone-600">Loading product…</p>;
  if (!data) return <p role="alert" className="text-red-700">{error?.message}</p>;
  return <ProductForm key={data.id} product={data} />;
}
