"use client";

import { useState } from "react";
import { useDeleteProduct } from "../products.hooks";

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const { mutate, isPending } = useDeleteProduct();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="text-sm text-red-700 hover:underline">
        Delete
      </button>
    );
  }

  return (
    <span className="flex gap-3 text-sm">
      <button type="button" disabled={isPending} onClick={() => mutate(id)} aria-label={`Confirm deleting ${name}`} className="font-semibold text-red-700 disabled:opacity-50">
        {isPending ? "Deleting…" : "Confirm delete"}
      </button>
      <button type="button" disabled={isPending} onClick={() => setConfirming(false)} className="text-stone-600">
        Cancel
      </button>
    </span>
  );
}
