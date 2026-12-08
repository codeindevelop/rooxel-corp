import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query';
import { useAuthStore, type CurrentUser, type SessionTokens } from '@/store';
import { authApi } from '../api/auth.api';
import { useAuthFlowStore } from '../store/auth-flow.store';

export function commitAuthenticatedSession(
  queryClient: QueryClient,
  tokens: SessionTokens,
  user: CurrentUser
): void {
  useAuthStore.getState().setSession(tokens, user);
  queryClient.setQueryData(queryKeys.auth.me(), user);
  useAuthFlowStore.getState().resetAllFlows();
}

export async function performLogout(queryClient: QueryClient): Promise<void> {
  const { refreshToken, clearSession } = useAuthStore.getState();
  try {
    await authApi.signOut(refreshToken);
  } finally {
    clearSession();
    useAuthFlowStore.getState().resetAllFlows();
    queryClient.clear();
  }
}
