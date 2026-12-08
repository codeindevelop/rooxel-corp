/**
 * Transport-level types shared by the whole application.
 *
 * These describe *how* a request is made and *how* Main API answers — never a
 * domain DTO. Domain shapes live next to the feature that owns them under
 * `src/modules/<feature>/types/`.
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** A single query-string value. Arrays are repeated: `?tag=a&tag=b`. */
export type QueryValue = string | number | boolean | null | undefined | ReadonlyArray<string | number>;

export type QueryParams = Record<string, QueryValue>;

export interface RequestOptions {
  /** Path after the version prefix, always starting with `/` (e.g. `/auth/me`). */
  path: string;
  method?: HttpMethod;
  query?: QueryParams;
  /** JSON-serialisable request body. `undefined` omits the body entirely. */
  body?: unknown;
  headers?: Record<string, string>;
  /**
   * Cancellation signal. TanStack Query hands its own `signal` to the query
   * function; forwarding it here aborts in-flight requests when a component
   * unmounts or the query key changes.
   */
  signal?: AbortSignal;
  /** Abort the request after this many milliseconds. Defaults to 15s. */
  timeoutMs?: number;
  /** Send the `Authorization` header. Defaults to `true`. */
  withAuth?: boolean;
}

/**
 * Error envelope produced by NestJS default exception handling
 * (`{ statusCode, message, error }`) and by validation pipes
 * (`message` is an array of constraint messages).
 */
export interface ApiErrorEnvelope {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  /** Present on 429 responses that carry a retry hint. */
  retryAfter?: number;
  /** Correlation id when the API provides one. */
  requestId?: string;
}

/**
 * Pagination envelope produced by Main API list endpoints
 * (see `SecurityController.getSecurityEvents`: `{ data, total, page, limit }`).
 */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

/** Standard token payload returned by every Main API authentication endpoint. */
export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  refreshExpiresIn: number;
  idToken?: string;
  sessionId?: string;
}
