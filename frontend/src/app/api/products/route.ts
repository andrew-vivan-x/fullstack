// src/app/api/products/route.ts
import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { toPublicProductDTO } from "@/products/products.public";

// Public, read-only.
export async function GET() {
  try {
    const products = await db.orm.public.Product.all();
    return NextResponse.json(
      { products: products.map(toPublicProductDTO) },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (e) {
    console.error("List products failed:", e);
    return NextResponse.json({ error: "Could not load products" }, { status: 500 });
  }
}