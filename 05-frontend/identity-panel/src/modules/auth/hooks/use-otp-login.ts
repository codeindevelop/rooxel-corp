import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { commitAuthenticatedSession } from '../actions/auth.actions';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { OtpLoginRequestFormData, OtpLoginVerifyFormData } from '../types/auth.types';

export function useOtpLogin() {
  const queryClient = useQueryClient();
  const setOtpChallengeIdentifier = useAuthFlowStore((s) => s.setOtpChallengeIdentifier);
  const startOtpCooldown = useAuthFlowStore((s) => s.startOtpCooldown);

  const requestMutation = useMutation({
    mutationFn: (data: OtpLoginRequestFormData) => authApi.requestOtpLogin(data),
    onSuccess: (_result, variables) => {
      setOtpChallengeIdentifier(variables.identifier.trim());
      startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (data: OtpLoginVerifyFormData) => authApi.verifyOtpLogin(data),
    onSuccess: (result) => {
      commitAuthenticatedSession(queryClient, result.tokens, result.user);
    },
  });

  return {
    requestOtp: requestMutation,
    verifyOtp: verifyMutation,
  };
}
