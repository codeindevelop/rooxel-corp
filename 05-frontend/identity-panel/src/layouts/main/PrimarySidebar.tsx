'use client';

import * as React from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback, AvatarImage } from '@/core/ui/avatar';
import { Button } from '@/core/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/core/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/core/ui/tooltip';
import {
  GlobeIcon,
  HomeIcon,
  Logout2Icon,
  MonitorIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  UserIcon,
} from '@/core/icons';
import { cn } from '@/core/utils/cn';
import { getLocaleDirection, supportedLocales, type SupportedLocale } from '@/i18n';
import { useLogout } from '@/modules/auth';
import type { RouteGroup } from '@/routes/types';
import { useAuthStore, useUIStore, type ThemeMode } from '@/store';

interface PrimarySidebarProps {
  groups: RouteGroup[];
  activeGroupId: string;
  onSelectGroup: (groupId: string) => void;
}

export function PrimarySidebar({
  groups,
  activeGroupId,
  onSelectGroup,
}: PrimarySidebarProps) {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const theme = useUIStore((state) => state.theme);
  const setTheme = useUIStore((state) => state.setTheme);
  const logout = useLogout();
  const railRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const isRtl = getLocaleDirection(i18n.language as SupportedLocale) === 'rtl';
  const tooltipSide = isRtl ? 'left' : 'right';

  const handleRailKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = (index + 1) % groups.length;
      railRefs.current[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex = (index - 1 + groups.length) % groups.length;
      railRefs.current[prevIndex]?.focus();
    }
  };

  const ThemeIcon = theme === 'dark' ? MoonIcon : theme === 'light' ? SunIcon : MonitorIcon;
  const initials =
    (user?.displayName || user?.username || user?.email || 'U')
      .trim()
      .charAt(0)
      .toUpperCase();

  return (
    <aside
      aria-label={t('navigation.primaryRail')}
      className="hidden md:flex w-16 shrink-0 flex-col items-center justify-between border-e bg-muted/30 py-4"
    >
      <div className="flex flex-col items-center gap-4 w-full">
        <Link
          to="/dashboard"
          aria-label={t('navigation.dashboard')}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-sm tracking-tight shadow-sm hover:opacity-90 transition-opacity"
        >
          RX
        </Link>

        <nav className="flex flex-col items-center gap-2 w-full px-2" aria-label={t('navigation.groupsLabel')}>
          {groups.map((group, index) => {
            const Icon = group.icon ?? HomeIcon;
            const isActive = group.id === activeGroupId;
            return (
              <Tooltip key={group.id}>
                <TooltipTrigger asChild>
                  <button
                    ref={(el) => {
                      railRefs.current[index] = el;
                    }}
                    type="button"
                    onClick={() => onSelectGroup(group.id)}
                    onKeyDown={(e) => handleRailKeyDown(e, index)}
                    aria-label={t(group.title)}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </button>
                </TooltipTrigger>
                <TooltipContent side={tooltipSide}>
                  <span>{t(group.title)}</span>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-2">
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('settings.theme')}
                  className="h-10 w-10 rounded-xl"
                >
                  <ThemeIcon className="h-5 w-5" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side={tooltipSide}>{t('settings.theme')}</TooltipContent>
          </Tooltip>
          <DropdownMenuContent side={tooltipSide} align="end">
            <DropdownMenuLabel>{t('settings.theme')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <DropdownMenuItem key={mode} onClick={() => setTheme(mode)}>
                {mode === 'light' && <SunIcon className="me-2 h-4 w-4" aria-hidden />}
                {mode === 'dark' && <MoonIcon className="me-2 h-4 w-4" aria-hidden />}
                {mode === 'system' && <MonitorIcon className="me-2 h-4 w-4" aria-hidden />}
                <span>{t(`settings.${mode}`)}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('common.language')}
                  className="h-10 w-10 rounded-xl"
                >
                  <GlobeIcon className="h-5 w-5" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent side={tooltipSide}>{t('common.language')}</TooltipContent>
          </Tooltip>
          <DropdownMenuContent side={tooltipSide} align="end" className="max-h-72 overflow-y-auto">
            <DropdownMenuLabel>{t('common.language')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {supportedLocales.map((locale) => (
              <DropdownMenuItem
                key={locale.code}
                onClick={() => void i18n.changeLanguage(locale.code)}
              >
                <span className="flex-1">{locale.nativeName}</span>
                {i18n.language === locale.code && (
                  <span className="text-xs text-primary font-semibold">•</span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t('navigation.userMenu')}
              className="h-10 w-10 rounded-full p-0"
            >
              <Avatar className="h-9 w-9">
                {user?.avatarUrl ? (
                  <AvatarImage src={user.avatarUrl} alt={user.displayName || ''} />
                ) : null}
                <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={tooltipSide} align="end" className="w-56">
            <DropdownMenuLabel className="space-y-0.5">
              <p className="font-medium truncate">
                {user?.displayName || user?.username || t('common.user')}
              </p>
              <p className="text-xs text-muted-foreground font-normal truncate">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile">
                <UserIcon className="me-2 h-4 w-4" aria-hidden />
                <span>{t('navigation.profile')}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <SettingsIcon className="me-2 h-4 w-4" aria-hidden />
                <span>{t('navigation.settings')}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              <Logout2Icon className="me-2 h-4 w-4" aria-hidden />
              <span>{t('auth.signOut')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
