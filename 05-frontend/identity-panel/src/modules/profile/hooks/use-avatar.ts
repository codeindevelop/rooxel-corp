import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { profileApi } from '../api/profile.api';
import { syncAvatarUrl } from '../actions/profile.actions';
import { AVATAR_ACCEPTED_MIME_PREFIX, AVATAR_MAX_BYTES } from '../constants/profile.constants';

export function useAvatarActions() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => profileApi.uploadAvatar(file),
    onSuccess: (result) => {
      syncAvatarUrl(queryClient, result.avatarUrl);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('profile.avatarUpdated'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('profile.uploadFailed'),
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => profileApi.deleteAvatar(),
    onSuccess: () => {
      syncAvatarUrl(queryClient, null);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      toast.success(t('profile.avatarRemoved'));
    },
    onError: (error) => {
      toast.error(t('toast.error'), {
        description: isApiError(error) ? error.firstMessage : t('profile.uploadFailed'),
      });
    },
  });

  const validateAndUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith(AVATAR_ACCEPTED_MIME_PREFIX)) {
      toast.error(t('toast.error'), { description: t('profile.invalidFileType') });
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error(t('toast.error'), { description: t('profile.fileTooLarge') });
      return;
    }
    uploadMutation.mutate(file);
  };

  return {
    validateAndUpload,
    removeAvatar: () => deleteMutation.mutate(),
    isUploading: uploadMutation.isPending,
    isRemoving: deleteMutation.isPending,
  };
}
