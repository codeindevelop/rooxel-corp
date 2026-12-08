'use client';

import type { RouteConfig, RouteGroup } from '@/routes/types';
import { UserIcon } from '@/core/icons';
import { ProfileView } from '../views/ProfileView';

export const profileRoutes: RouteConfig[] = [
  {
    path: '/profile',
    element: <ProfileView />,
    id: 'profile.index',
    label: 'navigation.profile',
    icon: UserIcon,
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.profile',
      description: 'profile.profileDescription',
    },
  },
];

export const profileRouteGroup: RouteGroup = {
  id: 'profile',
  title: 'navigation.profile',
  icon: UserIcon,
  routes: profileRoutes,
  order: 2,
};