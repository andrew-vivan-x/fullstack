// src/app/admin/dashboard/products/[productId]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/products/admin/products.service";
import { DashboardPageLayout } from "@/dashboard/layout/DashboardPageLayout";

export const dynamic = "force-dynamic";

const BASE = "/admin/dashboard/products";

export default async function ViewProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;

  // getProduct() checks the session first, then validates the ID, so
  // signed-out visitors can't probe which IDs are valid.
  const p = await getProduct(productId);
  if (!p) notFound();

  return (
    <DashboardPageLayout
      width="4xl"
      back={{ href: BASE, label: "← All products" }}
      title={p.productName}
      subtitle={p.productId}
      action={
        <Link
          href={`${BASE}/${p.productId}/edit`}
          className="block rounded-md bg-neutral-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-neutral-700"
        >
          Edit
        </Link>
      }
    >
      {p.images.length > 0 ? (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {p.images.map((src, i) => (
            <a key={`${src}-${i}`} href={src} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${p.productName} ${i + 1}`}
                className="aspect-square w-full rounded-lg border border-neutral-200 object-cover"
              />
            </a>
          ))}
        </div>
      ) : (
        <div className="mb-6 flex h-40 items-center justify-center rounded-lg bg-neutral-100 text-sm text-neutral-400">
          No image
        </div>
      )}

      <dl className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
        {[
          ["Product ID", p.productId],
          ["Product name", p.productName],
          ["Price", `₹${p.price}`],
          ["Description", p.description || "—"],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-3 gap-4 p-4">
            <dt className="text-sm text-neutral-500">{label}</dt>
            <dd className="col-span-2 whitespace-pre-wrap break-words text-sm text-neutral-900">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </DashboardPageLayout>
  );
}