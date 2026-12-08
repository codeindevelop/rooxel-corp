import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query';
import { useAuthStore, type CurrentUser } from '@/store';

export function syncProfileUser(queryClient: QueryClient, user: CurrentUser): void {
  useAuthStore.getState().setUser(user);
  queryClient.setQueryData(queryKeys.auth.me(), user);
}

export function syncAvatarUrl(
  queryClient: QueryClient,
  avatarUrl: string | null
): void {
  const current = useAuthStore.getState().user;
  if (!current) return;
  const nextUser: CurrentUser = { ...current, avatarUrl };
  syncProfileUser(queryClient, nextUser);
}
