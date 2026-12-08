'use client';

import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Input } from '@/core/ui/input';
import { Label } from '@/core/ui/label';
import { Separator } from '@/core/ui/separator';
import { InfoCircleIcon, UserIcon } from '@/core/icons';
import { useAuthStore } from '@/store';

export function UsernameManagementCard() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserIcon className="h-5 w-5" aria-hidden />
          {t('account.username')}
        </CardTitle>
        <CardDescription>{t('account.usernameDescription')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="account-current-username">{t('account.currentUsername')}</Label>
          <Input
            id="account-current-username"
            value={user?.username || t('common.none')}
            disabled
            className="bg-muted"
          />
          <p className="text-xs text-muted-foreground">{t('account.usernameRules')}</p>
        </div>

        <Separator />

        <div className="rounded-lg border border-dashed bg-muted/40 p-4 flex items-start gap-3">
          <InfoCircleIcon className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" aria-hidden />
          <div className="space-y-1 text-sm">
            <p className="font-medium">{t('account.changeUsername')}</p>
            <p className="text-muted-foreground">{t('account.backendPendingNotice')}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
