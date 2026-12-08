import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { VerifyEmailFormData } from '../types/auth.types';

export function useEmailVerification() {
  const startOtpCooldown = useAuthFlowStore((s) => s.startOtpCooldown);

  const verifyMutation = useMutation({
    mutationFn: (data: VerifyEmailFormData) => authApi.verifyEmail(data),
  });

  const resendMutation = useMutation({
    mutationFn: (identifier?: string) => authApi.resendVerificationEmail(identifier),
    onSuccess: () => {
      startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
    },
  });

  return {
    verifyMutation,
    resendMutation,
  };
}
