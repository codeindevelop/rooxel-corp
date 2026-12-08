export const AUTH_ENDPOINTS = {
  signIn: '/auth/signin',
  signUp: '/auth/signup',
  signOut: '/auth/signout',
  refresh: '/auth/refresh',
  me: '/auth/me',
  avatar: '/auth/me/avatar',
  forgotPassword: '/auth/password/reset/request',
  resetPassword: '/auth/password/reset/confirm',
  changePassword: '/auth/password/change',
  verifyEmail: '/auth/email/verify',
  resendVerificationEmail: '/auth/email/verify/resend',
  requestOtpLogin: '/auth/otp/request',
  verifyOtpLogin: '/auth/otp/verify',
  mfaSetup: '/auth/mfa/setup',
  mfaEnable: '/auth/mfa/enable',
  mfaVerify: '/auth/mfa/verify',
  mfaDisable: '/auth/mfa/disable',
  oauthAuthorize: (provider: 'google' | 'github') => `/auth/oauth/${provider}`,
  oauthExchange: '/auth/oauth/callback',
} as const;

export const AUTH_POLICY = {
  passwordMinLength: 8,
  passwordMaxLength: 128,
  generatedPasswordLength: 16,
  usernameMinLength: 3,
  usernameMaxLength: 30,
  otpLength: 6,
  otpResendCooldownSeconds: 60,
  otpExpirationSeconds: 600,
} as const;

export const OAUTH_STATE_STORAGE_KEY = 'rooxel-oauth-state';
