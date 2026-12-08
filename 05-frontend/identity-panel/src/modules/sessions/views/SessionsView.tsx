'use client';

import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { SessionListCard } from '../components/SessionListCard';
import { useRevokeAllSessions, useRevokeSession, useSessions } from '../hooks/use-sessions';

export function SessionsView() {
  const { t } = useTranslation();
  const sessionsQuery = useSessions();
  const revokeSession = useRevokeSession();
  const revokeAll = useRevokeAllSessions();
  const [revokingId, setRevokingId] = React.useState<string | null>(null);

  const handleRevoke = (sessionId: string) => {
    setRevokingId(sessionId);
    revokeSession.mutate(sessionId, {
      onSettled: () => setRevokingId(null),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('navigation.sessions')}</h1>
        <p className="text-muted-foreground mt-1">{t('security.activeSessionsDescription')}</p>
      </div>

      <SessionListCard
        sessions={sessionsQuery.data ?? []}
        isLoading={sessionsQuery.isLoading}
        isError={sessionsQuery.isError}
        error={sessionsQuery.error}
        onRetry={() => sessionsQuery.refetch()}
        onRevokeSession={handleRevoke}
        onRevokeAll={() => revokeAll.mutate()}
        revokingSessionId={revokingId}
        isRevokingAll={revokeAll.isPending}
      />
    </div>
  );
}
