import { z } from 'zod';
import { PRODUCT_ID_ALPHABET, PRODUCT_ID_LENGTH } from '../common/utils/nanoid.js';

const productName = z.string().trim().min(1).max(200);
const description = z.string().trim().max(5000);
const images = z.array(z.url({ protocol: /^https?$/ })).max(10);
// matches Decimal(10, 2); converted to a string for the database
const price = z
  .number()
  .positive()
  .max(99_999_999.99)
  .multipleOf(0.01)
  .transform((value) => value.toFixed(2));

export const createProductSchema = z.object({
  productName,
  description: description.default(''),
  images: images.default([]),
  price,
});
export type CreateProductDto = z.infer<typeof createProductSchema>;

// No defaults here, so a partial update never wipes description or images
export const updateProductSchema = z
  .object({ productName, description, images, price })
  .partial();
export type UpdateProductDto = z.infer<typeof updateProductSchema>;

export const listProductsSchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().trim().max(100).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc']).default('newest'),
});
export type ListProductsDto = z.infer<typeof listProductsSchema>;

export const productIdSchema = z
  .string()
  .regex(new RegExp(`^[${PRODUCT_ID_ALPHABET}]{${PRODUCT_ID_LENGTH}}$`));
