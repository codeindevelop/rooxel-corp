import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api';

/**
 * Application-wide TanStack Query configuration.
 *
 * There is exactly ONE QueryClient, created in `src/app/providers.tsx` by
 * calling this factory. Creating additional clients (module-level singletons,
 * component state) silently splits the cache and is a common source of
 * "why does my screen not update" bugs.
 *
 * Server state belongs to TanStack Query; client state (sidebar, theme,
 * toasts) belongs to Zustand in `src/store`. The two must not be conflated.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data that changes rarely (profile, identity record): reuse for a minute.
        staleTime: 60_000,
        // Keep unmounted data around long enough for a back-navigation to be instant.
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error) => {
          if (error instanceof ApiError) {
            // Cancelled requests must never be retried — the component is gone
            // or the query key changed.
            if (error.isAborted) return false;
            // 4xx (except 429) are deterministic: retrying cannot succeed.
            if (error.status >= 400 && error.status < 500 && !error.isRateLimited) {
              return false;
            }
            // Rate limits: let the caller decide via `retryAfter`.
            if (error.isRateLimited) return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        // A mutation that failed usually needs a human decision, not a retry.
        retry: false,
      },
    },
  });
}
