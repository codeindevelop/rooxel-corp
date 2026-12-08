'use client';

import * as React from 'react';
import { Link, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button } from '@/core/ui/button';
import { CloseIcon, HamburgerMenuIcon } from '@/core/icons';
import { supportedLocales } from '@/i18n';

export function PublicLayout() {
  const { t, i18n } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="font-bold text-xl" aria-label="ROOXEL">
            ROOXEL
          </Link>

          <div className="flex items-center gap-3">
            <select
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value)}
              className="hidden sm:block bg-transparent border border-input rounded-md px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label={t('common.language')}
            >
              {supportedLocales.map((locale) => (
                <option key={locale.code} value={locale.code}>
                  {locale.nativeName}
                </option>
              ))}
            </select>

            <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex">
              <Link to="/signin">{t('auth.signIn')}</Link>
            </Button>
            <Button variant="default" size="sm" asChild className="hidden md:inline-flex">
              <Link to="/signup">{t('auth.signUp')}</Link>
            </Button>

            <button
              type="button"
              className="md:hidden p-2 rounded-md hover:bg-accent"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? t('common.close') : t('common.open')}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <CloseIcon className="h-5 w-5" aria-hidden />
              ) : (
                <HamburgerMenuIcon className="h-5 w-5" aria-hidden />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t px-4 py-4 space-y-4">
            <select
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value)}
              className="w-full bg-background border border-input rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              aria-label={t('common.language')}
            >
              {supportedLocales.map((locale) => (
                <option key={locale.code} value={locale.code}>
                  {locale.nativeName}
                </option>
              ))}
            </select>
            <div className="flex flex-col gap-2">
              <Button variant="outline" asChild className="w-full">
                <Link to="/signin" onClick={() => setMobileMenuOpen(false)}>
                  {t('auth.signIn')}
                </Link>
              </Button>
              <Button variant="default" asChild className="w-full">
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>
                  {t('auth.signUp')}
                </Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t bg-background/50 py-6 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} ROOXEL
      </footer>
    </div>
  );
}