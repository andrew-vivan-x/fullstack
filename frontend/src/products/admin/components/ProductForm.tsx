"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useController, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import type { z } from "zod";
import {
  MAX_IMAGES,
  productCreateSchema,
  type ProductDTO,
} from "@/products/admin/products.schema";
import {
  ApiError,
  useCreateProduct,
  useUpdateProduct,
  useUploadProductImage,
} from "@/products/admin/products.hooks";

// Input = what the fields hold (price may be a string or number).
// Output = what the schema returns after trimming/transforms; this is what we submit.
type FormInput = z.input<typeof productCreateSchema>;
type FormOutput = z.output<typeof productCreateSchema>;

const FIELDS = ["productName", "description", "price", "images"] as const;
type FieldName = (typeof FIELDS)[number];
const isField = (k: string): k is FieldName =>
  (FIELDS as readonly string[]).includes(k);

const inputClass =
  "mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-60";

export default function ProductForm({ product }: { product?: ProductDTO }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const create = useCreateProduct();
  const update = useUpdateProduct();
  const upload = useUploadProductImage();

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: {
      productName: product?.productName ?? "",
      description: product?.description ?? "",
      price: product?.price ?? "",
      images: product?.images ?? [],
    },
  });

  // images is edited by buttons, not an <input>, so it goes through a controller
  const { field: imagesField } = useController({ name: "images", control });
  const images = imagesField.value ?? [];

  const description = useWatch({ control, name: "description" }) ?? "";

  // Tracks the whole batch of uploads, so the button doesn't flicker between files.
  const [uploading, setUploading] = useState(false);
  // Keeps the form locked while navigating away after a successful save.
  const [redirecting, setRedirecting] = useState(false);

  const busy = isSubmitting || uploading || redirecting;

  async function handleFiles(files: File[]) {
    if (!files.length) return;
    clearErrors("images");

    const room = MAX_IMAGES - images.length;
    const picked = files.slice(0, room);
    const overLimit = files.length > room;

    setUploading(true);
    const uploaded: string[] = [];
    for (const file of picked) {
      try {
        const { url } = await upload.mutateAsync(file);
        uploaded.push(url);
      } catch (err) {
        toast.error(
          `${file.name}: ${err instanceof Error ? err.message : "Upload failed"}`
        );
      }
    }
    // Read the latest value: it may have changed while files were uploading
    if (uploaded.length) {
      imagesField.onChange([...(getValues("images") ?? []), ...uploaded]);
    }
    setUploading(false);
    if (overLimit) {
      setError("images", {
        type: "max",
        message: `You can add up to ${MAX_IMAGES} images`,
      });
    }
  }

  function removeImage(url: string) {
    imagesField.onChange(images.filter((u) => u !== url));
    clearErrors("images");
  }

  function makeCover(url: string) {
    imagesField.onChange([url, ...images.filter((u) => u !== url)]);
  }

  // Runs only after zod validation passed; `data` is already trimmed and normalised
  async function onSubmit(data: FormOutput) {
    try {
      const saved = product
        ? await update.mutateAsync({ productId: product.productId, data })
        : await create.mutateAsync(data);

      toast.success(product ? "Product updated" : "Product created");
      setRedirecting(true);

      // Both create and edit land on the product's view page.
      router.replace(
        `/admin/dashboard/products/${encodeURIComponent(saved.productId)}`
      );
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        // Server-side validation messages go under the matching field
        let shown = false;
        for (const [key, message] of Object.entries(err.fieldErrors)) {
          if (isField(key)) {
            setError(key, { type: "server", message });
            shown = true;
          }
        }
        toast.error(shown ? "Please fix the highlighted fields" : err.message);
      } else {
        toast.error(
          err instanceof ApiError
            ? err.message
            : "Network error. Check your connection and try again."
        );
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {product && (
        <p className="text-sm text-neutral-600">
          Product ID:{" "}
          <span className="font-mono text-neutral-900">{product.productId}</span>
        </p>
      )}

      {/* A disabled fieldset locks every control without RHF dropping their values */}
      <fieldset disabled={busy} className="min-w-0 space-y-6">
        <div>
          <label
            htmlFor="productName"
            className="block text-sm font-medium text-neutral-800"
          >
            Product name
          </label>
          <input
            id="productName"
            className={inputClass}
            maxLength={200}
            aria-invalid={Boolean(errors.productName)}
            {...register("productName")}
          />
          {errors.productName && (
            <p className="mt-1 text-sm text-red-700">
              {errors.productName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-neutral-800"
          >
            Price (₹)
          </label>
          <input
            id="price"
            inputMode="decimal"
            placeholder="199.00"
            className={inputClass + " max-w-48"}
            aria-invalid={Boolean(errors.price)}
            {...register("price")}
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-700">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-neutral-800"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={6}
            className={inputClass}
            maxLength={5000}
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
          <div className="mt-1 flex justify-between text-sm">
            <span className="text-red-700">{errors.description?.message}</span>
            <span className="text-neutral-500">{description.length}/5000</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <span className="block text-sm font-medium text-neutral-800">
              Images
            </span>
            <span className="text-sm text-neutral-500">
              {images.length}/{MAX_IMAGES}. The first image is the cover.
            </span>
          </div>

          {images.length > 0 && (
            <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {images.map((url, i) => (
                <li
                  key={url}
                  className="overflow-hidden rounded-md border border-neutral-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Product image ${i + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-2 p-2 text-xs">
                    {i === 0 ? (
                      <span className="font-medium text-emerald-800">Cover</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => makeCover(url)}
                        className="text-neutral-700 underline hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-emerald-600"
                      >
                        Make cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="text-red-700 underline hover:text-red-900 focus-visible:outline-2 focus-visible:outline-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {images.length < MAX_IMAGES && (
            <label className="mt-3 inline-flex cursor-pointer items-center rounded-md border border-dashed border-neutral-400 px-4 py-2 text-sm text-neutral-800 focus-within:ring-2 focus-within:ring-emerald-600 hover:bg-neutral-50">
              {uploading ? "Uploading…" : "Add images"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="sr-only"
                onChange={(e) => {
                  // Copy the files first: clearing the input also empties its FileList
                  const files = Array.from(e.target.files ?? []);
                  e.target.value = "";
                  void handleFiles(files);
                }}
              />
            </label>
          )}
          {errors.images && (
            <p className="mt-1 text-sm text-red-700">
              {errors.images.message ?? "Check the images"}
            </p>
          )}
        </div>
      </fieldset>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60"
        >
          {isSubmitting || redirecting
            ? "Saving…"
            : isEdit
              ? "Save changes"
              : "Create product"}
        </button>
      </div>
    </form>
  );
}