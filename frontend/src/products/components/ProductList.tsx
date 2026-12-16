"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProducts } from "../products.hooks";
import type { ProductSort } from "../products.types";
import { DeleteProductButton } from "./DeleteProductButton";

const ADMIN_PRODUCTS = "/admin/dashboard/products";
const LIMIT = 12;
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const control = "rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900";

export function ProductList() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ProductSort>("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = input.trim();
      if (next !== search) {
        setSearch(next);
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [input, search]);

  const { data, error, isPending, isPlaceholderData, refetch } = useProducts({
    page,
    limit: LIMIT,
    sort,
    search: search || undefined,
  });

  // Deleting the last item on a page would otherwise leave an empty page.
  if (data && !isPlaceholderData && page > Math.max(data.totalPages, 1)) {
    setPage(Math.max(data.totalPages, 1));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input type="search" value={input} maxLength={100} onChange={(e) => setInput(e.target.value)} placeholder="Search by name" aria-label="Search products" className={`${control} min-w-0 flex-1`} />
        <select value={sort} aria-label="Sort products" className={control} onChange={(e) => { setSort(e.target.value as ProductSort); setPage(1); }}>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <Link href={`${ADMIN_PRODUCTS}/new`} className="rounded-md bg-green-800 px-4 py-2 text-sm font-medium text-white hover:bg-green-900">
          Add product
        </Link>
      </div>

      {isPending ? (
        <p className="text-stone-600">Loading products…</p>
      ) : error && !data ? (
        <p role="alert" className="text-red-700">
          {error.message}{" "}
          <button type="button" onClick={() => refetch()} className="underline">Try again</button>
        </p>
      ) : data.items.length === 0 ? (
        <p className="text-stone-600">{search ? "No products match your search." : "No products yet. Add your first one."}</p>
      ) : (
        <ul className={`divide-y divide-stone-200 border-y border-stone-200 ${isPlaceholderData ? "opacity-60" : ""}`}>
          {data.items.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center gap-4 py-3">
              {product.images[0] ? (
                <img src={product.images[0]} alt="" className="size-14 rounded-md object-cover" />
              ) : (
                <div className="size-14 rounded-md bg-stone-100" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{product.productName}</p>
                <p className="text-sm tabular-nums text-stone-600">{inr.format(Number(product.price))}</p>
              </div>
              <Link href={`${ADMIN_PRODUCTS}/${product.id}/edit`} className="text-sm text-green-800 hover:underline">Edit</Link>
              <DeleteProductButton id={product.id} name={product.productName} />
            </li>
          ))}
        </ul>
      )}

      {data && data.totalPages > 1 && (
        <nav className="flex items-center justify-between text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${control} disabled:opacity-40`}>Previous</button>
          <span>Page {page} of {data.totalPages}</span>
          <button type="button" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className={`${control} disabled:opacity-40`}>Next</button>
        </nav>
      )}
    </div>
  );
}