import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { profileApi } from '../api/profile.api';

export function useProfile() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const storedUser = useAuthStore((state) => state.user);

  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: ({ signal }) => profileApi.getProfile(signal),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  return {
    ...query,
    user: query.data ?? storedUser,
  };
}
