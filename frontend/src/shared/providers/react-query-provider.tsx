// src/shared/providers/react-query-provider.tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

/** Status codes that should never be retried. */
const NON_RETRYABLE_STATUSES = new Set([
  0,    // Network / connection error (no status available)
  400,  // Bad request
  401,  // Unauthorized
  403,  // Forbidden
  404,  // Not found
  422,  // Validation error
  429,  // Rate limited
  503,  // Service unavailable (upstream down)
])

/**
 * Extract an HTTP status from whatever was thrown:
 * - custom fetch wrapper errors exposing `.status`
 * - Axios errors exposing `.response.status`
 * - anything else (e.g. fetch TypeError on network failure) -> 0
 */
function getErrorStatus(error: unknown): number {
  const e = error as { status?: unknown; response?: { status?: unknown } } | null
  const status = e?.status ?? e?.response?.status
  return typeof status === 'number' ? status : 0
}

export default function ReactQueryProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            refetchOnWindowFocus: false,
            retry: (failureCount, error: unknown) => {
              if (NON_RETRYABLE_STATUSES.has(getErrorStatus(error))) return false
              // Other transient errors (500, 502, 504, ...): retry once at most
              return failureCount < 1
            },
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}