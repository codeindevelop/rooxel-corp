import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { profileApi } from '../api/profile.api';
import { syncProfileUser } from '../actions/profile.actions';
import type { UpdateProfilePayload } from '../types/profile.types';

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => profileApi.updateProfile(payload),
    onSuccess: (updatedUser, variables) => {
      syncProfileUser(queryClient, updatedUser);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });

      const nextLocale = variables.locale ?? updatedUser.locale;
      if (nextLocale && nextLocale !== i18n.language) {
        void i18n.changeLanguage(nextLocale);
      }

      toast.success(t('profile.changesSaved'), {
        description: t('profile.profileUpdated'),
      });
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error)
          ? error.firstMessage
          : t('profile.saveFailed'),
      });
    },
  });
}

export function useResendVerificationEmail() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: () => profileApi.resendVerificationEmail(),
    onSuccess: () => {
      toast.success(t('auth.verificationEmailSent'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('errors.unknownError'),
      });
    },
  });
}
