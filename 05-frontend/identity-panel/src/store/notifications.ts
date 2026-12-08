import { create } from 'zustand';

/**
 * In-app notification feed (the bell / notification centre).
 *
 * Toasts are handled by `sonner`; this store is for durable, dismissible
 * notifications that a user can re-read later from the Notifications screen.
 *
 * NOTE: the backend does not yet expose a notification endpoint — the
 * Messaging service is planned (root AGENTS.md §7.5). Nothing here is
 * fabricated server data: entries only exist because this session created
 * them, and the Notifications view states that plainly when the list is empty.
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  timestamp: number;
  read: boolean;
  action?: {
    label: string;
    href?: string;
  };
}

interface NotificationState {
  notifications: AppNotification[];
  addNotification: (
    notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>
  ) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],

  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          read: false,
        },
        ...state.notifications,
      ],
    })),

  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  clearNotifications: () => set({ notifications: [] }),
}));

/** Number of unread notifications — used for the sidebar badge. */
export const selectUnreadCount = (state: NotificationState) =>
  state.notifications.reduce((count, n) => count + (n.read ? 0 : 1), 0);
