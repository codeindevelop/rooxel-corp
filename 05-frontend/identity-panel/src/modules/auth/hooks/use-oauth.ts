import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { commitAuthenticatedSession } from '../actions/auth.actions';
import { OAUTH_STATE_STORAGE_KEY } from '../constants/auth.constants';
import type { OAuthProvider } from '../types/auth.types';

interface StoredOAuthState {
  state: string;
  provider: OAuthProvider;
  callbackUrl: string;
}

export function readAndClearStoredOAuthState(): StoredOAuthState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY);
    return JSON.parse(raw) as StoredOAuthState;
  } catch {
    return null;
  }
}

export function useOAuth() {
  const queryClient = useQueryClient();

  const beginOAuth = (provider: OAuthProvider, callbackUrl: string) => {
    const authorizeUrl = authApi.createOAuthAuthorizeUrl(provider, callbackUrl);
    window.location.assign(authorizeUrl);
  };

  const completeOAuthMutation = useMutation({
    mutationFn: (params: {
      provider?: OAuthProvider | null;
      code: string;
      state?: string | null;
    }) => authApi.exchangeOAuthCode(params),
    onSuccess: (result) => {
      commitAuthenticatedSession(queryClient, result.tokens, result.user);
    },
  });

  return {
    beginOAuth,
    completeOAuthMutation,
  };
}
