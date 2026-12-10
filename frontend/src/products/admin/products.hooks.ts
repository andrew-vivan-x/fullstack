// src/products/admin/products.hooks.ts
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ApiError,
  productsApi,
  type ProductCreateInput,
  type ProductDTO,
  type ProductUpdateInput,
} from "./products.api";

// Re-exported so existing imports (e.g. ProductForm) keep working.
export { ApiError };
export type { ProductCreateInput, ProductDTO, ProductUpdateInput };

export const productKeys = {
  list: ["products", "list"] as const,
  detail: (productId: string) => ["products", "detail", productId] as const,
};

/* ----------------------------- Queries ----------------------------- */

export function useProducts() {
  return useQuery({
    queryKey: productKeys.list,
    queryFn: productsApi.list,
  });
}

export function useProduct(productId: string | undefined) {
  return useQuery({
    queryKey: productKeys.detail(productId ?? ""),
    queryFn: () => productsApi.get(productId!),
    enabled: !!productId,
  });
}

/* ----------------------------- Mutations ----------------------------- */

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProductCreateInput) => productsApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: productKeys.list }),
  });
}

// productId is a mutation variable so the form can call this hook in create mode too.
export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: ProductUpdateInput }) =>
      productsApi.update(productId, data),
    onSuccess: (product, { productId }) => {
      qc.setQueryData(productKeys.detail(productId), product);
      qc.invalidateQueries({ queryKey: productKeys.list });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => productsApi.remove(productId),
    onSuccess: (_data, productId) => {
      qc.removeQueries({ queryKey: productKeys.detail(productId) });
      qc.invalidateQueries({ queryKey: productKeys.list });
    },
  });
}

export function useUploadProductImage() {
  return useMutation({
    mutationFn: (file: File) => productsApi.uploadImage(file),
  });
}