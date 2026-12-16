"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSaveProduct } from "../products.hooks";
import { productFormSchema, toFormValues, toPayload, type ProductFormValues } from "../products.schema";
import type { Product } from "../products.types";
import { ImageUploader } from "./ImageUploader";

const ADMIN_PRODUCTS = "/admin/dashboard/products";
const field = "mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-stone-900";

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const save = useSaveProduct(product?.id);
  const [uploading, setUploading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toFormValues(product),
  });

  const onSubmit = handleSubmit((values) =>
    save.mutate(toPayload(values), { onSuccess: () => router.push(ADMIN_PRODUCTS) }),
  );

  const message = (name: keyof ProductFormValues) =>
    errors[name] && <span role="alert" className="mt-1 block text-sm text-red-700">{errors[name]?.message}</span>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <label className="block text-sm font-medium">
        Product name
        <input {...register("productName")} className={field} />
        {message("productName")}
      </label>
      <label className="block text-sm font-medium">
        Price (₹)
        <input {...register("price")} inputMode="decimal" className={field} />
        {message("price")}
      </label>
      <label className="block text-sm font-medium">
        Description
        <textarea {...register("description")} rows={5} className={field} />
        {message("description")}
      </label>
      <div className="text-sm font-medium">
        Images (up to 10)
        <Controller
          name="images"
          control={control}
          render={({ field: images }) => (
            <ImageUploader value={images.value} onChange={images.onChange} uploading={uploading} onUploadingChange={setUploading} />
          )}
        />
        {message("images")}
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={save.isPending || uploading} className="rounded-md bg-green-800 px-4 py-2 font-medium text-white disabled:opacity-50">
          {save.isPending ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
        <button type="button" onClick={() => router.push(ADMIN_PRODUCTS)} className="px-4 py-2 text-stone-600">
          Cancel
        </button>
      </div>
    </form>
  );
}