'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { DangerTriangleIcon, Pulse2Icon, RefreshIcon } from '@/core/icons';
import { isApiError } from '@/lib/api';
import { useSecurityEvents } from '../hooks/use-security';

export function SecurityEventsCard() {
  const { t } = useTranslation();
  const eventsQuery = useSecurityEvents(1, 15);
  const events = eventsQuery.data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pulse2Icon className="h-5 w-5" aria-hidden />
          {t('activity.activityLog')}
        </CardTitle>
        <CardDescription>{t('security.eventsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {eventsQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : eventsQuery.isError ? (
          <div className="rounded-lg border border-dashed p-6 text-center space-y-3">
            <DangerTriangleIcon className="h-8 w-8 mx-auto text-muted-foreground" aria-hidden />
            <div className="space-y-1">
              <p className="font-medium">{t('security.eventsUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isApiError(eventsQuery.error)
                  ? eventsQuery.error.firstMessage
                  : t('security.eventsUnavailableDescription')}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => eventsQuery.refetch()}>
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Pulse2Icon className="h-10 w-10 mx-auto mb-3 opacity-50" aria-hidden />
            <p>{t('activity.noActivity')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-lg border"
              >
                <div>
                  <p className="font-medium">{item.description || item.type}</p>
                  <p className="text-xs text-muted-foreground">
                    {[item.location, item.device, item.ip].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
