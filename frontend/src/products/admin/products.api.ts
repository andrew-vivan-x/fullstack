// src/products/admin/products.api.ts
// Client-side API calls for products. Every call goes through apiFetch, so an
// expired access token refreshes and retries once, in this one place.
import type { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import type {
  ProductDTO,
  productCreateSchema,
  productUpdateSchema,
} from "@/products/admin/products.schema";

export type { ProductDTO };
export type ProductCreateInput = z.input<typeof productCreateSchema>;
export type ProductUpdateInput = z.input<typeof productUpdateSchema>;

/* ----------------------------- Config ----------------------------- */

const PUBLIC_LIST_URL = "/api/products";
// Single source of truth for the admin API. Must match src/app/api/admin/products/...
const ADMIN_URL = "/api/admin/products";
const UPLOAD_URL = `${ADMIN_URL}/upload`;

const itemUrl = (productId: string) =>
  `${ADMIN_URL}/${encodeURIComponent(productId)}`;

/* ----------------------------- Errors ----------------------------- */

// fieldErrors comes from the 400 body that flattenIssues() produces on the server.
export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/* ----------------------------- Fetch helper ----------------------------- */

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(url, init);

  if (!res.ok) {
    // Body may be plain text/HTML (e.g. a Next.js 404), so never assume JSON.
    const body = await res.json().catch(() => undefined);
    const message =
      res.status === 401
        ? "Your session has expired. Please sign in again."
        : typeof body?.error === "string"
          ? body.error
          : `Request failed (${res.status})`;
    const fieldErrors =
      body?.fieldErrors && typeof body.fieldErrors === "object" ? body.fieldErrors : undefined;
    throw new ApiError(res.status, message, fieldErrors);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function jsonBody(method: "POST" | "PATCH", data: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

/* ----------------------------- API ----------------------------- */

export const productsApi = {
  // GET /api/products -> { products }   (public, CDN-cached up to 60s)
  list: async () =>
    (await request<{ products: ProductDTO[] }>(PUBLIC_LIST_URL)).products,

  // GET /api/admin/products/[productId] -> { product }
  get: async (productId: string) =>
    (await request<{ product: ProductDTO }>(itemUrl(productId))).product,

  // POST /api/admin/products -> ProductDTO
  create: (data: ProductCreateInput) =>
    request<ProductDTO>(ADMIN_URL, jsonBody("POST", data)),

  // PATCH /api/admin/products/[productId] -> ProductDTO (not wrapped in { product })
  update: (productId: string, data: ProductUpdateInput) =>
    request<ProductDTO>(itemUrl(productId), jsonBody("PATCH", data)),

  // DELETE /api/admin/products/[productId] -> 204 No Content
  remove: (productId: string) =>
    request<void>(itemUrl(productId), { method: "DELETE" }),

  // POST (multipart) /api/admin/products/upload -> { url }
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append("file", file); // no Content-Type header; the browser sets the boundary
    return request<{ url: string }>(UPLOAD_URL, { method: "POST", body: form });
  },
};