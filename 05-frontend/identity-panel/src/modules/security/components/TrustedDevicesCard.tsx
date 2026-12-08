'use client';

import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import {
  CheckIcon,
  DangerTriangleIcon,
  DevicesIcon,
  MonitorIcon,
  RefreshIcon,
  SmartphoneIcon,
  TabletIcon,
  TrashBinMinimalisticIcon,
} from '@/core/icons';
import { isApiError } from '@/lib/api';
import { useRemoveDevice, useSecurityDevices } from '../hooks/use-security';

function renderDeviceIcon(type: string) {
  switch (type) {
    case 'mobile':
      return <SmartphoneIcon className="h-5 w-5" aria-hidden />;
    case 'tablet':
      return <TabletIcon className="h-5 w-5" aria-hidden />;
    default:
      return <MonitorIcon className="h-5 w-5" aria-hidden />;
  }
}

export function TrustedDevicesCard() {
  const { t } = useTranslation();
  const devicesQuery = useSecurityDevices();
  const removeDevice = useRemoveDevice();
  const devices = devicesQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DevicesIcon className="h-5 w-5" aria-hidden />
          {t('security.trustedDevices')}
        </CardTitle>
        <CardDescription>{t('security.trustedDevicesDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        {devicesQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : devicesQuery.isError ? (
          <div className="rounded-lg border border-dashed p-6 text-center space-y-3">
            <DangerTriangleIcon className="h-8 w-8 mx-auto text-muted-foreground" aria-hidden />
            <div className="space-y-1">
              <p className="font-medium">{t('security.devicesUnavailableTitle')}</p>
              <p className="text-sm text-muted-foreground">
                {isApiError(devicesQuery.error)
                  ? devicesQuery.error.firstMessage
                  : t('security.devicesUnavailableDescription')}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => devicesQuery.refetch()}
            >
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          </div>
        ) : devices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <DevicesIcon className="h-10 w-10 mx-auto mb-3 opacity-50" aria-hidden />
            <p>{t('security.noTrustedDevices')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-lg bg-muted flex items-center justify-center">
                    {renderDeviceIcon(device.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{device.name}</span>
                      {device.trusted && (
                        <Badge variant="secondary" className="gap-1">
                          <CheckIcon className="h-3 w-3" aria-hidden />
                          {t('security.trusted')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {t('security.lastActive')} {new Date(device.lastActive).toLocaleString()}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDevice.mutate(device.id)}
                  loading={removeDevice.isPending}
                >
                  <TrashBinMinimalisticIcon className="me-2 h-4 w-4" aria-hidden />
                  {t('security.remove')}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
