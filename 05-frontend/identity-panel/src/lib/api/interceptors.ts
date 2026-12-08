import { ApiError } from './errors';
import { performRequest } from './request';
import { getAuthBridge } from './auth-bridge';
import type { TokenResponse } from './types';

/**
 * Authentication interceptors.
 *
 * A 401 means the access token expired. Rather than bouncing the user to the
 * sign-in screen, the client silently refreshes the session **once** and
 * replays the original request. Several concurrent 401s share a single refresh
 * call (single-flight) so a screen that fires five queries at once does not
 * fire five refreshes — which would race and invalidate the rotating refresh
 * token.
 */

let inFlightRefresh: Promise<boolean> | null = null;

/**
 * Exchange the stored refresh token for a fresh token pair.
 *
 * @returns `true` when a new token pair was obtained and persisted.
 */
export async function refreshSession(): Promise<boolean> {
  const bridge = getAuthBridge();
  const refreshToken = bridge.getRefreshToken();

  if (!refreshToken) {
    bridge.onSessionExpired();
    return false;
  }

  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const tokens = await performRequest<TokenResponse>({
        path: '/auth/refresh',
        method: 'POST',
        body: { refreshToken },
        withAuth: false,
        timeoutMs: 10_000,
      });

      if (!tokens?.accessToken || !tokens?.refreshToken) {
        bridge.onSessionExpired();
        return false;
      }

      bridge.onTokensRefreshed(tokens);
      return true;
    } catch {
      // Refresh failed for any reason (revoked, expired, network): the session
      // is no longer usable. Never surface this as an error toast — the guard
      // redirects to sign-in instead.
      bridge.onSessionExpired();
      return false;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

/**
 * Run `operation`, refreshing the session and retrying once if it fails with
 * 401. Any other failure is rethrown untouched.
 *
 * A second 401 after a successful refresh means the account itself rejected
 * the session — the retry is skipped so we never loop.
 */
export async function runWithAuthRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!isUnauthorized(error)) throw error;

    const refreshed = await refreshSession();
    if (!refreshed) throw error;

    return operation();
  }
}

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.isUnauthorized;
}

/** Reset module state between tests. */
export function resetAuthInterceptors(): void {
  inFlightRefresh = null;
}
