'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { SettingsIcon, UserIcon } from '@/core/icons';
import { SessionListCard, useRevokeAllSessions, useRevokeSession } from '@/modules/sessions';
import { AccountSummaryCard } from '../components/AccountSummaryCard';
import { OverviewCards } from '../components/OverviewCards';
import { QuickActionsCard } from '../components/QuickActionsCard';
import { RecentActivityCard } from '../components/RecentActivityCard';
import { useDashboardOverview } from '../hooks/use-dashboard-overview';

export function DashboardView() {
  const { t } = useTranslation();
  const { user, securityScore, sessionsQuery, activityQuery } = useDashboardOverview();
  const revokeSession = useRevokeSession();
  const revokeAll = useRevokeAllSessions();
  const [revokingId, setRevokingId] = React.useState<string | null>(null);

  const handleRevokeSession = (sessionId: string) => {
    setRevokingId(sessionId);
    revokeSession.mutate(sessionId, {
      onSettled: () => setRevokingId(null),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t('dashboard.welcome')},{' '}
            {user?.displayName || user?.username || user?.email?.split('@')[0] || t('common.user')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('dashboard.welcomeDescription')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/profile">
              <UserIcon className="me-2 h-4 w-4" aria-hidden />
              {t('navigation.profile')}
            </Link>
          </Button>
          <Button asChild>
            <Link to="/settings">
              <SettingsIcon className="me-2 h-4 w-4" aria-hidden />
              {t('navigation.settings')}
            </Link>
          </Button>
        </div>
      </div>

      <OverviewCards
        user={user}
        securityScore={securityScore}
        activeSessionCount={sessionsQuery.data ? sessionsQuery.data.length : null}
        sessionsLoading={sessionsQuery.isLoading}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <RecentActivityCard
            activities={activityQuery.data ?? []}
            isLoading={activityQuery.isLoading}
            isError={activityQuery.isError}
            error={activityQuery.error}
            onRetry={() => activityQuery.refetch()}
          />

          <SessionListCard
            sessions={sessionsQuery.data ?? []}
            isLoading={sessionsQuery.isLoading}
            isError={sessionsQuery.isError}
            error={sessionsQuery.error}
            onRetry={() => sessionsQuery.refetch()}
            onRevokeSession={handleRevokeSession}
            onRevokeAll={() => revokeAll.mutate()}
            revokingSessionId={revokingId}
            isRevokingAll={revokeAll.isPending}
          />
        </div>

        <div className="space-y-6">
          <AccountSummaryCard user={user} securityScore={securityScore} />
          <QuickActionsCard />
        </div>
      </div>
    </div>
  );
}
