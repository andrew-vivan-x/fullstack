// src/products/products.types.ts
export interface Product {
  id: string;
  productName: string;
  description: string;
  images: string[];
  /** Decimal string, e.g. "249.00" */
  price: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedProducts {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type ProductSort = "newest" | "price_asc" | "price_desc";

export interface ListProductsParams {
  page: number;
  limit: number;
  search?: string;
  sort: ProductSort;
}

/** Body for POST and PATCH. The backend expects price as a number. */
export interface ProductPayload {
  productName: string;
  description: string;
  images: string[];
  price: number;
}
