import type { QueryParams, QueryValue } from './types';

/**
 * Request serialisation helpers.
 *
 * Kept separate from `request.ts` so the URL/body rules are unit-testable
 * without touching the network.
 */

/** Version segment appended to `VITE_API_BASE_URL` (Main API is URI-versioned). */
export const API_VERSION = 'v1';

export function serializeQuery(query?: QueryParams): string {
  if (!query) return '';

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null) continue;
        params.append(key, String(item));
      }
      continue;
    }
    params.append(
      key,
      String(value as Exclude<QueryValue, null | undefined | ReadonlyArray<string | number>>)
    );
  }

  const serialised = params.toString();
  return serialised ? `?${serialised}` : '';
}

export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const normalisedBase = baseUrl.replace(/\/+$/, '');
  const normalisedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalisedBase}/${API_VERSION}${normalisedPath}${serializeQuery(query)}`;
}

/**
 * Body serialiser that passes FormData through untouched and JSON-encodes
 * everything else, returning `undefined` when there is nothing to send.
 */
export function serialiseBody(body: unknown): BodyInit | undefined {
  if (body === undefined || body === null) return undefined;
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return body;
  }
  return JSON.stringify(body);
}
