export enum RevokeReason {
  USER_REQUEST = 'user_request',
  ADMIN_ACTION = 'admin_action',
  SECURITY_EVENT = 'security_event',
  EXPIRED = 'expired',
  TOKEN_REVOKED = 'token_revoked',
  ACCOUNT_SUSPENDED = 'account_suspended',
  ACCOUNT_CLOSED = 'account_closed',
  PASSWORD_CHANGED = 'password_changed',
  MFA_CHANGED = 'mfa_changed',
  DEVICE_REMOVED = 'device_removed',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
}
