import { useMutation } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type { MFASetupFormData } from '../types/auth.types';

export function useMfaSetup() {
  const setupMutation = useMutation({
    mutationFn: () => authApi.setupMfa(),
  });

  const enableMutation = useMutation({
    mutationFn: (data: MFASetupFormData) => authApi.enableMfa(data),
  });

  return {
    setupMutation,
    enableMutation,
  };
}
