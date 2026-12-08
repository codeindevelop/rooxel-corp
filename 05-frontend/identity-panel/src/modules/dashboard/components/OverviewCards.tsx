'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent } from '@/core/ui/card';
import { Skeleton } from '@/core/ui/skeleton';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  DangerCircleIcon,
  LayersIcon,
  MailIcon,
  ShieldCheckIcon,
  ShieldIcon,
} from '@/core/icons';
import { cn } from '@/core/utils/cn';
import type { CurrentUser } from '@/store';

interface OverviewCardsProps {
  user: CurrentUser | null;
  securityScore: number;
  activeSessionCount: number | null;
  sessionsLoading: boolean;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  Icon: React.ComponentType<{ className?: string }>;
  iconClassName: string;
  href?: string;
  loading?: boolean;
}

function MetricCard({
  title,
  value,
  subtitle,
  Icon,
  iconClassName,
  href,
  loading,
}: MetricCardProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6 space-y-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-36" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight">{value}</p>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className={cn('p-3 rounded-xl shrink-0', iconClassName)}>
            <Icon className="h-5 w-5" aria-hidden />
          </div>
        </div>
        {href && (
          <Button variant="ghost" size="sm" asChild className="mt-4 w-full justify-between px-2">
            <Link to={href}>
              <span>{t('dashboard.viewAll')}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export function OverviewCards({
  user,
  securityScore,
  activeSessionCount,
  sessionsLoading,
}: OverviewCardsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        title={t('dashboard.activeSessions')}
        value={activeSessionCount ?? '—'}
        subtitle={
          activeSessionCount === null
            ? t('sessions.unavailableTitle')
            : t('dashboard.activeSessionsDescription')
        }
        Icon={LayersIcon}
        iconClassName="bg-primary/10 text-primary"
        href="/sessions"
        loading={sessionsLoading}
      />

      <MetricCard
        title={t('dashboard.securityScore')}
        value={`${securityScore}/100`}
        subtitle={t('dashboard.accountStatus')}
        Icon={ShieldCheckIcon}
        iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        href="/security"
      />

      <MetricCard
        title={t('account.emailAddress')}
        value={user?.emailVerified ? t('account.emailVerified') : t('account.emailNotVerified')}
        subtitle={user?.email || '-'}
        Icon={user?.emailVerified ? CheckCircleIcon : MailIcon}
        iconClassName={
          user?.emailVerified
            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
        }
        href="/account"
      />

      <MetricCard
        title={t('security.mfa')}
        value={user?.mfaEnabled ? t('common.enabled') : t('common.disabled')}
        subtitle={t('security.authenticatorApp')}
        Icon={user?.mfaEnabled ? ShieldIcon : DangerCircleIcon}
        iconClassName={
          user?.mfaEnabled
            ? 'bg-primary/10 text-primary'
            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
        }
        href="/security"
      />
    </div>
  );
}
