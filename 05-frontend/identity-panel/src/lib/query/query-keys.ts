/**
 * Centralised TanStack Query keys.
 *
 * Every key is produced here so that:
 *  - invalidation after a mutation targets exactly the right cache entries
 *    (`queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() })`),
 *  - no two modules invent competing keys for the same resource,
 *  - a key's shape documents which parameters a query actually depends on.
 *
 * Convention: `['<domain>', '<resource>', <params>]`, returned `as const` so
 * tuples stay assignable to `readonly unknown[]`.
 */
export const queryKeys = {
  auth: {
    /** Current session/profile — `GET /auth/me`. */
    me: () => ['auth', 'me'] as const,
    /** Active sessions for the signed-in account — `GET /auth/sessions`. */
    sessions: () => ['auth', 'sessions'] as const,
    /** Security/audit activity feed — `GET /auth/activity`. */
    activity: (params: { page: number; limit: number }) =>
      ['auth', 'activity', params] as const,
  },

  identity: {
    /** Verification status of the current identity's contact channels. */
    verification: () => ['identity', 'verification'] as const,
  },

  security: {
    /** Security events — `GET /security/events`. */
    events: (params: { page: number; limit: number; eventType?: string }) =>
      ['security', 'events', params] as const,
    /** Registered devices — `GET /security/devices`. */
    devices: () => ['security', 'devices'] as const,
    /** Passkeys — `GET /auth/passkeys`. */
    passkeys: () => ['security', 'passkeys'] as const,
  },
} as const;

/** Query key factory type, handy for helper signatures. */
export type QueryKeyFactory = typeof queryKeys;
