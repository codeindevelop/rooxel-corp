import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { ForgotPasswordFormData, ResetPasswordFormData } from '../types/auth.types';

export function usePasswordRecovery() {
  const requestResetMutation = useMutation({
    mutationFn: (data: ForgotPasswordFormData) => authApi.forgotPassword(data),
  });

  const confirmResetMutation = useMutation({
    mutationFn: (data: ResetPasswordFormData) => authApi.resetPassword(data),
  });

  return {
    requestResetMutation,
    confirmResetMutation,
  };
}
