import { api, type Paginated } from '@/lib/api';
import { SECURITY_ENDPOINTS } from '../constants/security.constants';
import type {
  DeviceItem,
  MfaSetupPayload,
  PasskeyItem,
  SecurityEventItem,
} from '../types/security.types';

export const securityApi = {
  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return api.post<void>(SECURITY_ENDPOINTS.changePassword, {
      currentPassword,
      newPassword,
    });
  },

  setupMfa(): Promise<MfaSetupPayload> {
    return api.post<MfaSetupPayload>(SECURITY_ENDPOINTS.mfaSetup);
  },

  verifyMfa(code: string): Promise<{ backupCodes?: string[] }> {
    return api.post<{ backupCodes?: string[] }>(SECURITY_ENDPOINTS.mfaVerify, {
      code: code.trim(),
    });
  },

  disableMfa(code = ''): Promise<void> {
    return api.post<void>(SECURITY_ENDPOINTS.mfaDisable, {
      code: code.trim(),
    });
  },

  getDevices(signal?: AbortSignal): Promise<DeviceItem[]> {
    return api.get<DeviceItem[]>(SECURITY_ENDPOINTS.devices, { signal });
  },

  removeDevice(deviceId: string): Promise<void> {
    return api.delete<void>(SECURITY_ENDPOINTS.removeDevice(deviceId));
  },

  getPasskeys(signal?: AbortSignal): Promise<PasskeyItem[]> {
    return api.get<PasskeyItem[]>(SECURITY_ENDPOINTS.passkeys, { signal });
  },

  registerPasskey(): Promise<PasskeyItem> {
    return api.post<PasskeyItem>(SECURITY_ENDPOINTS.passkeys);
  },

  getSecurityEvents(
    params: { page: number; limit: number; eventType?: string },
    signal?: AbortSignal
  ): Promise<Paginated<SecurityEventItem>> {
    return api.get<Paginated<SecurityEventItem>>(SECURITY_ENDPOINTS.events, {
      query: params,
      signal,
    });
  },
};
