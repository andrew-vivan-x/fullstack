/** The columns we read from a product row. */
export interface ProductRow {
  publicId: string;
  productName: string;
  description: string;
  images: readonly string[];
  price: string;
  createdAt: Date;
  updatedAt: Date;
}

/** What the API returns. The internal BigInt id is never exposed. */
export interface ProductResponse extends Omit<ProductRow, 'publicId'> {
  id: string;
}

export interface PaginatedProducts {
  items: ProductResponse[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
