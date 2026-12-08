import { api } from '@/lib/api';
import type { CurrentUser } from '@/store';
import { PROFILE_ENDPOINTS } from '../constants/profile.constants';
import { normalizeProfileUser } from '../lib/profile.utils';
import type { AvatarUploadResult, UpdateProfilePayload } from '../types/profile.types';

export const profileApi = {
  async getProfile(signal?: AbortSignal): Promise<CurrentUser> {
    const user = await api.get<CurrentUser>(PROFILE_ENDPOINTS.me, { signal });
    return normalizeProfileUser(user);
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<CurrentUser> {
    const updated = await api.patch<CurrentUser>(PROFILE_ENDPOINTS.me, payload);
    return normalizeProfileUser(updated);
  },

  uploadAvatar(file: File): Promise<AvatarUploadResult> {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post<AvatarUploadResult>(PROFILE_ENDPOINTS.avatar, formData);
  },

  deleteAvatar(): Promise<void> {
    return api.delete<void>(PROFILE_ENDPOINTS.avatar);
  },

  resendVerificationEmail(): Promise<void> {
    return api.post<void>(PROFILE_ENDPOINTS.resendVerification);
  },
};
