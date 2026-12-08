'use client';

import { formatDistanceToNow } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { ScrollArea } from '@/core/ui/scroll-area';
import { Skeleton } from '@/core/ui/skeleton';
import {
  DangerTriangleIcon,
  KeyIcon,
  LayersIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  MonitorIcon,
  Pulse2Icon,
  RefreshIcon,
  ShieldIcon,
} from '@/core/icons';
import { isApiError } from '@/lib/api';
import type { DashboardActivityItem } from '../types/dashboard.types';

interface RecentActivityCardProps {
  activities: DashboardActivityItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'login':
      return <LockIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden />;
    case 'logout':
      return <LockIcon className="h-4 w-4 text-muted-foreground" aria-hidden />;
    case 'passwordChange':
      return <KeyIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden />;
    case 'emailChange':
      return <MailIcon className="h-4 w-4 text-primary" aria-hidden />;
    case 'mfaEnabled':
      return <ShieldIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden />;
    case 'mfaDisabled':
      return <ShieldIcon className="h-4 w-4 text-destructive" aria-hidden />;
    case 'deviceAdded':
      return <MonitorIcon className="h-4 w-4 text-primary" aria-hidden />;
    case 'deviceRemoved':
      return <MonitorIcon className="h-4 w-4 text-destructive" aria-hidden />;
    case 'sessionRevoked':
      return <LayersIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden />;
    default:
      return <Pulse2Icon className="h-4 w-4 text-muted-foreground" aria-hidden />;
  }
}

export function RecentActivityCard({
  activities,
  isLoading,
  isError,
  error,
  onRetry,
}: RecentActivityCardProps) {
  const { t } = useTranslation();

  const activityLabels: Record<string, string> = {
    login: t('activity.login'),
    logout: t('activity.logout'),
    passwordChange: t('activity.passwordChange'),
    emailChange: t('activity.emailChange'),
    mfaEnabled: t('activity.mfaEnabled'),
    mfaDisabled: t('activity.mfaDisabled'),
    deviceAdded: t('activity.deviceAdded'),
    deviceRemoved: t('activity.deviceRemoved'),
    sessionRevoked: t('activity.sessionRevoked'),
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pulse2Icon className="h-4 w-4" aria-hidden />
          {t('dashboard.recentActivity')}
        </CardTitle>
        <CardDescription>{t('dashboard.recentActivityDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-dashed p-6 text-center space-y-3">
            <DangerTriangleIcon className="h-8 w-8 mx-auto text-muted-foreground" aria-hidden />
            <div className="space-y-1">
              <p className="font-medium">{t('dashboard.activityUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isApiError(error) ? error.firstMessage : t('dashboard.activityUnavailableDescription')}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Pulse2Icon className="h-10 w-10 mx-auto mb-3 opacity-50" aria-hidden />
            <p>{t('activity.noActivity')}</p>
          </div>
        ) : (
          <ScrollArea className="h-72 pe-2">
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-muted shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium truncate">
                        {activityLabels[activity.type] || activity.type}
                      </p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                    {(activity.ip || activity.location || activity.device) && (
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                        {activity.location && (
                          <span className="flex items-center gap-1">
                            <MapPinIcon className="h-3 w-3" aria-hidden />
                            {activity.location}
                          </span>
                        )}
                        {activity.device && <span>{activity.device}</span>}
                        {activity.ip && <span>{activity.ip}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
