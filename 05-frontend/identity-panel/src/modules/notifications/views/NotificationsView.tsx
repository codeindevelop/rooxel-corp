'use client';

import { useTranslation } from 'react-i18next';
import { NotificationsListCard } from '../components/NotificationsListCard';
import { useNotificationsCenter } from '../hooks/use-notifications';

export function NotificationsView() {
  const { t } = useTranslation();
  const center = useNotificationsCenter();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('navigation.notifications')}</h1>
        <p className="text-muted-foreground mt-1">{t('notifications.description')}</p>
      </div>

      <NotificationsListCard
        notifications={center.notifications}
        totalCount={center.totalCount}
        unreadCount={center.unreadCount}
        filter={center.filter}
        onFilterChange={center.setFilter}
        onMarkRead={center.markRead}
        onMarkAllRead={center.markAllRead}
        onRemove={center.removeNotification}
        onClearAll={center.clearNotifications}
      />
    </div>
  );
}
