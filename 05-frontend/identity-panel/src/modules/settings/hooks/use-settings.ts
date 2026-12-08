import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { useAuthStore, useUIStore } from '@/store';
import { settingsApi } from '../api/settings.api';
import type { AppearanceFormData, LocalizationFormData } from '../types/settings.types';

export function useAppearanceSettings() {
  const { t } = useTranslation();
  const theme = useUIStore((state) => state.theme);
  const reducedMotion = useUIStore((state) => state.reducedMotion);
  const setTheme = useUIStore((state) => state.setTheme);
  const setReducedMotion = useUIStore((state) => state.setReducedMotion);

  const saveAppearance = (data: AppearanceFormData) => {
    setTheme(data.theme);
    setReducedMotion(data.reducedMotion);
    toast.success(t('settings.preferencesSaved'));
  };

  return {
    theme,
    reducedMotion,
    saveAppearance,
  };
}

export function useUpdateLocalization() {
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();

  return useMutation({
    mutationFn: (data: LocalizationFormData) =>
      settingsApi.updateLocalization({
        locale: data.language,
        timezone: data.timezone,
      }),
    onSuccess: (updatedUser, variables) => {
      useAuthStore.getState().setUser(updatedUser);
      queryClient.setQueryData(queryKeys.auth.me(), updatedUser);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      void i18n.changeLanguage(variables.language);
      toast.success(t('settings.preferencesSaved'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('settings.saveFailed'),
      });
    },
  });
}
