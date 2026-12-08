import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { ApiError } from '@/lib/api';
import { useAuthStore, type CurrentUser } from '@/store';
import { OAUTH_STATE_STORAGE_KEY } from '../constants/auth.constants';
import { authApi } from '../api/auth.api';
import { useLogout } from '../hooks/use-logout';
import { useAuthFlowStore } from '../store/auth-flow.store';
import { OAuthCallbackView } from '../views/OAuthCallbackView';
import { SignInView } from '../views/SignInView';
import { SignUpView } from '../views/SignUpView';

const mockUser: CurrentUser = {
  id: 'usr-1',
  email: 'ada@rooxel.io',
  username: 'ada_lovelace',
  displayName: 'Ada Lovelace',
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
  givenName: 'Ada',
  familyName: 'Lovelace',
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

function renderWithProviders(ui: React.ReactElement, initialEntries: string[] = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </I18nextProvider>
      </QueryClientProvider>
    ),
  };
}

function LogoutProbe() {
  const logout = useLogout();
  return (
    <button type="button" onClick={() => logout.mutate()}>
      Trigger Logout
    </button>
  );
}

describe('authentication views and hooks', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    useAuthStore.getState().clearSession();
    useAuthFlowStore.getState().resetAllFlows();
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('supports unified identifier login, password visibility toggle, and redirects on success', async () => {
    const user = userEvent.setup();
    const signInSpy = vi.spyOn(authApi, 'signIn').mockResolvedValue({
      tokens: {
        accessToken: 'acc-1',
        refreshToken: 'ref-1',
        tokenType: 'Bearer',
        expiresIn: 900,
        refreshExpiresIn: 604800,
      },
      user: mockUser,
    });

    renderWithProviders(
      <Routes>
        <Route path="/signin" element={<SignInView />} />
        <Route path="/dashboard" element={<div>Dashboard Landing</div>} />
      </Routes>,
      ['/signin']
    );

    const identifierInput = screen.getByLabelText(/email, phone number, or username/i);
    const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;

    expect(passwordInput.type).toBe('password');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput.type).toBe('text');

    await user.type(identifierInput, 'ada@rooxel.io');
    await user.type(passwordInput, 'StrongPass!123');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => {
      expect(signInSpy).toHaveBeenCalledWith({
        identifier: 'ada@rooxel.io',
        password: 'StrongPass!123',
        rememberMe: false,
      });
    });

    expect(await screen.findByText('Dashboard Landing')).toBeInTheDocument();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('switches to Login with One-Time Code and handles backend 501 unavailability truthfully', async () => {
    const user = userEvent.setup();
    vi.spyOn(authApi, 'requestOtpLogin').mockRejectedValue(
      new ApiError({
        status: 501,
        kind: 'http',
        messages: ['Not Implemented'],
      })
    );

    renderWithProviders(
      <Routes>
        <Route path="/signin" element={<SignInView />} />
      </Routes>,
      ['/signin']
    );

    await user.click(screen.getByRole('tab', { name: /login with one-time code/i }));
    await user.type(
      screen.getByLabelText(/email, phone number, or username/i),
      'ada@rooxel.io'
    );
    await user.click(screen.getByRole('button', { name: /send one-time code/i }));

    expect(
      await screen.findByText(/one-time code sign-in is not yet enabled on the backend server/i)
    ).toBeInTheDocument();
  });

  it('runs 3-step registration with Generate Random Password and advances to OTP verification', async () => {
    const user = userEvent.setup();
    const signUpSpy = vi.spyOn(authApi, 'signUp').mockResolvedValue({
      user: { ...mockUser, emailVerified: false },
      requiresVerification: true,
    });

    renderWithProviders(
      <Routes>
        <Route path="/signup" element={<SignUpView />} />
      </Routes>,
      ['/signup']
    );

    await user.type(screen.getByLabelText(/first name/i), 'Ada');
    await user.type(screen.getByLabelText(/last name/i), 'Lovelace');
    await user.type(
      screen.getByLabelText(/email, phone number, or username/i),
      'ada@rooxel.io'
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /continue/i }));

    const generateButton = await screen.findByRole('button', {
      name: /generate random password/i,
    });
    await user.click(generateButton);

    const pwdField = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    const confirmField = screen.getByLabelText(/confirm password/i) as HTMLInputElement;
    expect(pwdField.value.length).toBeGreaterThanOrEqual(12);
    expect(confirmField.value).toBe(pwdField.value);

    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(signUpSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'ada@rooxel.io',
          firstName: 'Ada',
          lastName: 'Lovelace',
          password: pwdField.value,
        })
      );
    });

    expect(
      await screen.findByText(/enter the 6-digit code sent to ada@rooxel\.io/i)
    ).toBeInTheDocument();
  });

  it('rejects OAuth callback with mismatched CSRF state and completes valid exchange', async () => {
    window.sessionStorage.setItem(
      OAUTH_STATE_STORAGE_KEY,
      JSON.stringify({ state: 'expected-state', provider: 'google', callbackUrl: '/profile' })
    );

    renderWithProviders(
      <Routes>
        <Route path="/auth/oauth/callback" element={<OAuthCallbackView />} />
      </Routes>,
      ['/auth/oauth/callback?code=auth-code&state=wrong-state&provider=google']
    );

    expect(
      await screen.findByText(/invalid oauth state parameter/i)
    ).toBeInTheDocument();

    window.sessionStorage.setItem(
      OAUTH_STATE_STORAGE_KEY,
      JSON.stringify({ state: 'good-state', provider: 'github', callbackUrl: '/profile' })
    );
    const exchangeSpy = vi.spyOn(authApi, 'exchangeOAuthCode').mockResolvedValue({
      tokens: {
        accessToken: 'acc-oauth',
        refreshToken: 'ref-oauth',
        tokenType: 'Bearer',
        expiresIn: 900,
        refreshExpiresIn: 604800,
      },
      user: mockUser,
    });

    renderWithProviders(
      <Routes>
        <Route path="/auth/oauth/callback" element={<OAuthCallbackView />} />
        <Route path="/profile" element={<div>Profile After OAuth</div>} />
      </Routes>,
      ['/auth/oauth/callback?code=oauth-code-123&state=good-state&provider=github']
    );

    await waitFor(() => {
      expect(exchangeSpy).toHaveBeenCalledWith({
        provider: 'github',
        code: 'oauth-code-123',
        state: 'good-state',
      });
    });
    expect(await screen.findByText('Profile After OAuth')).toBeInTheDocument();
  });

  it('clears authenticated state and navigates to /signin on logout', async () => {
    const user = userEvent.setup();
    useAuthStore
      .getState()
      .setSession({ accessToken: 'acc-1', refreshToken: 'ref-1' }, mockUser);
    const signOutSpy = vi.spyOn(authApi, 'signOut').mockResolvedValue();

    renderWithProviders(
      <Routes>
        <Route path="/app" element={<LogoutProbe />} />
        <Route path="/signin" element={<div>Signed Out Screen</div>} />
      </Routes>,
      ['/app']
    );

    await user.click(screen.getByRole('button', { name: /trigger logout/i }));

    await waitFor(() => {
      expect(signOutSpy).toHaveBeenCalledWith('ref-1');
    });
    expect(await screen.findByText('Signed Out Screen')).toBeInTheDocument();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
