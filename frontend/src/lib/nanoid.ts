import { customAlphabet } from "nanoid";

// Uppercase letters + digits only, length 10 (36^10 ≈ 3.6e15 combinations)
export const PRODUCT_ID_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
export const PRODUCT_ID_LENGTH = 10;

export const generateProductId = customAlphabet(
  PRODUCT_ID_ALPHABET,
  PRODUCT_ID_LENGTH
);