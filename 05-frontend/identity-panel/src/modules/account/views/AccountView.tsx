'use client';

import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { DangerZoneCard } from '../components/DangerZoneCard';
import { EmailManagementCard } from '../components/EmailManagementCard';
import { UsernameManagementCard } from '../components/UsernameManagementCard';
import type { AccountTab } from '../types/account.types';

export function AccountView() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = React.useState<AccountTab>('email');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('navigation.account')}</h1>
        <p className="text-muted-foreground mt-1">{t('account.accountSettingsDescription')}</p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as AccountTab)}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="email">{t('account.emailAddress')}</TabsTrigger>
          <TabsTrigger value="username">{t('account.username')}</TabsTrigger>
          <TabsTrigger value="danger">{t('account.dangerZone')}</TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="space-y-6">
          <EmailManagementCard />
        </TabsContent>

        <TabsContent value="username" className="space-y-6">
          <UsernameManagementCard />
        </TabsContent>

        <TabsContent value="danger" className="space-y-6">
          <DangerZoneCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
