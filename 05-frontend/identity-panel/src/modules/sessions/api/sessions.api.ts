import { api } from '@/lib/api';
import { SESSIONS_ENDPOINTS } from '../constants/sessions.constants';
import type { SessionItem } from '../types/sessions.types';

export const sessionsApi = {
  getSessions(signal?: AbortSignal): Promise<SessionItem[]> {
    return api.get<SessionItem[]>(SESSIONS_ENDPOINTS.list, { signal });
  },

  revokeSession(sessionId: string): Promise<void> {
    return api.post<void>(SESSIONS_ENDPOINTS.revoke(sessionId));
  },

  revokeAllOtherSessions(): Promise<void> {
    return api.post<void>(SESSIONS_ENDPOINTS.revokeAllOther);
  },
};
