'use client';

import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/core/ui/tabs';
import { AppearanceSettingsCard } from '../components/AppearanceSettingsCard';
import { LocalizationSettingsCard } from '../components/LocalizationSettingsCard';
import { PreferencesNoticeCard } from '../components/PreferencesNoticeCard';
import type { SettingsTab } from '../types/settings.types';

export function SettingsView() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>('appearance');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('navigation.settings')}</h1>
        <p className="text-muted-foreground mt-1">{t('settings.settingsDescription')}</p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as SettingsTab)}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="appearance">{t('settings.appearance')}</TabsTrigger>
          <TabsTrigger value="localization">{t('settings.localization')}</TabsTrigger>
          <TabsTrigger value="notifications">{t('settings.notifications')}</TabsTrigger>
          <TabsTrigger value="privacy">{t('settings.privacy')}</TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-6">
          <AppearanceSettingsCard />
        </TabsContent>

        <TabsContent value="localization" className="space-y-6">
          <LocalizationSettingsCard />
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <PreferencesNoticeCard kind="notifications" />
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <PreferencesNoticeCard kind="privacy" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
