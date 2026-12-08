import { performRequest } from './request';
import { runWithAuthRetry } from './interceptors';
import type { RequestOptions } from './types';

/**
 * Application-facing API client.
 *
 * Composes the low-level transport (`request.ts`) with the authentication
 * interceptors (`interceptors.ts`) so every call site gets identical
 * behaviour: versioned URL, bearer token, timeout, cancellation, JSON
 * envelope parsing and a single transparent token refresh on 401.
 *
 * Screens never call `fetch` directly — they call this client (usually
 * through a TanStack Query hook in their module's `api/` directory).
 */

export interface ApiClient {
  /** Full control over one request. */
  request<T>(options: RequestOptions): Promise<T>;
  get<T>(path: string, options?: Omit<RequestOptions, 'path' | 'method' | 'body'>): Promise<T>;
  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'path' | 'method' | 'body'>): Promise<T>;
  put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'path' | 'method' | 'body'>): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'path' | 'method' | 'body'>): Promise<T>;
  delete<T>(path: string, options?: Omit<RequestOptions, 'path' | 'method' | 'body'>): Promise<T>;
}

function createApiClient(): ApiClient {
  const request = <T>(options: RequestOptions): Promise<T> =>
    runWithAuthRetry(() => performRequest<T>(options));

  return {
    request,
    get: (path, options) => request({ ...options, path, method: 'GET' }),
    post: (path, body, options) => request({ ...options, path, method: 'POST', body }),
    put: (path, body, options) => request({ ...options, path, method: 'PUT', body }),
    patch: (path, body, options) => request({ ...options, path, method: 'PATCH', body }),
    delete: (path, options) => request({ ...options, path, method: 'DELETE' }),
  };
}

export const apiClient: ApiClient = createApiClient();

/** Alias kept for readability at call sites: `api.get('/auth/me')`. */
export const api = apiClient;
