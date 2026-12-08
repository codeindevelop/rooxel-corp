'use client';

import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import { DangerTriangleIcon, FingerprintIcon, RefreshIcon } from '@/core/icons';
import { isApiError } from '@/lib/api';
import { useRegisterPasskey, useSecurityPasskeys } from '../hooks/use-security';

export function PasskeysCard() {
  const { t } = useTranslation();
  const passkeysQuery = useSecurityPasskeys();
  const registerPasskey = useRegisterPasskey();
  const passkeys = passkeysQuery.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FingerprintIcon className="h-5 w-5" aria-hidden />
            {t('security.passkeys')}
          </CardTitle>
          <CardDescription>{t('security.passkeysDescription')}</CardDescription>
        </div>
        <Button
          type="button"
          onClick={() => registerPasskey.mutate()}
          loading={registerPasskey.isPending}
        >
          <FingerprintIcon className="me-2 h-4 w-4" aria-hidden />
          {t('security.addPasskey')}
        </Button>
      </CardHeader>
      <CardContent>
        {passkeysQuery.isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : passkeysQuery.isError ? (
          <div className="rounded-lg border border-dashed p-6 text-center space-y-3">
            <DangerTriangleIcon className="h-8 w-8 mx-auto text-muted-foreground" aria-hidden />
            <div className="space-y-1">
              <p className="font-medium">{t('security.passkeysUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isApiError(passkeysQuery.error)
                  ? passkeysQuery.error.firstMessage
                  : t('security.passkeysUnavailableDescription')}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => passkeysQuery.refetch()}
            >
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          </div>
        ) : passkeys.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FingerprintIcon className="h-10 w-10 mx-auto mb-3 opacity-50" aria-hidden />
            <p>{t('security.noPasskeysYet')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {passkeys.map((passkey) => (
              <div
                key={passkey.id}
                className="flex items-center justify-between gap-4 p-4 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <FingerprintIcon className="h-5 w-5 text-primary" aria-hidden />
                  </div>
                  <div>
                    <p className="font-medium">{passkey.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(passkey.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
