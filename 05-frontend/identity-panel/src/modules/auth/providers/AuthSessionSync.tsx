import * as React from 'react';
import { useAuthSession } from '../hooks/use-auth-session';

interface AuthSessionSyncProps {
  children: React.ReactNode;
}

export function AuthSessionSync({ children }: AuthSessionSyncProps) {
  useAuthSession();
  return <>{children}</>;
}
