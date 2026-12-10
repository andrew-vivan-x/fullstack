// src/app/api/products/[productId]/route.ts
import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { PRODUCT_ID_REGEX } from "@/products/admin/products.schema";
import { toPublicProductDTO } from "@/products/products.public";

type Ctx = { params: Promise<{ productId: string }> };

// Public, read-only. Admin detail/update/delete live under /api/products/admin/[productId].
export async function GET(_req: Request, { params }: Ctx) {
  const { productId } = await params;
  if (!PRODUCT_ID_REGEX.test(productId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    const product = await db.orm.public.Product.where({ productId }).first();
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(
      { product: toPublicProductDTO(product) },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (e) {
    console.error("Get product failed:", e);
    return NextResponse.json(
      { error: "Could not load product" },
      { status: 500 },
    );
  }
}
