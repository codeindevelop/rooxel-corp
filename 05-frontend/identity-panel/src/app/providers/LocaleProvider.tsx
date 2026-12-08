'use client';

import * as React from 'react';
import { useTranslation } from 'react-i18next';
import {
  getLocaleDirection,
  supportedLocales,
  type SupportedLocale,
} from '@/i18n';
import { useAuthStore } from '@/store';

interface LocaleProviderProps {
  children: React.ReactNode;
}

function isSupportedLocale(value: string | undefined): value is SupportedLocale {
  return Boolean(value && supportedLocales.some((locale) => locale.code === value));
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const { i18n } = useTranslation();
  const userLocale = useAuthStore((state) => state.user?.locale);

  React.useEffect(() => {
    if (isSupportedLocale(userLocale) && i18n.language !== userLocale) {
      void i18n.changeLanguage(userLocale);
    }
  }, [userLocale, i18n]);

  const activeLocale: SupportedLocale = isSupportedLocale(i18n.language)
    ? i18n.language
    : 'en';

  React.useEffect(() => {
    const direction = getLocaleDirection(activeLocale);
    document.documentElement.dir = direction;
    document.documentElement.lang = activeLocale;
    window.dispatchEvent(
      new CustomEvent<SupportedLocale>('rooxel:locale-change', {
        detail: activeLocale,
      })
    );
  }, [activeLocale]);

  return <>{children}</>;
}
