'use client';

import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/core/ui/card';
import {
  BellIcon,
  Chart2Icon,
  LayersIcon,
  SettingsIcon,
  ShieldIcon,
  UserIcon,
  UserIdIcon,
} from '@/core/icons';
import { cn } from '@/core/utils/cn';

export function QuickActionsCard() {
  const { t } = useTranslation();

  const actions = [
    {
      label: t('navigation.profile'),
      href: '/profile',
      Icon: UserIcon,
      color: 'bg-primary/10 text-primary',
    },
    {
      label: t('navigation.security'),
      href: '/security',
      Icon: ShieldIcon,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: t('navigation.account'),
      href: '/account',
      Icon: UserIdIcon,
      color: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    },
    {
      label: t('navigation.sessions'),
      href: '/sessions',
      Icon: LayersIcon,
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      label: t('navigation.settings'),
      href: '/settings',
      Icon: SettingsIcon,
      color: 'bg-muted text-foreground',
    },
    {
      label: t('navigation.notifications'),
      href: '/notifications',
      Icon: BellIcon,
      color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Chart2Icon className="h-4 w-4" aria-hidden />
          {t('dashboard.quickActions')}
        </CardTitle>
        <CardDescription>{t('dashboard.quickActionsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {actions.map((action) => (
            <Button
              key={action.href}
              variant="outline"
              asChild
              className="h-24 flex-col gap-2 justify-center"
            >
              <Link to={action.href}>
                <div className={cn('p-2.5 rounded-xl', action.color)}>
                  <action.Icon className="h-5 w-5" aria-hidden />
                </div>
                <span className="text-xs font-medium text-center">{action.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
