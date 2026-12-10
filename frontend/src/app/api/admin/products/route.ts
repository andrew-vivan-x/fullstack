// src/app/api/admin/products/route.ts
import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { requireSession } from "@/lib/auth/session";
import { generateProductId } from "@/lib/nanoid";
import {
  flattenIssues,
  productCreateSchema,
  toProductDTO,
} from "@/products/admin/products.schema";

export const runtime = "nodejs";

// POST /api/admin/products -> 201 ProductDTO
export async function POST(req: Request) {
  // Outside any try/catch, so an auth redirect or error is not swallowed
  await requireSession();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(flattenIssues(parsed.error), { status: 400 });
  }

  try {
    const product = await db.orm.public.Product.create({
      productId: generateProductId(),
      ...parsed.data,
    });
    return NextResponse.json(toProductDTO(product), { status: 201 });
  } catch (e) {
    console.error("Create product failed:", e);
    return NextResponse.json({ error: "Could not create product" }, { status: 500 });
  }
}