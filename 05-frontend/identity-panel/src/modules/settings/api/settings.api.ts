import { api } from '@/lib/api';
import type { CurrentUser } from '@/store';
import { SETTINGS_ENDPOINTS } from '../constants/settings.constants';

export const settingsApi = {
  updateLocalization(payload: { locale: string; timezone: string }): Promise<CurrentUser> {
    return api.patch<CurrentUser>(SETTINGS_ENDPOINTS.updateLocalization, payload);
  },
};
