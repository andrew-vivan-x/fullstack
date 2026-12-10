// src/products/RecentlyViewed.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { PublicProduct } from '@/products/products.public'
import { useRecentlyViewedStore } from '@/products/products.store'

const CURRENCY = '₹'

/** Drop this on the product detail page once the product has loaded. */
export function RecordView({ product }: { product: PublicProduct | undefined }) {
  const addViewed = useRecentlyViewedStore((s) => s.addViewed)

  useEffect(() => {
    if (product) addViewed(product)
    // re-run only when the product id changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.productId, addViewed])

  return null
}

export function RecentlyViewed({
  excludeId,
  title = 'Recently viewed',
}: {
  excludeId?: string
  title?: string
}) {
  const items = useRecentlyViewedStore((s) => s.items)
  const clearViewed = useRecentlyViewedStore((s) => s.clearViewed)

  // localStorage is client-only; wait for mount to avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const visible = items.filter((i) => i.productId !== excludeId)
  if (!mounted || visible.length === 0) return null

  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        <button
          type="button"
          onClick={clearViewed}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Clear
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {visible.map((p) => (
          <Link
            key={p.productId}
            href={`/products/${p.productId}`}
            className="group w-40 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
          >
            <div className="aspect-square overflow-hidden bg-gray-100">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image}
                  alt={p.productName}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                  No image
                </div>
              )}
            </div>
            <div className="space-y-1 p-3">
              <p className="line-clamp-1 text-sm font-medium text-gray-900">{p.productName}</p>
              <p className="text-sm font-bold text-green-700">
                {CURRENCY}
                {p.price}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}