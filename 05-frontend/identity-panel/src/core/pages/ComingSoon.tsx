'use client';

import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { HomeIcon, HourglassIcon } from '@/core/icons';

interface ComingSoonProps {
  titleKey: string;
  descriptionKey?: string;
}

export function ComingSoon({ titleKey, descriptionKey }: ComingSoonProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <HourglassIcon className="h-8 w-8 text-primary" aria-hidden />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{t(titleKey)}</h1>
          <p className="text-muted-foreground">
            {descriptionKey ? t(descriptionKey) : t('errors.comingSoon')}
          </p>
        </div>
        <p className="text-muted-foreground/80 text-sm">{t('errors.comingSoonBadge')}</p>
        <Button asChild variant="outline">
          <Link to="/dashboard">
            <HomeIcon className="me-2 h-4 w-4" aria-hidden />
            {t('errors.backToDashboard')}
          </Link>
        </Button>
      </div>
    </div>
  );
}
