'use client';

import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/core/ui/badge';
import { HomeIcon } from '@/core/icons';
import { cn } from '@/core/utils/cn';
import type { RouteGroup } from '@/routes/types';
import { selectUnreadCount, useNotificationStore, useUIStore } from '@/store';

interface SecondarySidebarProps {
  activeGroup: RouteGroup | undefined;
}

export function SecondarySidebar({ activeGroup }: SecondarySidebarProps) {
  const { t } = useTranslation();
  const collapsed = useUIStore((state) => state.sidebarCollapsed);
  const reducedMotion = useUIStore((state) => state.reducedMotion);
  const unreadCount = useNotificationStore(selectUnreadCount);

  if (collapsed || !activeGroup) {
    return null;
  }

  const visibleRoutes = activeGroup.routes.filter(
    (route) => route.meta?.hideInNav !== true
  );

  return (
    <aside
      aria-label={t('navigation.secondaryPanel')}
      className={cn(
        'hidden md:flex w-60 shrink-0 flex-col border-e bg-background/70',
        !reducedMotion && 'transition-opacity duration-200'
      )}
    >
      <div className="h-14 flex items-center px-4 border-b">
        <h2 className="text-sm font-semibold tracking-tight text-foreground truncate">
          {t(activeGroup.title)}
        </h2>
      </div>

      <nav
        key={activeGroup.id}
        className={cn(
          'flex-1 overflow-y-auto p-3 space-y-1',
          !reducedMotion && 'animate-in fade-in-0 duration-150'
        )}
        aria-label={t(activeGroup.title)}
      >
        {visibleRoutes.map((route) => {
          const Icon = route.icon ?? HomeIcon;
          const badgeCount =
            route.meta?.badgeCountKey === 'notifications' ? unreadCount : 0;

          return (
            <NavLink
              key={route.id}
              to={route.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="truncate">{t(route.label ?? route.id)}</span>
              </span>
              {badgeCount > 0 && (
                <Badge variant="secondary" className="text-xs px-1.5 py-0">
                  {badgeCount}
                </Badge>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
