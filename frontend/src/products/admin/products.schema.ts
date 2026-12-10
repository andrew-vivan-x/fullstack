import { z } from "zod";

export const PRODUCT_ID_REGEX = /^[A-Z0-9]{10}$/;
export const MAX_IMAGES = 10;

function isHttpUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

const productName = z
  .string()
  .trim()
  .min(1, "Product name is required")
  .max(200, "Product name must be 200 characters or fewer");

const description = z
  .string()
  .trim()
  .max(5000, "Description must be 5000 characters or fewer");

const images = z
  .array(
    z
      .string()
      .trim()
      .refine(isHttpUrl, "Each image must be a valid http(s) URL")
  )
  .max(MAX_IMAGES, `You can add up to ${MAX_IMAGES} images`);

// Accepts "199", "199.5", 199 → always outputs a 2-decimal string ("199.00")
const price = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .pipe(
    z
      .string()
      .regex(
        /^\d{1,8}(\.\d{1,2})?$/,
        "Price must be between 0 and 99999999.99 (max 2 decimals)"
      )
  )
  .transform((v) => Number(v).toFixed(2));

export const productCreateSchema = z.object({
  productName,
  description: description.default(""),
  images: images.default([]),
  price,
});

export const productUpdateSchema = z
  .object({ productName, description, images, price })
  .partial()
  .refine((o) => Object.keys(o).length > 0, "Nothing to update");

export type ProductInput = z.output<typeof productCreateSchema>;
export type ProductDTO = ProductInput & { productId: string };

export function toProductDTO(p: {
  productId: string;
  productName: string;
  description: string;
  images: readonly string[];
  price: { toString(): string };
}): ProductDTO {
  return {
    productId: p.productId,
    productName: p.productName,
    description: p.description,
    images: [...p.images],
    price: Number(p.price.toString()).toFixed(2),
  };
}

// First message per field, keyed by top-level field name
export function flattenIssues(error: z.ZodError): {
  error: string;
  fieldErrors: Record<string, string>;
} {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!(key in fieldErrors)) fieldErrors[key] = issue.message;
  }
  return {
    error: Object.values(fieldErrors)[0] ?? "Invalid input",
    fieldErrors,
  };
}