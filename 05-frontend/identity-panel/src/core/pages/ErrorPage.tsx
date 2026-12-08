'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import {
  DangerCircleIcon,
  DangerTriangleIcon,
  HomeIcon,
  HourglassIcon,
  LockKeyholeIcon,
  RefreshIcon,
  SearchIcon,
  Server2Icon,
  ShieldIcon,
} from '@/core/icons';
import { useAuthStore } from '@/store';
import { cn } from '@/core/utils/cn';

export type SupportedHttpErrorCode =
  | 400
  | 401
  | 403
  | 404
  | 408
  | 429
  | 500
  | 502
  | 503;

interface ErrorPageProps {
  statusCode: SupportedHttpErrorCode;
  onRetry?: () => void;
}

const ERROR_META: Record<
  SupportedHttpErrorCode,
  {
    toneClass: string;
    badgeBgClass: string;
    Icon: React.ComponentType<{ className?: string }>;
    showRetry?: boolean;
    signInPrimary?: boolean;
  }
> = {
  400: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    Icon: DangerCircleIcon,
  },
  401: {
    toneClass: 'text-primary',
    badgeBgClass: 'bg-primary/10 text-primary',
    Icon: LockKeyholeIcon,
    signInPrimary: true,
  },
  403: {
    toneClass: 'text-destructive',
    badgeBgClass: 'bg-destructive/10 text-destructive',
    Icon: ShieldIcon,
  },
  404: {
    toneClass: 'text-muted-foreground',
    badgeBgClass: 'bg-muted text-foreground',
    Icon: SearchIcon,
  },
  408: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    Icon: HourglassIcon,
    showRetry: true,
  },
  429: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    Icon: DangerTriangleIcon,
    showRetry: true,
  },
  500: {
    toneClass: 'text-destructive',
    badgeBgClass: 'bg-destructive/10 text-destructive',
    Icon: Server2Icon,
    showRetry: true,
  },
  502: {
    toneClass: 'text-destructive',
    badgeBgClass: 'bg-destructive/10 text-destructive',
    Icon: Server2Icon,
    showRetry: true,
  },
  503: {
    toneClass: 'text-amber-600 dark:text-amber-400',
    badgeBgClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    Icon: Server2Icon,
    showRetry: true,
  },
};

export function ErrorPage({ statusCode, onRetry }: ErrorPageProps) {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const meta = ERROR_META[statusCode];
  const Icon = meta.Icon;

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    window.location.reload();
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg text-center space-y-6">
        <div className={cn('mx-auto flex h-16 w-16 items-center justify-center rounded-2xl', meta.badgeBgClass)}>
          <Icon className="h-8 w-8" aria-hidden />
        </div>

        <div className={cn('text-7xl font-bold tracking-tight sm:text-8xl', meta.toneClass)}>
          {statusCode}
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t(`errors.http.${statusCode}.title`)}
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            {t(`errors.http.${statusCode}.description`)}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {meta.showRetry && (
            <Button variant="outline" size="lg" onClick={handleRetry}>
              <RefreshIcon className="me-2 h-4 w-4" aria-hidden />
              {t('common.retry')}
            </Button>
          )}

          {meta.signInPrimary ? (
            <Button asChild size="lg">
              <Link to="/signin">{t('auth.signIn')}</Link>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link to={isAuthenticated ? '/dashboard' : '/signin'}>
                <HomeIcon className="me-2 h-4 w-4" aria-hidden />
                {isAuthenticated ? t('errors.backToDashboard') : t('errors.backToSignIn')}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
