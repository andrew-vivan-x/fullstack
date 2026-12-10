// src/products/products.public.ts
export type PublicProduct = {
  productId: string
  productName: string
  description: string
  images: string[]
  price: string
}

// Whitelist: only fields listed here ever reach the public API.
export function toPublicProductDTO(p: {
  productId: string
  productName: string
  description: string
  images: readonly string[]
  price: { toString(): string }
}): PublicProduct {
  return {
    productId: p.productId,
    productName: p.productName,
    description: p.description,
    images: [...p.images],
    price: Number(p.price.toString()).toFixed(2),
  }
}