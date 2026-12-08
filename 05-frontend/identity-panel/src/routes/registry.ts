import type { ComponentType } from 'react';
import type { RouteConfig, RouteGroup, NavigationItem, RouteRegistry } from './types';

class RouteRegistryImpl implements RouteRegistry {
  private routes: RouteConfig[] = [];
  private routeGroups: RouteGroup[] = [];

  register(moduleRoutes: RouteConfig[]): void {
    this.routes.push(...moduleRoutes);
  }

  registerGroup(group: RouteGroup): void {
    const existingIndex = this.routeGroups.findIndex((g) => g.id === group.id);
    if (existingIndex >= 0) {
      this.routeGroups[existingIndex] = group;
    } else {
      this.routeGroups.push(group);
    }
  }

  getRoutes(): RouteConfig[] {
    return this.routes;
  }

  getRoutesByLayout(layout: 'main' | 'auth' | 'public' | 'default'): RouteConfig[] {
    return this.routes.filter((route) => route.layout === layout);
  }

  getPublicRoutes(): RouteConfig[] {
    return this.routes.filter((route) => route.isPublicOnly === true);
  }

  getAuthRoutes(): RouteConfig[] {
    return this.routes.filter((route) => route.requiresAuth === true);
  }

  getNavigationItems(): NavigationItem[] {
    return this.routes
      .filter(
        (route) =>
          route.layout === 'main' &&
          route.meta?.hideInNav !== true &&
          Boolean(route.label)
      )
      .map((route) => ({
        id: route.id,
        label: route.label ?? route.id,
        href: route.path,
        icon: route.icon,
      }));
  }

  getGroupedNavigation(): RouteGroup[] {
    return [...this.routeGroups].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  clear(): void {
    this.routes = [];
    this.routeGroups = [];
  }
}

export const routeRegistry = new RouteRegistryImpl();

export function createRoutes(routes: RouteConfig[]): RouteConfig[] {
  return routes;
}

export function createRouteGroup(
  id: string,
  title: string,
  routes: RouteConfig[],
  order?: number,
  options?: {
    icon?: ComponentType<{ className?: string }>;
    description?: string;
  }
): RouteGroup {
  return {
    id,
    title,
    routes,
    order,
    icon: options?.icon,
    description: options?.description,
  };
}