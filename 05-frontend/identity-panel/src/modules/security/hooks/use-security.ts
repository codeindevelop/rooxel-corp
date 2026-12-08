import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { useAuthStore } from '@/store';
import { securityApi } from '../api/security.api';

export function useSecurityDevices() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.security.devices(),
    queryFn: ({ signal }) => securityApi.getDevices(signal),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useSecurityPasskeys() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.security.passkeys(),
    queryFn: ({ signal }) => securityApi.getPasskeys(signal),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useSecurityEvents(page = 1, limit = 15) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: queryKeys.security.events({ page, limit }),
    queryFn: ({ signal }) => securityApi.getSecurityEvents({ page, limit }, signal),
    enabled: isAuthenticated,
    retry: false,
  });
}

export function useChangePassword() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      securityApi.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      toast.success(t('security.passwordChanged'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.passwordChangeFailed'),
      });
    },
  });
}

export function useMfaActions() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const setupMutation = useMutation({
    mutationFn: () => securityApi.setupMfa(),
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.mfaSetupFailed'),
      });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (code: string) => securityApi.verifyMfa(code),
    onSuccess: () => {
      if (user) {
        setUser({ ...user, mfaEnabled: true });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('security.mfaEnabled'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.invalidMfaCode'),
      });
    },
  });

  const disableMutation = useMutation({
    mutationFn: () => securityApi.disableMfa(''),
    onSuccess: () => {
      if (user) {
        setUser({ ...user, mfaEnabled: false });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('security.mfaDisabled'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.mfaDisableFailed'),
      });
    },
  });

  return { setupMutation, verifyMutation, disableMutation };
}

export function useRemoveDevice() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: (deviceId: string) => securityApi.removeDevice(deviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.security.devices() });
      toast.success(t('security.deviceRemoved'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.removeDeviceFailed'),
      });
    },
  });
}

export function useRegisterPasskey() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: () => securityApi.registerPasskey(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.security.passkeys() });
      toast.success(t('security.passkeyAdded'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('security.passkeyUnavailable'),
      });
    },
  });
}
