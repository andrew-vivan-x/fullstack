// src/products/products.schema.ts
import { z } from "zod";
import type { Product, ProductPayload } from "./products.types";

export const productFormSchema = z.object({
  productName: z.string().trim().min(1, "Enter a product name").max(200, "Use 200 characters or fewer"),
  description: z.string().trim().max(5000, "Use 5000 characters or fewer"),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,8}(\.\d{1,2})?$/, "Enter a price like 249 or 249.50")
    .refine((v) => Number(v) > 0, "Price must be more than 0"),
  images: z.array(z.url({ protocol: /^https?$/ })).max(10, "Add up to 10 images"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export function toFormValues(product?: Product): ProductFormValues {
  return {
    productName: product?.productName ?? "",
    description: product?.description ?? "",
    price: product?.price ?? "",
    images: product?.images ?? [], // no .join("\n")
  };
}

export function toPayload(values: ProductFormValues): ProductPayload {
  return { ...values, price: Number(values.price) }; // no toLines()
}