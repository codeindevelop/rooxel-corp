import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import { commitAuthenticatedSession } from '../actions/auth.actions';
import type { SignInFormData } from '../types/auth.types';

export function usePasswordLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SignInFormData) => authApi.signIn(data),
    onSuccess: (result) => {
      commitAuthenticatedSession(queryClient, result.tokens, result.user);
    },
  });
}
