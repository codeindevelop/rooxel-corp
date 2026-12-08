'use client';

import { Providers } from '@/app/providers';
import { AuthSessionSync } from '@/modules/auth';
import { AppRouter } from '@/routes/AppRouter';

export function App() {
  return (
    <Providers>
      <AuthSessionSync>
        <AppRouter />
      </AuthSessionSync>
    </Providers>
  );
}