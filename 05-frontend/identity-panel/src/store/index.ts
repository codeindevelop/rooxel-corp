/**
 * Client-state stores (Zustand).
 *
 * One store per responsibility — splitting the previous single 200-line file
 * keeps each slice independently testable and prevents unrelated state from
 * being re-rendered together.
 *
 * SCOPE RULE: these stores hold *client* state only (session tokens, layout
 * preferences, in-app notifications). All server state belongs to TanStack
 * Query — never cache an API response here.
 *
 * Importing `./auth` also registers the API auth bridge, so importing anything
 * from `@/store` is enough to wire the transport to the session.
 */

export {
  useAuthStore,
  selectIsAuthenticated,
  type CurrentUser,
  type SessionTokens,
} from './auth';
export { clearAuth } from './auth';
export {
  useUIStore,
  type ThemeMode,
  isExpanded,
} from './ui';
export {
  useNotificationStore,
  selectUnreadCount,
  type AppNotification,
  type NotificationType,
} from './notifications';
