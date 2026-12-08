import { api } from '@/lib/api';
import { ACCOUNT_ENDPOINTS } from '../constants/account.constants';

export const accountApi = {
  resendVerificationEmail(): Promise<void> {
    return api.post<void>(ACCOUNT_ENDPOINTS.resendVerification);
  },
};
