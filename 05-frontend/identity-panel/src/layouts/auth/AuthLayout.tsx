'use client';

import * as React from 'react';
import { Link, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu';
import { GlobeIcon, MonitorIcon, MoonIcon, SunIcon } from '@/core/icons';
import { supportedLocales } from '@/i18n';
import { useUIStore, type ThemeMode } from '@/store';

interface AuthLayoutProps {
  children?: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t, i18n } = useTranslation();
  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);

  const ThemeIcon = theme === 'dark' ? MoonIcon : theme === 'light' ? SunIcon : MonitorIcon;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="h-16 border-b px-4 sm:px-6 flex items-center justify-between">
        <Link
          to="/signin"
          className="flex items-center gap-2 font-bold text-lg tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold">
            RX
          </span>
          <span>ROOXEL</span>
        </Link>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t('settings.theme')}
              >
                <ThemeIcon className="h-4 w-4" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                <DropdownMenuItem key={mode} onClick={() => setTheme(mode)}>
                  {t(`settings.${mode}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                aria-label={t('common.language')}
              >
                <GlobeIcon className="h-4 w-4" aria-hidden />
                <span className="uppercase text-xs font-medium">{i18n.language}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
              {supportedLocales.map((locale) => (
                <DropdownMenuItem
                  key={locale.code}
                  onClick={() => void i18n.changeLanguage(locale.code)}
                >
                  {locale.nativeName}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">{children || <Outlet />}</div>
      </main>

      <footer className="py-4 px-6 text-center text-xs text-muted-foreground border-t">
        &copy; {new Date().getFullYear()} ROOXEL
      </footer>
    </div>
  );
}