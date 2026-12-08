import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { commitAuthenticatedSession } from '../actions/auth.actions';
import { AUTH_POLICY } from '../constants/auth.constants';
import { useAuthFlowStore } from '../store/auth-flow.store';
import type { SignUpPayload, VerifyEmailFormData } from '../types/auth.types';

export function useRegistration() {
  const queryClient = useQueryClient();
  const setSignUpStep = useAuthFlowStore((s) => s.setSignUpStep);
  const setPendingVerificationTarget = useAuthFlowStore((s) => s.setPendingVerificationTarget);
  const startOtpCooldown = useAuthFlowStore((s) => s.startOtpCooldown);

  const registerMutation = useMutation({
    mutationFn: async (payload: SignUpPayload) => {
      const response = await authApi.signUp(payload);
      return { response, payload };
    },
    onSuccess: ({ response, payload }) => {
      if (!response.requiresVerification && response.tokens) {
        commitAuthenticatedSession(queryClient, response.tokens, response.user);
        return;
      }
      if (response.requiresVerification) {
        setPendingVerificationTarget(payload.email ?? payload.phoneNumber ?? payload.username);
        startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
        setSignUpStep(3);
      }
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: (data: VerifyEmailFormData) => authApi.verifyEmail(data),
  });

  const resendOtpMutation = useMutation({
    mutationFn: (identifier?: string) => authApi.resendVerificationEmail(identifier),
    onSuccess: () => {
      startOtpCooldown(AUTH_POLICY.otpResendCooldownSeconds);
    },
  });

  return {
    registerMutation,
    verifyOtpMutation,
    resendOtpMutation,
  };
}
