// src/products/products.api.ts
'use client'

import { useQuery } from '@tanstack/react-query'
import type { PublicProduct } from '@/products/products.public'

export type Product = PublicProduct

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw Object.assign(new Error(`Request failed (${res.status})`), {
      status: res.status,
    })
  }
  return res.json() as Promise<T>
}

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async ({ signal }) => {
      const data = await fetchJson<{ products?: Product[] }>('/api/products', signal)
      return data.products ?? []
    },
  })
}

export function useProduct(productId: string | undefined) {
  return useQuery({
    queryKey: ['products', productId],
    queryFn: async ({ signal }) => {
      const data = await fetchJson<{ product: Product }>(
        `/api/products/${productId}`,
        signal
      )
      return data.product
    },
    enabled: !!productId,
  })
}