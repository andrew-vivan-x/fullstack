// src/lib/api/nest-toast.ts
import { toApiError } from "./error-handler";

export type ToastLevel = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  level: ToastLevel;
  title: string;
  description?: string;
  /** Optional toast id for deduplication. */
  id?: string;
}

export type ShowToastFn = (msg: ToastMessage) => void;

/** Shows a toast for any error and returns the user-facing message. */
export function toastApiError(err: unknown, showToast: ShowToastFn, toastId?: string): string {
  const apiError = toApiError(err);
  if (apiError.isCanceled) return apiError.message;

  showToast({ level: "error", title: apiError.message, id: toastId });
  return apiError.message;
}
