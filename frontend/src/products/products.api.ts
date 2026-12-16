import api, { toApiError } from "@/lib/api";
import type { ListProductsParams, PaginatedProducts, Product, ProductPayload } from "./products.types";

interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  allowed_formats: string;
  signature: string;
}

// The response interceptor only converts errors from `api` calls to ApiError; this covers the rest.
async function unwrap<T>(request: Promise<{ data: T }>): Promise<T> {
  try {
    return (await request).data;
  } catch (error) {
    throw toApiError(error);
  }
}

export const productsApi = {
  list: (params: ListProductsParams, signal?: AbortSignal) =>
    unwrap(api.get<PaginatedProducts>("/products", { params, signal })),
  get: (id: string, signal?: AbortSignal) =>
    unwrap(api.get<Product>(`/products/${id}`, { signal })),
  create: (payload: ProductPayload) => unwrap(api.post<Product>("/products", payload)),
  update: (id: string, payload: ProductPayload) =>
    unwrap(api.patch<Product>(`/products/${id}`, payload)),
  remove: (id: string) => unwrap(api.delete<void>(`/products/${id}`)),

  uploadImage: async (file: File): Promise<string> => {
    const { cloudName, apiKey, ...signed } = await unwrap(
      api.post<UploadSignature>("/products/upload-signature"),
    );

    const body = new FormData();
    body.append("file", file);
    body.append("api_key", apiKey);
    Object.entries(signed).forEach(([key, value]) => body.append(key, String(value)));

    // Plain fetch, so your API's cookies and headers are not sent to Cloudinary
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message ?? "Image upload failed");
    return data.secure_url;
  },
};