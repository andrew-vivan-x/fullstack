"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ApiError, useDeleteProduct } from "@/products/admin/products.hooks";

export default function DeleteProductButton({
  productId,
  name,
}: {
  productId: string;
  name: string;
}) {
  const router = useRouter();
  const del = useDeleteProduct();

  async function handleClick() {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await del.mutateAsync(productId);
      toast.success("Product deleted");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Network error. Try again."
      );
    }
  }

  return (
    <div className="absolute right-3 top-3 z-10">
      <button
        type="button"
        onClick={handleClick}
        disabled={del.isPending}
        className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        {del.isPending ? "Deleting…" : "Delete"}
      </button>
    </div>
  );
}