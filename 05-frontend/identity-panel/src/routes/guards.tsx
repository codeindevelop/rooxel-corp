'use client';

import * as React from 'react';
import { Navigate, useLocation } from 'react-router';
import { RefreshIcon } from '@/core/icons';
import { useAuthSession } from '@/modules/auth';

interface GuardProps {
  children: React.ReactNode;
}

function SessionLoadingScreen() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background"
      role="status"
      aria-live="polite"
    >
      <RefreshIcon className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <span className="sr-only">Loading session...</span>
    </div>
  );
}

export function ProtectedRoute({ children }: GuardProps) {
  const { isAuthenticated, isResolvingSession } = useAuthSession();
  const location = useLocation();

  if (isResolvingSession) {
    return <SessionLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: GuardProps) {
  const { isAuthenticated, isResolvingSession } = useAuthSession();

  if (isResolvingSession) {
    return <SessionLoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
