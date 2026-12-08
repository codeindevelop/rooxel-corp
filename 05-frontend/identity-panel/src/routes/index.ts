import { HomeIcon, SettingsIcon, ShieldIcon, UserIcon } from '@/core/icons';
import { accountRoutes } from '@/modules/account';
import { authRoutes } from '@/modules/auth';
import { dashboardRoutes } from '@/modules/dashboard';
import { notificationsRoutes } from '@/modules/notifications';
import { profileRoutes } from '@/modules/profile';
import { securityRoutes } from '@/modules/security';
import { sessionsRoutes } from '@/modules/sessions';
import { settingsRoutes } from '@/modules/settings';
import { coreRoutes } from './core.routes';
import { createRouteGroup, routeRegistry } from './registry';

let registered = false;

export function registerAllRoutes(): void {
  if (registered) return;
  registered = true;

  routeRegistry.register(authRoutes);
  routeRegistry.register(dashboardRoutes);
  routeRegistry.register(profileRoutes);
  routeRegistry.register(accountRoutes);
  routeRegistry.register(securityRoutes);
  routeRegistry.register(sessionsRoutes);
  routeRegistry.register(settingsRoutes);
  routeRegistry.register(notificationsRoutes);
  routeRegistry.register(coreRoutes);

  routeRegistry.registerGroup(
    createRouteGroup('overview', 'navigation.groups.overview', dashboardRoutes, 1, {
      icon: HomeIcon,
    })
  );

  routeRegistry.registerGroup(
    createRouteGroup(
      'identity',
      'navigation.groups.identity',
      [...profileRoutes, ...accountRoutes],
      2,
      { icon: UserIcon }
    )
  );

  routeRegistry.registerGroup(
    createRouteGroup(
      'security',
      'navigation.groups.security',
      [...securityRoutes, ...sessionsRoutes],
      3,
      { icon: ShieldIcon }
    )
  );

  routeRegistry.registerGroup(
    createRouteGroup(
      'preferences',
      'navigation.groups.preferences',
      [...settingsRoutes, ...notificationsRoutes],
      4,
      { icon: SettingsIcon }
    )
  );
}

export { routeRegistry };
export { ProtectedRoute, PublicOnlyRoute } from './guards';
export type { RouteConfig, RouteGroup, NavigationItem, RouteRegistry } from './types';
