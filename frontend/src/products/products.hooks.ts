// src/products/products.hooks.ts
"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { toastApiError, type ShowToastFn } from "@/lib/api";
import { productsApi } from "./products.api";
import type { ListProductsParams, ProductPayload } from "./products.types";

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params: ListProductsParams) => [...productKeys.lists(), params] as const,
  detail: (id: string) => [...productKeys.all, "detail", id] as const,
};

const showToast: ShowToastFn = ({ level, title, description, id }) => {
  const message = description ? `${title}: ${description}` : title;
  const kind: string = level;

  if (kind === "error") return toast.error(message, { id });
  if (kind === "success") return toast.success(message, { id });
  return toast(message, { id }); // warning, info, etc.
};

const onError = (error: Error) => {
  toastApiError(error, showToast);
};

export function useProducts(params: ListProductsParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => productsApi.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => productsApi.get(id, signal),
  });
}

/** Creates when no id is given, otherwise updates. */
export function useSaveProduct(id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductPayload) =>
      id ? productsApi.update(id, payload) : productsApi.create(payload),
    onSuccess: (product) => {
      client.setQueryData(productKeys.detail(product.id), product);
      toast.success(id ? "Changes saved" : "Product added");
      return client.invalidateQueries({ queryKey: productKeys.lists() });
    },
    onError,
  });
}

export function useDeleteProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: productsApi.remove,
    onSuccess: (_, id) => {
      client.removeQueries({ queryKey: productKeys.detail(id) });
      toast.success("Product deleted");
      return client.invalidateQueries({ queryKey: productKeys.lists() });
    },
    onError,
  });
}