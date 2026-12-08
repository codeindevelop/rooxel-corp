import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { sessionsApi } from '../api/sessions.api';

export function useSessions() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.auth.sessions(),
    queryFn: ({ signal }) => sessionsApi.getSessions(signal),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useRevokeSession() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: (sessionId: string) => sessionsApi.revokeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.sessions() });
      toast.success(t('security.sessionRevoked'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.revokeFailed'),
      });
    },
  });
}

export function useRevokeAllSessions() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: () => sessionsApi.revokeAllOtherSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.sessions() });
      toast.success(t('security.allSessionsRevoked'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.revokeAllFailed'),
      });
    },
  });
}
