'use client';

import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { BellIcon, InfoCircleIcon, ShieldIcon } from '@/core/icons';

interface PreferencesNoticeCardProps {
  kind: 'notifications' | 'privacy';
}

export function PreferencesNoticeCard({ kind }: PreferencesNoticeCardProps) {
  const { t } = useTranslation();
  const isNotifications = kind === 'notifications';
  const Icon = isNotifications ? BellIcon : ShieldIcon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="h-5 w-5" aria-hidden />
          {isNotifications ? t('settings.notifications') : t('settings.privacy')}
        </CardTitle>
        <CardDescription>
          {isNotifications
            ? t('settings.notificationsDescription')
            : t('settings.privacyDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-dashed bg-muted/40 p-5 flex items-start gap-3">
          <InfoCircleIcon className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-medium">{t('settings.backendPendingTitle')}</p>
            <p className="text-muted-foreground">{t('settings.backendPendingDescription')}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
