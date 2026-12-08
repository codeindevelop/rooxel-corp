'use client';

import * as React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useTranslation } from 'react-i18next';
import { SolarProvider } from '@/core/icons/SolarProvider';
import { FontProvider } from '@/core/fonts/FontProvider';
import { TooltipProvider } from '@/core/ui/tooltip';
import { createQueryClient } from '@/lib/query';
import { getLocaleDirection, supportedLocales, type SupportedLocale } from '@/i18n';
import { ThemeProvider } from './ThemeProvider';
import { LocaleProvider } from './LocaleProvider';

interface AppProvidersProps {
  children: React.ReactNode;
}

const queryClient = createQueryClient();

function resolveSupportedLocale(language: string | undefined): SupportedLocale {
  return supportedLocales.some((l) => l.code === language)
    ? (language as SupportedLocale)
    : 'en';
}

function ToasterWithDirection() {
  const { i18n } = useTranslation();
  const locale = resolveSupportedLocale(i18n.language);
  const isRtl = getLocaleDirection(locale) === 'rtl';

  return (
    <Toaster
      dir={isRtl ? 'rtl' : 'ltr'}
      position={isRtl ? 'top-left' : 'top-right'}
      toastOptions={{
        classNames: {
          toast: 'bg-popover text-popover-foreground border border-border shadow-md',
          description: 'text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground',
          cancelButton: 'bg-secondary text-secondary-foreground',
        },
      }}
    />
  );
}

export function AppProviders({ children }: AppProvidersProps) {
  const { i18n } = useTranslation();
  const initialLocale = resolveSupportedLocale(i18n.language);

  return (
    <SolarProvider>
      <QueryClientProvider client={queryClient}>
        <FontProvider initialLocale={initialLocale}>
          <ThemeProvider>
            <LocaleProvider>
              <TooltipProvider delayDuration={150}>
                {children}
                <ToasterWithDirection />
              </TooltipProvider>
            </LocaleProvider>
          </ThemeProvider>
        </FontProvider>
      </QueryClientProvider>
    </SolarProvider>
  );
}
