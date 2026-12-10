// src/app/(sitepages)/products/[productId]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useProduct, type Product } from "@/products/products.api";
import { RecordView, RecentlyViewed } from "@/products/RecentlyViewed";
import { useRecentlyViewedStore } from "@/products/products.store";

const CURRENCY = "₹";

function Gallery({ product }: { product: Product }) {
  const images = product.images ?? [];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
        {images[activeIndex] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[activeIndex]}
            alt={product.productName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No image
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActiveIndex(i)}
              aria-label={`Show image ${i + 1}`}
              className={`aspect-square overflow-hidden rounded-lg border-2 bg-gray-100 transition ${
                i === activeIndex
                  ? "border-green-600"
                  : "border-transparent hover:border-gray-300"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const { data: product, isPending, isError, error } = useProduct(productId);
  const removeViewed = useRecentlyViewedStore((s) => s.removeViewed);

  const status = (error as { status?: number } | null)?.status;
  const notFound = status === 404 || status === 400;

  // Product was deleted or the id is invalid: drop it from recently viewed.
  useEffect(() => {
    if (notFound && productId) removeViewed(productId);
  }, [notFound, productId, removeViewed]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <RecordView product={product} />

      <Link
        href="/products"
        className="mb-6 inline-flex items-center text-sm font-medium text-gray-600 hover:text-green-700"
      >
        &larr; Back to products
      </Link>

      {isPending && (
        <div className="grid animate-pulse grid-cols-1 gap-10 md:grid-cols-2">
          <div className="aspect-square rounded-xl bg-gray-200" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded bg-gray-200" />
            <div className="h-6 w-1/4 rounded bg-gray-200" />
            <div className="h-4 w-full rounded bg-gray-200" />
            <div className="h-4 w-5/6 rounded bg-gray-200" />
          </div>
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {notFound
            ? "Product not found."
            : "Something went wrong while loading this product."}
        </div>
      )}

      {product && (
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <Gallery key={product.productId} product={product} />

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              {product.productName}
            </h1>
            <p className="mt-3 text-2xl font-bold text-green-700">
              {CURRENCY}
              {product.price}
            </p>
            <div className="mt-6 border-t border-gray-200 pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-gray-700">
                {product.description}
              </p>
            </div>
            <p className="mt-6 text-xs text-gray-400">Product ID: {product.productId}</p>
          </div>
        </div>
      )}

      <RecentlyViewed excludeId={product?.productId ?? productId} />
    </main>
  );
}