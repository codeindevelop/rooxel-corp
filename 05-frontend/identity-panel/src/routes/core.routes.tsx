'use client';

import { ErrorPage, type SupportedHttpErrorCode } from '@/core/pages/ErrorPage';
import { ComingSoon } from '@/core/pages/ComingSoon';
import type { RouteConfig } from './types';

const HTTP_ERROR_CODES: SupportedHttpErrorCode[] = [
  400,
  401,
  403,
  404,
  408,
  429,
  500,
  502,
  503,
];

export const coreRoutes: RouteConfig[] = [
  ...HTTP_ERROR_CODES.map((code) => ({
    path: `/${code}`,
    element: <ErrorPage statusCode={code} />,
    id: `core.${code}`,
    layout: 'default' as const,
    meta: {
      title: `errors.http.${code}.title`,
      hideInNav: true,
    },
  })),
  {
    path: '/activity',
    element: <ComingSoon titleKey="navigation.activity" />,
    id: 'core.activity',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.activity',
      hideInNav: true,
    },
  },
  {
    path: '/devices',
    element: <ComingSoon titleKey="navigation.devices" />,
    id: 'core.devices',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.devices',
      hideInNav: true,
    },
  },
  {
    path: '/api-keys',
    element: <ComingSoon titleKey="navigation.apiKeys" />,
    id: 'core.api-keys',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.apiKeys',
      hideInNav: true,
    },
  },
  {
    path: '/team',
    element: <ComingSoon titleKey="navigation.team" />,
    id: 'core.team',
    layout: 'main',
    requiresAuth: true,
    meta: {
      title: 'navigation.team',
      hideInNav: true,
    },
  },
  {
    path: '*',
    element: <ErrorPage statusCode={404} />,
    id: 'core.catch-all',
    layout: 'default',
    meta: {
      title: 'errors.http.404.title',
      hideInNav: true,
    },
  },
];