'use client';

import type { RouteConfig, RouteGroup } from '@/routes/types';
import { LayersIcon } from '@/core/icons';
import { SessionsView } from '../views/SessionsView';

export const sessionsRoutes: RouteConfig[] = [
  {
    path: '/sessions',
    element: <SessionsView />,
    id: 'sessions.index',
    label: 'navigation.sessions',
    icon: LayersIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.sessions',
      description: 'security.activeSessionsDescription',
    },
  },
];

export const sessionsRouteGroup: RouteGroup = {
  id: 'sessions',
  title: 'navigation.sessions',
  icon: LayersIcon,
  routes: sessionsRoutes,
  order: 5,
};
