// src/app/admin/dashboard/products/page.tsx
import Link from "next/link";
import DeleteProductButton from "@/products/admin/components/DeleteProductButton";
import { listProducts } from "@/products/admin/products.service";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";

// Always fetch fresh data so a newly created product shows up right after the redirect.
export const dynamic = "force-dynamic";

const BASE = "/admin/dashboard/products";

export default async function ProductsListPage() {
  // listProducts() checks the session first
  const products = await listProducts();

  return (
    <DashboardPageLayout
      width="full"
      title={`Products (${products.length})`}
      action={
        <Link
          href={`${BASE}/new`}
          className="block rounded-md bg-neutral-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-neutral-700"
        >
          New product
        </Link>
      }
    >
      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 p-10 text-center text-neutral-500">
          No products yet.
        </div>
      ) : (
        <ul className="space-y-3">
          {products.map((p) => (
            <li key={p.productId} className="relative">
              <Link
                href={`${BASE}/${p.productId}`}
                className="flex gap-5 rounded-lg border border-neutral-200 bg-white p-4 pr-24 transition hover:border-neutral-400 hover:shadow-sm"
              >
                <div className="shrink-0">
                  {p.images.length > 0 ? (
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.images[0]}
                        alt={p.productName}
                        className="h-28 w-28 rounded-md border border-neutral-200 object-cover"
                      />
                      {p.images.length > 1 && (
                        <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1.5 py-0.5 text-xs text-white">
                          +{p.images.length - 1}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-md bg-neutral-100 text-xs text-neutral-400">
                      No image
                    </div>
                  )}
                </div>

                <dl className="grid min-w-0 flex-1 grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Product ID", p.productId],
                    ["Product name", p.productName],
                    ["Price", `₹${p.price}`],
                    ["Description", p.description || "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs uppercase tracking-wide text-neutral-500">
                        {label}
                      </dt>
                      <dd className="line-clamp-2 break-words text-sm text-neutral-900">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <span aria-hidden className="self-center text-neutral-400">
                  →
                </span>
              </Link>
              <DeleteProductButton
                productId={p.productId}
                name={p.productName}
              />
            </li>
          ))}
        </ul>
      )}
    </DashboardPageLayout>
  );
}