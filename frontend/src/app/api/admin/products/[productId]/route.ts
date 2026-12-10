// src/app/api/admin/products/[productId]/route.ts
import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { requireSession } from "@/lib/auth/session";
import {
  PRODUCT_ID_REGEX,
  flattenIssues,
  productUpdateSchema,
  toProductDTO,
} from "@/products/admin/products.schema";

type Ctx = { params: Promise<{ productId: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  await requireSession();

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
      { product: toProductDTO(product) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("Admin get product failed:", e);
    return NextResponse.json(
      { error: "Could not load product" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  await requireSession();

  const { productId } = await params;
  if (!PRODUCT_ID_REGEX.test(productId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(flattenIssues(parsed.error), { status: 400 });
  }
  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  try {
    // update() returns null when no row matches the filter
    const product = await db.orm.public.Product.where({ productId }).update(
      parsed.data,
    );
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(toProductDTO(product));
  } catch (e) {
    console.error("Update product failed:", e);
    return NextResponse.json(
      { error: "Could not update product" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  await requireSession();

  const { productId } = await params;
  if (!PRODUCT_ID_REGEX.test(productId)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    // delete() returns the deleted row, or null when nothing matches
    const deleted = await db.orm.public.Product.where({ productId }).delete();
    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("Delete product failed:", e);
    return NextResponse.json(
      { error: "Could not delete product" },
      { status: 500 },
    );
  }
}
