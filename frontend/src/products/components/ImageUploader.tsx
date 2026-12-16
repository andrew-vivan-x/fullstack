"use client";

import type { ChangeEvent } from "react";
import toast from "react-hot-toast";
import { productsApi } from "../products.api";

const MAX_IMAGES = 10;
const MAX_BYTES = 5 * 1024 * 1024;

interface Props {
  value: string[];
  onChange: (images: string[]) => void;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
}

export function ImageUploader({ value, onChange, uploading, onUploadingChange }: Props) {
  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // allows picking the same file again

    if (files.length === 0) return;
    if (value.length + files.length > MAX_IMAGES) {
      toast.error(`Add up to ${MAX_IMAGES} images`);
      return;
    }
    if (files.some((file) => file.size > MAX_BYTES)) {
      toast.error("Each image must be 5 MB or smaller");
      return;
    }

    onUploadingChange(true);
    const results = await Promise.allSettled(files.map((file) => productsApi.uploadImage(file)));
    onChange([...value, ...results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []))]);

    const failed = results.find((r) => r.status === "rejected");
    if (failed) toast.error(failed.reason?.message ?? "Image upload failed");
    onUploadingChange(false);
  }

  return (
    <div className="mt-1 space-y-3">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {value.map((url, i) => (
            <li key={url} className="text-center">
              <img src={url} alt={`Product image ${i + 1}`} className="size-20 rounded-md object-cover" />
              <button type="button" disabled={uploading} onClick={() => onChange(value.filter((u) => u !== url))} className="text-sm text-red-700 disabled:opacity-50">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading || value.length >= MAX_IMAGES} onChange={handleFiles} aria-label="Upload product images" className="block text-sm" />
      {uploading && <p className="text-sm text-stone-600">Uploading…</p>}
    </div>
  );
}