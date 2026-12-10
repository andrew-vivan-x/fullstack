// src/products/admin/products.service.ts
// Server-only data access. The session check lives here, so a page can't read
// products without it, even a page that is added later.
import "server-only";
import { db } from "@/prisma/db";
import { requireSession } from "@/lib/auth/session";
import { PRODUCT_ID_REGEX, toProductDTO, type ProductDTO } from "./products.schema";

export async function listProducts(): Promise<ProductDTO[]> {
  await requireSession();

  const rows = await db.orm.public.Product.all();
  return rows.map((row) => toProductDTO(row));
}

/** Returns null for a malformed or unknown ID. Auth runs before the ID check,
 *  so signed-out visitors can't probe which IDs are valid. */
export async function getProduct(productId: string): Promise<ProductDTO | null> {
  await requireSession();

  if (!PRODUCT_ID_REGEX.test(productId)) return null;

  const row = await db.orm.public.Product.where({ productId }).first();
  return row ? toProductDTO(row) : null;
}