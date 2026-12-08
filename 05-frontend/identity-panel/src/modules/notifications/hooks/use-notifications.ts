import * as React from 'react';
import { selectUnreadCount, useNotificationStore } from '@/store';
import type { NotificationFilter } from '../types/notifications.types';

export function useNotificationsCenter() {
  const notifications = useNotificationStore((state) => state.notifications);
  const unreadCount = useNotificationStore(selectUnreadCount);
  const markRead = useNotificationStore((state) => state.markRead);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  const removeNotification = useNotificationStore((state) => state.removeNotification);
  const clearNotifications = useNotificationStore((state) => state.clearNotifications);
  const [filter, setFilter] = React.useState<NotificationFilter>('all');

  const filteredNotifications = React.useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((item) => !item.read);
    }
    return notifications;
  }, [notifications, filter]);

  return {
    notifications: filteredNotifications,
    totalCount: notifications.length,
    unreadCount,
    filter,
    setFilter,
    markRead,
    markAllRead,
    removeNotification,
    clearNotifications,
  };
}
