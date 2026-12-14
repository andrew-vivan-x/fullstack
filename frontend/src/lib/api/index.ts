// src/lib/api/index.ts : browser code imports from "@/lib/api". Auth lives in "@/auth".
export { default, authClient } from "./client";
export {
  ApiError,
  toApiError,
  extractNestMessage,
  hasUserMessage,
  safeApiCall,
  logApiError,
  isAxiosError,
  type ApiErrorResponse,
  type ApiResult,
} from "./error-handler";
export { toastApiError, type ToastMessage, type ToastLevel, type ShowToastFn } from "./nest-toast";