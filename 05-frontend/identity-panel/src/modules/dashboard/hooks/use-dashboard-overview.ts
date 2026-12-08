import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query';
import { useSessions } from '@/modules/sessions';
import { useAuthStore } from '@/store';
import { dashboardApi } from '../api/dashboard.api';

export function computeSecurityScore(user: ReturnType<typeof useAuthStore.getState>['user']): number {
  let score = 40;
  if (user?.emailVerified) score += 20;
  if (user?.mfaEnabled) score += 25;
  if (user?.phoneVerified) score += 15;
  return Math.min(score, 100);
}

export function useDashboardOverview() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const sessionsQuery = useSessions();

  const activityQuery = useQuery({
    queryKey: queryKeys.auth.activity({ page: 1, limit: 10 }),
    queryFn: ({ signal }) => dashboardApi.getActivity({ page: 1, limit: 10 }, signal),
    enabled: isAuthenticated,
    retry: false,
  });

  return {
    user,
    securityScore: computeSecurityScore(user),
    sessionsQuery,
    activityQuery,
  };
}
