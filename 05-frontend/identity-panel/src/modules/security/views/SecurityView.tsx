'use client';

import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import {
  SessionListCard,
  useRevokeAllSessions,
  useRevokeSession,
  useSessions,
} from '@/modules/sessions';
import { MfaManagementCard } from '../components/MfaManagementCard';
import { PasskeysCard } from '../components/PasskeysCard';
import { PasswordChangeCard } from '../components/PasswordChangeCard';
import { SecurityEventsCard } from '../components/SecurityEventsCard';
import { TrustedDevicesCard } from '../components/TrustedDevicesCard';
import type { SecurityTab } from '../types/security.types';

export function SecurityView() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = React.useState<SecurityTab>('password');
  const sessionsQuery = useSessions();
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('navigation.security')}</h1>
        <p className="text-muted-foreground mt-1">{t('security.securitySettingsDescription')}</p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as SecurityTab)}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="password">{t('security.password')}</TabsTrigger>
          <TabsTrigger value="mfa">{t('security.twoFactorAuth')}</TabsTrigger>
          <TabsTrigger value="passkeys">{t('security.passkeys')}</TabsTrigger>
          <TabsTrigger value="sessions">{t('security.activeSessions')}</TabsTrigger>
          <TabsTrigger value="devices">{t('security.trustedDevices')}</TabsTrigger>
          <TabsTrigger value="events">{t('activity.activityLog')}</TabsTrigger>
        </TabsList>

        <TabsContent value="password" className="space-y-6">
          <PasswordChangeCard />
        </TabsContent>

        <TabsContent value="mfa" className="space-y-6">
          <MfaManagementCard />
        </TabsContent>

        <TabsContent value="passkeys" className="space-y-6">
          <PasskeysCard />
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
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
        </TabsContent>

        <TabsContent value="devices" className="space-y-6">
          <TrustedDevicesCard />
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <SecurityEventsCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
