'use client';

import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import {
  BellIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  DangerTriangleIcon,
  InfoCircleIcon,
  TrashBinMinimalisticIcon,
} from '@/core/icons';
import { cn } from '@/core/utils/cn';
import type { AppNotification } from '@/store';
import type { NotificationFilter } from '../types/notifications.types';

interface NotificationsListCardProps {
  notifications: AppNotification[];
  totalCount: number;
  unreadCount: number;
  filter: NotificationFilter;
  onFilterChange: (filter: NotificationFilter) => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

function getNotificationIcon(type: AppNotification['type']) {
  switch (type) {
    case 'success':
      return <CheckCircleIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden />;
    case 'error':
      return <DangerTriangleIcon className="h-5 w-5 text-destructive" aria-hidden />;
    case 'warning':
      return <DangerTriangleIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden />;
    default:
      return <InfoCircleIcon className="h-5 w-5 text-primary" aria-hidden />;
  }
}

export function NotificationsListCard({
  notifications,
  totalCount,
  unreadCount,
  filter,
  onFilterChange,
  onMarkRead,
  onMarkAllRead,
  onRemove,
  onClearAll,
}: NotificationsListCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <BellIcon className="h-5 w-5" aria-hidden />
            {t('navigation.notifications')}
            {unreadCount > 0 && <Badge variant="secondary">{unreadCount}</Badge>}
          </CardTitle>
          <CardDescription>{t('notifications.description')}</CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={filter === 'all' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onFilterChange('all')}
          >
            {t('common.all')} ({totalCount})
          </Button>
          <Button
            type="button"
            variant={filter === 'unread' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onFilterChange('unread')}
          >
            {t('notifications.unread')} ({unreadCount})
          </Button>
          {unreadCount > 0 && (
            <Button type="button" variant="outline" size="sm" onClick={onMarkAllRead}>
              <CheckIcon className="me-1.5 h-3.5 w-3.5" aria-hidden />
              {t('notifications.markAllRead')}
            </Button>
          )}
          {totalCount > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={onClearAll}>
              <TrashBinMinimalisticIcon className="me-1.5 h-3.5 w-3.5" aria-hidden />
              {t('common.clear')}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {notifications.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center space-y-3">
            <BellIcon className="h-10 w-10 mx-auto text-muted-foreground opacity-60" aria-hidden />
            <div className="space-y-1 max-w-md mx-auto">
              <p className="font-medium">{t('notifications.emptyTitle')}</p>
              <p className="text-sm text-muted-foreground">{t('notifications.emptyDescription')}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex items-start justify-between gap-4 p-4 rounded-lg border transition-colors',
                  !item.read && 'bg-primary/5 border-primary/25'
                )}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 shrink-0">{getNotificationIcon(item.type)}</div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{item.title}</p>
                      {!item.read && <Badge variant="secondary">{t('notifications.new')}</Badge>}
                    </div>
                    {item.message && (
                      <p className="text-sm text-muted-foreground">{item.message}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{formatDistanceToNow(item.timestamp, { addSuffix: true })}</span>
                      {item.action?.href && (
                        <Link
                          to={item.action.href}
                          className="text-primary hover:underline font-medium"
                        >
                          {item.action.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!item.read && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onMarkRead(item.id)}
                      aria-label={t('notifications.markRead')}
                    >
                      <CheckIcon className="h-4 w-4" aria-hidden />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onRemove(item.id)}
                    aria-label={t('common.delete')}
                  >
                    <CloseIcon className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
