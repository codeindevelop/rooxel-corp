'use client';

import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { Button } from '@/core/ui/button';
import { BellIcon, HamburgerMenuIcon } from '@/core/icons';
import { selectUnreadCount, useNotificationStore, useUIStore } from '@/store';

interface MainHeaderProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
}

export function MainHeader({ pageTitle, onOpenMobileMenu }: MainHeaderProps) {
  const { t } = useTranslation();
  const toggleSidebarCollapsed = useUIStore((state) => state.toggleSidebarCollapsed);
  const unreadCount = useNotificationStore(selectUnreadCount);

  return (
    <header className="sticky top-0 z-30 h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={onOpenMobileMenu}
          aria-label={t('navigation.openMenu')}
        >
          <HamburgerMenuIcon className="h-5 w-5" aria-hidden />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="hidden md:inline-flex"
          onClick={toggleSidebarCollapsed}
          aria-label={t('navigation.toggleSidebar')}
        >
          <HamburgerMenuIcon className="h-5 w-5" aria-hidden />
        </Button>

        <span className="font-semibold text-sm sm:text-base truncate">{pageTitle}</span>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon-sm" asChild className="relative">
          <Link to="/notifications" aria-label={t('navigation.notifications')}>
            <BellIcon className="h-5 w-5" aria-hidden />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -end-1 h-4 min-w-4 px-1 text-[10px] leading-none flex items-center justify-center"
              >
                {unreadCount}
              </Badge>
            )}
          </Link>
        </Button>
      </div>
    </header>
  );
}
