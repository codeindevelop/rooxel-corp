'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { DownloadIcon, InfoCircleIcon, TrashBinMinimalisticIcon } from '@/core/icons';

export function DangerZoneCard() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <Card className="border-amber-500/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DownloadIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden />
            {t('account.dataExport')}
          </CardTitle>
          <CardDescription>{t('account.dataExportDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button type="button" variant="outline" disabled>
            <DownloadIcon className="me-2 h-4 w-4" aria-hidden />
            {t('account.requestDataExport')}
          </Button>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <InfoCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {t('account.backendPendingNotice')}
          </p>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <TrashBinMinimalisticIcon className="h-5 w-5" aria-hidden />
            {t('account.deleteAccount')}
          </CardTitle>
          <CardDescription>{t('account.deleteAccountDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button type="button" variant="destructive" disabled>
            <TrashBinMinimalisticIcon className="me-2 h-4 w-4" aria-hidden />
            {t('account.deleteAccount')}
          </Button>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <InfoCircleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {t('account.backendPendingNotice')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
