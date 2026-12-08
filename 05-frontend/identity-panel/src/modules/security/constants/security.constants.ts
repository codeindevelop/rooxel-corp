export const SECURITY_ENDPOINTS = {
  changePassword: '/auth/password/change',
  mfaSetup: '/auth/mfa/setup',
  mfaEnable: '/auth/mfa/enable',
  mfaVerify: '/auth/mfa/verify',
  mfaDisable: '/auth/mfa/disable',
  devices: '/security/devices',
  removeDevice: (deviceId: string) => `/security/devices/${encodeURIComponent(deviceId)}`,
  passkeys: '/auth/passkeys',
  events: '/security/events',
} as const;
