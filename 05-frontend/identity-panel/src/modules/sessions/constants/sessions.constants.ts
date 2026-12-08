export const SESSIONS_ENDPOINTS = {
  list: '/auth/sessions',
  revoke: (sessionId: string) => `/auth/sessions/${encodeURIComponent(sessionId)}/revoke`,
  revokeAllOther: '/auth/sessions/revoke-all',
} as const;
