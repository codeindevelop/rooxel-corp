/**
 * Bridge between the API transport and the auth store.
 *
 * `src/lib/api` must not import `src/store` (that would make the transport
 * depend on application state and create an import cycle through the store's
 * own API calls). Instead the store registers itself here once at bootstrap,
 * and the transport reads tokens through the bridge.
 */

import type { TokenResponse } from './types';

export interface AuthBridge {
  /** Current access token, or `null` when signed out. */
  getAccessToken(): string | null;
  /** Current refresh token, or `null` when signed out. */
  getRefreshToken(): string | null;
  /**
   * Persist the tokens produced by a successful silent refresh so subsequent
   * requests use the new access token.
   */
  onTokensRefreshed(tokens: TokenResponse): void;
  /**
   * Called when a refresh attempt fails, so the store can drop the session and
   * the router can send the user to `/signin`.
   */
  onSessionExpired(): void;
}

const passthrough: AuthBridge = {
  getAccessToken: () => null,
  getRefreshToken: () => null,
  onTokensRefreshed: () => undefined,
  onSessionExpired: () => undefined,
};

let bridge: AuthBridge = passthrough;

/** Called once by the auth store during application bootstrap. */
export function configureAuthBridge(next: AuthBridge): void {
  bridge = next;
}

/** Restore the default no-op bridge (used by tests). */
export function resetAuthBridge(): void {
  bridge = passthrough;
}

export function getAuthBridge(): AuthBridge {
  return bridge;
}
