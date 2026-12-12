// src/lib/api/error-handler.ts
import axios, { type AxiosError } from "axios";

/** NestJS default error body: { statusCode, message, error } */
export interface ApiErrorResponse {
  statusCode?: number;
  /** A string, or a list of strings from ValidationPipe. */
  message?: string | string[];
  /** Generic label such as "Bad Request". */
  error?: string;
  [key: string]: unknown;
}

/** The one error type used in the app. Created by toApiError(). */
export class ApiError extends Error {
  /** HTTP status code, or 0 for network, timeout and cancel errors. */
  readonly status: number;
  /** Every validation message, when the backend sends a list. */
  readonly messages: string[];
  readonly isCanceled?: boolean;
  readonly isTimeout?: boolean;
  readonly cause?: unknown;

  constructor(
    status: number,
    message: string,
    opts: {
      messages?: string[];
      isCanceled?: boolean;
      isTimeout?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.messages = opts.messages ?? [message];
    this.isCanceled = opts.isCanceled;
    this.isTimeout = opts.isTimeout;
    this.cause = opts.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isAxiosError(error: unknown): error is AxiosError<ApiErrorResponse> {
  return axios.isAxiosError<ApiErrorResponse>(error);
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isCancel(error)) {
    return new ApiError(0, "Request was cancelled.", { isCanceled: true, cause: error });
  }

  if (isAxiosError(error)) {
    if (error.response) {
      return extractNestMessage(error.response.status, error.response.data, error);
    }
    if (error.code === "ETIMEDOUT" || error.code === "ECONNABORTED") {
      return new ApiError(0, "The request timed out. Please try again.", {
        isTimeout: true,
        cause: error,
      });
    }
    if (error.code === "ERR_NETWORK") {
      return new ApiError(0, "Network error. Please check your connection.", { cause: error });
    }
  }

  if (error instanceof Error) return new ApiError(0, error.message, { cause: error });
  return new ApiError(0, "An unexpected error occurred.", { cause: error });
}

function getMessages(body: unknown): string[] {
  if (!body || typeof body !== "object") return [];
  const { message } = body as ApiErrorResponse;
  return [message].flat().filter((m): m is string => typeof m === "string" && m !== "");
}

export function hasUserMessage(body: unknown): boolean {
  return getMessages(body).length > 0;
}

function statusFallback(status: number): string {
  switch (status) {
    case 400: return "Invalid request. Please check your input.";
    case 401: return "Authentication required.";
    case 403: return "You do not have permission to perform this action.";
    case 404: return "The requested resource was not found.";
    case 413: return "The file is too large.";
    case 429: return "Too many requests. Please slow down and try again.";
    default:
      return status >= 500
        ? "Server error. Please try again later."
        : `Request failed (${status}).`;
  }
}

export function extractNestMessage(status: number, data: unknown, cause?: unknown): ApiError {
  // Never show server internals, and replace the throttler's technical message.
  const messages = status >= 500 || status === 429 ? [] : getMessages(data);
  return new ApiError(status, messages[0] ?? statusFallback(status), {
    messages: messages.length ? messages : undefined,
    cause,
  });
}

export function logApiError(error: unknown, context?: string): void {
  console.error(context ? `[${context}]` : "[API error]", error);
}

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };

/** Wraps an API call so it never throws. */
export async function safeApiCall<T>(
  apiCall: () => Promise<T>,
  context?: string,
): Promise<ApiResult<T>> {
  try {
    return { success: true, data: await apiCall() };
  } catch (err) {
    const error = toApiError(err);
    if (context) logApiError(error, context);
    return { success: false, error };
  }
}
