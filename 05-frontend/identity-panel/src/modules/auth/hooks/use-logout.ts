import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { performLogout } from '../actions/auth.actions';

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => performLogout(queryClient),
    onSettled: () => {
      navigate('/signin', { replace: true });
    },
  });
}
