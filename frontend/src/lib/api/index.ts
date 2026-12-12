// src/lib/api/index.ts : browser code imports from "@/lib/api"
export { default, authClient } from "./client";
export { login, logout, type User } from "./auth";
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
