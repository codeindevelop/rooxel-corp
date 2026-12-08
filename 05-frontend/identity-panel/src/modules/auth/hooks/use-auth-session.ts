import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { isApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { authApi } from '../api/auth.api';

export function useAuthSession() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const storedUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  const hasTokens = Boolean(accessToken && refreshToken);

  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: ({ signal }) => authApi.getMe(signal),
    enabled: hasTokens,
    staleTime: 60_000,
    retry: false,
  });

  React.useEffect(() => {
    if (query.data) {
      setUser(query.data);
    }
  }, [query.data, setUser]);

  React.useEffect(() => {
    if (query.error && isApiError(query.error) && query.error.isUnauthorized) {
      clearSession();
    }
  }, [query.error, clearSession]);

  return {
    user: query.data ?? storedUser,
    isAuthenticated: hasTokens && !(isApiError(query.error) && query.error.isUnauthorized),
    isResolvingSession: hasTokens && !storedUser && query.isPending,
    isRefreshingSession: query.isFetching,
    sessionError: query.error ?? null,
    refetchSession: query.refetch,
  };
}
