'use client';

import type { RouteConfig, RouteGroup } from '@/routes/types';
import { HomeIcon } from '@/core/icons';
import { DashboardView } from '../views/DashboardView';

export const dashboardRoutes: RouteConfig[] = [
  {
    path: '/dashboard',
    element: <DashboardView />,
    id: 'dashboard.index',
    label: 'navigation.dashboard',
    icon: HomeIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.dashboard',
      description: 'dashboard.welcomeDescription',
    },
  },
];

export const dashboardRouteGroup: RouteGroup = {
  id: 'dashboard',
  title: 'navigation.dashboard',
  icon: HomeIcon,
  routes: dashboardRoutes,
  order: 1,
};