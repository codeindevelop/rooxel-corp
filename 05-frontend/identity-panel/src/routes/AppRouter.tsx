'use client';

import * as React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ErrorPage } from '@/core/pages/ErrorPage';
import { AuthLayout } from '@/layouts/auth/AuthLayout';
import { MainLayout } from '@/layouts/main/MainLayout';
import { PublicLayout } from '@/layouts/public/PublicLayout';
import { ProtectedRoute, PublicOnlyRoute } from './guards';
import { registerAllRoutes, routeRegistry } from './index';
import type { RouteConfig } from './types';

class RouteErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          statusCode={500}
          onRetry={() => {
            this.setState({ hasError: false });
          }}
        />
      );
    }
    return this.props.children;
  }
}

function wrapRouteElement(route: RouteConfig): React.ReactNode {
  if (route.requiresAuth) {
    return <ProtectedRoute>{route.element}</ProtectedRoute>;
  }
  if (route.isPublicOnly) {
    return <PublicOnlyRoute>{route.element}</PublicOnlyRoute>;
  }
  return route.element;
}

export function AppRouter() {
  registerAllRoutes();

  const authRoutes = routeRegistry.getRoutesByLayout('auth');
  const mainRoutes = routeRegistry.getRoutesByLayout('main');
  const publicRoutes = routeRegistry.getRoutesByLayout('public');
  const defaultRoutes = routeRegistry.getRoutesByLayout('default');

  return (
    <BrowserRouter>
      <RouteErrorBoundary>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route element={<AuthLayout />}>
            {authRoutes.map((route) => (
              <Route
                key={route.id}
                path={route.path}
                element={wrapRouteElement(route)}
              />
            ))}
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            {mainRoutes.map((route) => (
              <Route key={route.id} path={route.path} element={route.element} />
            ))}
          </Route>

          {publicRoutes.length > 0 && (
            <Route element={<PublicLayout />}>
              {publicRoutes.map((route) => (
                <Route
                  key={route.id}
                  path={route.path}
                  element={wrapRouteElement(route)}
                />
              ))}
            </Route>
          )}

          {defaultRoutes.map((route) => (
            <Route key={route.id} path={route.path} element={route.element} />
          ))}
        </Routes>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}
