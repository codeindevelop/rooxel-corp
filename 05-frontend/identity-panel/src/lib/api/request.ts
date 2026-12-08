import { apiBaseUrl } from '@/config/env';
import { ApiError } from './errors';
import { buildUrl, serialiseBody } from './serializers';
import { getAuthBridge } from './auth-bridge';
import type { RequestOptions } from './types';

/**
 * Low-level HTTP execution.
 *
 * Responsibilities are deliberately narrow: build the URL, attach headers, run
 * fetch, and translate the outcome into `ApiError`. Authentication, token
 * refresh and retry policy live in `client.ts`/`interceptors.ts`.
 */

const DEFAULT_TIMEOUT_MS = 15_000;

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

let fetchImplementation: FetchLike = (input, init) => fetch(input, init);

/** Replace the fetch implementation (tests inject a mock here). */
export function setFetchImplementation(impl: FetchLike): void {
  fetchImplementation = impl;
}

/** Restore the real `fetch`. */
export function resetFetchImplementation(): void {
  fetchImplementation = (input, init) => fetch(input, init);
}

/**
 * Execute one HTTP request.
 *
 * @throws {ApiError} for every failure mode: non-2xx response, network error,
 *   timeout, cancellation and unparseable payloads.
 */
export async function performRequest<T>(options: RequestOptions): Promise<T> {
  const {
    path,
    method = 'GET',
    query,
    body,
    headers = {},
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    withAuth = true,
  } = options;

  const url = buildUrl(apiBaseUrl, path, query);
  const payload = serialiseBody(body);

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  };

  if (payload !== undefined && !(typeof FormData !== 'undefined' && payload instanceof FormData)) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (withAuth) {
    const token = getAuthBridge().getAccessToken();
    if (token) finalHeaders['Authorization'] = `Bearer ${token}`;
  }

  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  let response: Response;
  try {
    response = await fetchImplementation(url, {
      method,
      headers: finalHeaders,
      body: payload,
      signal: combinedSignal,
    });
  } catch (cause) {
    throw ApiError.fromFailure(cause);
  }

  const requestId = response.headers.get('x-request-id') ?? undefined;

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let parsed: unknown = undefined;

  if (text.length > 0) {
    try {
      parsed = JSON.parse(text);
    } catch (cause) {
      if (response.ok) {
        throw new ApiError({
          status: response.status,
          kind: 'parse',
          messages: ['The server returned a malformed response.'],
          requestId,
          cause,
        });
      }
      // Non-JSON error body (proxy/HTML error page) — fall through with text.
      parsed = text;
    }
  }

  if (!response.ok) {
    throw ApiError.fromResponse(response.status, parsed, requestId);
  }

  return parsed as T;
}
