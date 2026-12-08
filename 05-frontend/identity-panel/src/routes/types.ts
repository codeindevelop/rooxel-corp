import type { ComponentType, ReactElement } from 'react';

export interface RouteConfig {
  /** Path segment for this route */
  path: string;
  /** Component to render */
  element: ReactElement;
  /** Route identifier for navigation */
  id: string;
  /** Human-readable label (i18n key) */
  label?: string;
  /** Icon component (Solar Icons V2) */
  icon?: ComponentType<{ className?: string }>;
  /** Whether this route requires authentication */
  requiresAuth?: boolean;
  /** Whether this route is only for unauthenticated visitors */
  isPublicOnly?: boolean;
  /** Layout to wrap this route with */
  layout?: 'main' | 'auth' | 'public' | 'default';
  /** Children routes for nested routing */
  children?: RouteConfig[];
  /** Meta information */
  meta?: {
    title?: string;
    description?: string;
    hideInNav?: boolean;
    badgeCountKey?: 'notifications';
  };
}

export interface RouteGroup {
  id: string;
  title: string;
  icon?: ComponentType<{ className?: string }>;
  description?: string;
  routes: RouteConfig[];
  order?: number;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon?: ComponentType<{ className?: string }>;
  badge?: string | number;
  isActive?: boolean;
}

export interface RouteRegistry {
  getRoutes(): RouteConfig[];
  getRoutesByLayout(layout: 'main' | 'auth' | 'public' | 'default'): RouteConfig[];
  getPublicRoutes(): RouteConfig[];
  getAuthRoutes(): RouteConfig[];
  getNavigationItems(): NavigationItem[];
  getGroupedNavigation(): RouteGroup[];
}