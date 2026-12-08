import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { accountApi } from '../api/account.api';

export function useAccountVerificationEmail() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: () => accountApi.resendVerificationEmail(),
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
