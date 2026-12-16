"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useProducts } from "@/products/products.hooks";

const LIMIT = 12;
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const grid = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
const pageButton = "rounded-lg border border-gray-300 px-4 py-2 disabled:opacity-40";

export default function ProductsPage() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(input.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [input]);

  const { data, isPending, isError } = useProducts({
    page,
    limit: LIMIT,
    sort: "newest",
    search: search || undefined,
  });

  const products = data?.items ?? [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">Browse everything we have available.</p>
        </div>
        <input
          type="search"
          value={input}
          maxLength={100}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search products..."
          aria-label="Search products"
          className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20 sm:w-72"
        />
      </div>

      {isPending && (
        <div className={grid}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="aspect-square bg-gray-200" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 rounded bg-gray-200" />
                <div className="h-3 w-full rounded bg-gray-200" />
                <div className="h-4 w-1/3 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && !data && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Something went wrong while loading products.
        </div>
      )}

      {data && products.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-sm text-gray-500">
          {search ? "No products match your search." : "No products available yet."}
        </div>
      )}

      {products.length > 0 && (
        <div className={grid}>
          {products.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="group block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
                {p.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.images[0]}
                    alt={p.productName}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">No image</div>
                )}
              </div>
              <div className="space-y-2 p-4">
                <h2 className="line-clamp-1 text-base font-semibold text-gray-900">{p.productName}</h2>
                <p className="line-clamp-2 text-sm text-gray-500">{p.description}</p>
                <p className="pt-1 text-lg font-bold text-green-700">{inr.format(Number(p.price))}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-between text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={pageButton}>
            Previous
          </button>
          <span>Page {page} of {data.totalPages}</span>
          <button type="button" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className={pageButton}>
            Next
          </button>
        </nav>
      )}
    </main>
  );
}