// src/products/products.store.ts
'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { PublicProduct } from '@/products/products.public'

export type RecentProduct = {
  productId: string
  productName: string
  price: string
  image: string | null
}

const MAX_RECENT = 10

type RecentlyViewedState = {
  items: RecentProduct[] // most recent first
  addViewed: (product: PublicProduct) => void
  removeViewed: (productId: string) => void
  clearViewed: () => void
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],

      addViewed: (product) =>
        set((state) => {
          const entry: RecentProduct = {
            productId: product.productId,
            productName: product.productName,
            price: product.price,
            image: product.images?.[0] ?? null,
          }
          const rest = state.items.filter((i) => i.productId !== entry.productId)
          return { items: [entry, ...rest].slice(0, MAX_RECENT) }
        }),

      removeViewed: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      clearViewed: () => set({ items: [] }),
    }),
    {
      name: 'recently-viewed-products',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
)