'use client';

import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/core/ui/sheet';
import { HomeIcon, Logout2Icon } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { getLocaleDirection, supportedLocales, type SupportedLocale } from '@/i18n';
import { useLogout } from '@/modules/auth';
import type { RouteGroup } from '@/routes/types';
import { selectUnreadCount, useAuthStore, useNotificationStore, useUIStore } from '@/store';

interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: RouteGroup[];
}

export function MobileSidebar({ open, onOpenChange, groups }: MobileSidebarProps) {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const unreadCount = useNotificationStore(selectUnreadCount);
  const logout = useLogout();
  const isRtl = getLocaleDirection(i18n.language as SupportedLocale) === 'rtl';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isRtl ? 'right' : 'left'} className="w-72 p-0 flex flex-col">
        <SheetHeader className="p-4 border-b text-start">
          <SheetTitle>ROOXEL</SheetTitle>
          <SheetDescription className="truncate">
            {user?.displayName || user?.email || t('navigation.dashboard')}
          </SheetDescription>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto p-4 space-y-5" aria-label={t('navigation.mobile')}>
          {groups.map((group) => {
            const visibleRoutes = group.routes.filter((r) => r.meta?.hideInNav !== true);
            if (visibleRoutes.length === 0) return null;

            return (
              <div key={group.id} className="space-y-1.5">
                <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t(group.title)}
                </p>
                {visibleRoutes.map((route) => {
                  const Icon = route.icon ?? HomeIcon;
                  const badgeCount =
                    route.meta?.badgeCountKey === 'notifications' ? unreadCount : 0;

                  return (
                    <NavLink
                      key={route.id}
                      to={route.path}
                      onClick={() => onOpenChange(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                        )
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" aria-hidden />
                        <span>{t(route.label ?? route.id)}</span>
                      </span>
                      {badgeCount > 0 && <Badge variant="secondary">{badgeCount}</Badge>}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value)}
              aria-label={t('common.language')}
              className="rounded-md border border-input bg-background px-2 py-1.5 text-xs"
            >
              {supportedLocales.map((locale) => (
                <option key={locale.code} value={locale.code}>
                  {locale.nativeName}
                </option>
              ))}
            </select>

            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'system')}
              aria-label={t('settings.theme')}
              className="rounded-md border border-input bg-background px-2 py-1.5 text-xs"
            >
              <option value="light">{t('settings.light')}</option>
              <option value="dark">{t('settings.dark')}</option>
              <option value="system">{t('settings.system')}</option>
            </select>
          </div>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={() => {
              onOpenChange(false);
              logout.mutate();
            }}
            loading={logout.isPending}
          >
            <Logout2Icon className="me-2 h-4 w-4" aria-hidden />
            {t('auth.signOut')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
