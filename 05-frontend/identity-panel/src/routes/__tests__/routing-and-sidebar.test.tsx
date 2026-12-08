import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { TooltipProvider } from '@/core/ui/tooltip';
import { MainLayout } from '@/layouts/main/MainLayout';
import { ErrorPage, type SupportedHttpErrorCode } from '@/core/pages/ErrorPage';
import { registerAllRoutes } from '@/routes';
import { ProtectedRoute, PublicOnlyRoute } from '@/routes/guards';
import { authApi } from '@/modules/auth/api/auth.api';
import { useAuthStore, type CurrentUser } from '@/store';

const mockUser: CurrentUser = {
  id: 'usr-nav-1',
  email: 'nav@rooxel.io',
  username: 'nav_user',
  displayName: 'Nav User',
  phoneNumber: null,
  locale: 'en',
  timezone: 'UTC',
  status: 'active',
  emailVerified: true,
  phoneVerified: false,
  mfaEnabled: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  lastLoginAt: null,
  avatarUrl: null,
  bio: null,
  website: null,
  company: null,
  jobTitle: null,
  givenName: 'Nav',
  familyName: 'User',
  middleName: null,
  preferredName: null,
  accountType: 'personal',
  location: null,
  dateOfBirth: null,
  gender: null,
  pronouns: null,
  twitter: null,
  linkedin: null,
  github: null,
};

function renderWithRouter(ui: React.ReactElement, initialEntries: string[]) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <TooltipProvider>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </TooltipProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}

describe('routing guards, error pages, and two-layer sidebar', () => {
  beforeEach(async () => {
    registerAllRoutes();
    await i18n.changeLanguage('en');
    useAuthStore.getState().clearSession();
    vi.restoreAllMocks();
  });

  it('shows a non-flashing loading spinner while resolving session and redirects unauthenticated users to /signin', async () => {
    let resolveSession: (value: CurrentUser) => void;
    vi.spyOn(authApi, 'getMe').mockImplementation(
      () =>
        new Promise<CurrentUser>((resolve) => {
          resolveSession = resolve;
        })
    );
    useAuthStore.setState({
      accessToken: 'acc-pending',
      refreshToken: 'ref-pending',
      isAuthenticated: true,
      user: null,
    });

    renderWithRouter(
      <Routes>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div>Private Dashboard Content</div>
            </ProtectedRoute>
          }
        />
        <Route path="/signin" element={<div>Sign In Page</div>} />
      </Routes>,
      ['/dashboard']
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Private Dashboard Content')).not.toBeInTheDocument();

    resolveSession!(mockUser);
    expect(await screen.findByText('Private Dashboard Content')).toBeInTheDocument();
  });

  it('redirects unauthenticated guests to /signin and authenticated users away from guest-only routes', () => {
    renderWithRouter(
      <Routes>
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <div>Protected Profile</div>
            </ProtectedRoute>
          }
        />
        <Route path="/signin" element={<div>Sign In Route</div>} />
      </Routes>,
      ['/profile']
    );
    expect(screen.getByText('Sign In Route')).toBeInTheDocument();

    useAuthStore
      .getState()
      .setSession({ accessToken: 'acc-1', refreshToken: 'ref-1' }, mockUser);

    renderWithRouter(
      <Routes>
        <Route
          path="/signin"
          element={
            <PublicOnlyRoute>
              <div>Guest Only Sign In</div>
            </PublicOnlyRoute>
          }
        />
        <Route path="/dashboard" element={<div>Authenticated Dashboard</div>} />
      </Routes>,
      ['/signin']
    );
    expect(screen.getByText('Authenticated Dashboard')).toBeInTheDocument();
  });

  it('renders localized HTTP error pages for 400, 401, 403, 404, 408, 429, 500, 502, and 503', () => {
    const codes: SupportedHttpErrorCode[] = [400, 401, 403, 404, 408, 429, 500, 502, 503];

    for (const code of codes) {
      const { unmount } = renderWithRouter(<ErrorPage statusCode={code} />, [`/${code}`]);
      expect(screen.getByText(String(code))).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: i18n.t(`errors.http.${code}.title`) })
      ).toBeInTheDocument();
      unmount();
    }
  });

  it('navigates between primary rail groups and contextual secondary sidebar routes', async () => {
    const user = userEvent.setup();
    useAuthStore
      .getState()
      .setSession({ accessToken: 'acc-1', refreshToken: 'ref-1' }, mockUser);

    renderWithRouter(
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<div>Dashboard Body</div>} />
          <Route path="/profile" element={<div>Profile Body</div>} />
          <Route path="/account" element={<div>Account Body</div>} />
          <Route path="/security" element={<div>Security Body</div>} />
          <Route path="/sessions" element={<div>Sessions Body</div>} />
          <Route path="/settings" element={<div>Settings Body</div>} />
        </Route>
      </Routes>,
      ['/dashboard']
    );

    expect(screen.getByText('Dashboard Body')).toBeInTheDocument();

    const securityGroupBtn = screen.getByRole('button', { name: 'Security' });
    await user.click(securityGroupBtn);

    await waitFor(() => {
      expect(screen.getByText('Security Body')).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /sessions/i })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /sessions/i }));
    expect(await screen.findByText('Sessions Body')).toBeInTheDocument();
  });
});
