'use client';

import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import {
  CheckIcon,
  DangerTriangleIcon,
  LayersIcon,
  Logout2Icon,
  MonitorIcon,
  RefreshIcon,
  SmartphoneIcon,
  TabletIcon,
} from '@/core/icons';
import { isApiError } from '@/lib/api';
import { cn } from '@/core/utils/cn';
import type { SessionItem } from '../types/sessions.types';

interface SessionListCardProps {
  sessions: SessionItem[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onRevokeSession: (sessionId: string) => void;
  onRevokeAll: () => void;
  revokingSessionId: string | null;
  isRevokingAll: boolean;
}

function getSessionDeviceIcon(deviceName: string) {
  const normalized = deviceName.toLowerCase();
  if (normalized.includes('phone') || normalized.includes('mobile') || normalized.includes('ios') || normalized.includes('android')) {
    return SmartphoneIcon;
  }
  if (normalized.includes('ipad') || normalized.includes('tablet')) {
    return TabletIcon;
  }
  return MonitorIcon;
}

export function SessionListCard({
  sessions,
  isLoading,
  isError,
  error,
  onRetry,
  onRevokeSession,
  onRevokeAll,
  revokingSessionId,
  isRevokingAll,
}: SessionListCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <LayersIcon className="h-5 w-5" aria-hidden />
            {t('security.activeSessions')}
          </CardTitle>
          <CardDescription>{t('security.activeSessionsDescription')}</CardDescription>
        </div>
        {sessions.length > 1 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRevokeAll}
            loading={isRevokingAll}
          >
            <Logout2Icon className="me-2 h-4 w-4" aria-hidden />
            {t('security.revokeAllOtherSessions')}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-dashed p-6 text-center space-y-3">
            <DangerTriangleIcon className="h-8 w-8 mx-auto text-muted-foreground" aria-hidden />
            <div className="space-y-1">
              <p className="font-medium">{t('sessions.unavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isApiError(error) ? error.firstMessage : t('sessions.unavailableDescription')}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <LayersIcon className="h-10 w-10 mx-auto mb-3 opacity-50" aria-hidden />
            <p>{t('security.noActiveSessions')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => {
              const DeviceIcon = getSessionDeviceIcon(session.device || session.os || '');
              return (
                <div
                  key={session.id}
                  className={cn(
                    'flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border',
                    session.current && 'bg-primary/5 border-primary/25'
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <DeviceIcon className="h-5 w-5 text-muted-foreground" aria-hidden />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{session.device}</span>
                        {session.current && (
                          <Badge variant="secondary" className="gap-1">
                            <CheckIcon className="h-3 w-3" aria-hidden />
                            {t('security.currentSession')}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {[session.browser, session.os].filter(Boolean).join(' · ')}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {session.ip && <span>{session.ip}</span>}
                        {session.location && <span>{session.location}</span>}
                        {session.lastActive && (
                          <span>
                            {t('security.lastActive')}{' '}
                            {new Date(session.lastActive).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {!session.current && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onRevokeSession(session.id)}
                      loading={revokingSessionId === session.id}
                      className="text-destructive hover:text-destructive"
                    >
                      <Logout2Icon className="me-2 h-4 w-4" aria-hidden />
                      {t('security.revoke')}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
