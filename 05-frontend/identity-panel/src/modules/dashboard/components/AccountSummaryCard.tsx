'use client';

import { Link } from 'react-router';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/core/ui/card';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  DangerCircleIcon,
  ShieldIcon,
} from '@/core/icons';
import { cn } from '@/core/utils/cn';
import type { CurrentUser } from '@/store';

interface AccountSummaryCardProps {
  user: CurrentUser | null;
  securityScore: number;
}

export function AccountSummaryCard({ user, securityScore }: AccountSummaryCardProps) {
  const { t } = useTranslation();

  const barColor =
    securityScore >= 80
      ? 'bg-emerald-500'
      : securityScore >= 60
        ? 'bg-amber-500'
        : 'bg-destructive';
  const textColor =
    securityScore >= 80
      ? 'text-emerald-600 dark:text-emerald-400'
      : securityScore >= 60
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-destructive';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldIcon className="h-4 w-4" aria-hidden />
          {t('dashboard.securityScore')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {t('dashboard.securityScore')}
            </span>
            <span className={cn('text-2xl font-bold', textColor)}>{securityScore}/100</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden mt-2">
            <div
              className={cn('h-full transition-all duration-500', barColor)}
              style={{ width: `${securityScore}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div
              className={cn(
                'p-2 rounded-lg shrink-0',
                user?.emailVerified
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              )}
            >
              {user?.emailVerified ? (
                <CheckCircleIcon className="h-4 w-4" aria-hidden />
              ) : (
                <DangerCircleIcon className="h-4 w-4" aria-hidden />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{t('account.emailVerified')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.emailVerified ? t('common.enabled') : t('common.disabled')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div
              className={cn(
                'p-2 rounded-lg shrink-0',
                user?.mfaEnabled
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              )}
            >
              {user?.mfaEnabled ? (
                <ShieldIcon className="h-4 w-4" aria-hidden />
              ) : (
                <DangerCircleIcon className="h-4 w-4" aria-hidden />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{t('security.mfa')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.mfaEnabled ? t('common.enabled') : t('common.disabled')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div
              className={cn(
                'p-2 rounded-lg shrink-0',
                user?.phoneVerified
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {user?.phoneVerified ? (
                <CheckCircleIcon className="h-4 w-4" aria-hidden />
              ) : (
                <DangerCircleIcon className="h-4 w-4" aria-hidden />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{t('account.phoneVerified')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.phoneVerified ? t('common.enabled') : t('common.disabled')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
              <ClockIcon className="h-4 w-4" aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-sm truncate">{t('dashboard.accountAge')}</p>
              <p className="text-xs text-muted-foreground">
                {user?.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '-'}
              </p>
            </div>
          </div>
        </div>

        <Button variant="outline" asChild className="w-full">
          <Link to="/security">
            <span>{t('dashboard.improveSecurity')}</span>
            <ArrowRightIcon className="ms-1.5 h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
