/**
 * Shared API transport for the Identity Panel.
 *
 * Public surface — import from `@/lib/api`:
 *
 *   import { api, ApiError, type Paginated } from '@/lib/api';
 *
 * Module code should prefer its own `api/` directory, which wraps these
 * primitives with typed, feature-specific calls and exposes them through
 * TanStack Query hooks.
 */

export { api, apiClient, type ApiClient } from './client';
export { ApiError, isApiError, isAbortError, type ApiErrorKind } from './errors';
export {
  performRequest,
  setFetchImplementation,
  resetFetchImplementation,
  type FetchLike,
} from './request';
export { refreshSession, runWithAuthRetry, resetAuthInterceptors } from './interceptors';
export {
  configureAuthBridge,
  resetAuthBridge,
  getAuthBridge,
  type AuthBridge,
} from './auth-bridge';
export { buildUrl, serializeQuery, serialiseBody, API_VERSION } from './serializers';
export type {
  ApiErrorEnvelope,
  HttpMethod,
  Paginated,
  QueryParams,
  QueryValue,
  RequestOptions,
  TokenResponse,
} from './types';
