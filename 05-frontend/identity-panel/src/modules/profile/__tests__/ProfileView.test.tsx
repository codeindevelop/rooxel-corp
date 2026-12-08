import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';
import { ApiError } from '@/lib/api';
import { queryKeys } from '@/lib/query';
import { useAuthStore, type CurrentUser } from '@/store';
import { profileApi } from '../api/profile.api';
import { useProfileStore } from '../store/profile.store';
import { ProfileView } from '../views/ProfileView';

const baseUser: CurrentUser = {
  id: 'usr-profile-1',
  email: 'ada@rooxel.io',
  username: 'ada_lovelace',
  displayName: 'Ada Lovelace',
  phoneNumber: '+15551234567',
  locale: 'en',
  timezone: 'UTC',
  status: 'active',
  emailVerified: true,
  phoneVerified: true,
  mfaEnabled: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  lastLoginAt: null,
  avatarUrl: null,
  bio: 'Mathematician and pioneer.',
  website: 'https://rooxel.io',
  company: 'ROOXEL',
  jobTitle: 'Principal Architect',
  givenName: 'Ada',
  familyName: 'Lovelace',
  middleName: null,
  preferredName: 'Ada Lovelace',
  accountType: 'personal',
  location: 'London, UK',
  dateOfBirth: null,
  gender: null,
  pronouns: 'she/her',
  twitter: null,
  linkedin: null,
  github: 'ada',
  firstName: 'Ada',
  lastName: 'Lovelace',
};

function renderProfile() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

  return {
    queryClient,
    invalidateSpy,
    ...render(
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <MemoryRouter>
            <ProfileView />
          </MemoryRouter>
        </I18nextProvider>
      </QueryClientProvider>
    ),
  };
}

describe('ProfileView', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    useAuthStore
      .getState()
      .setSession({ accessToken: 'acc-1', refreshToken: 'ref-1' }, baseUser);
    useProfileStore.getState().setActiveTab('personal');
    vi.restoreAllMocks();
  });

  it('shows loading skeleton initially when user cache is empty and then renders profile details', async () => {
    useAuthStore.setState({ user: null, isAuthenticated: true });
    let resolveProfile: (value: CurrentUser) => void;
    const pending = new Promise<CurrentUser>((resolve) => {
      resolveProfile = resolve;
    });
    vi.spyOn(profileApi, 'getProfile').mockReturnValueOnce(pending);

    renderProfile();
    expect(screen.getByTestId('profile-loading')).toBeInTheDocument();

    resolveProfile!(baseUser);
    expect(await screen.findByDisplayValue('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByDisplayValue('ada_lovelace')).toBeDisabled();
  });

  it('renders error alert and retries on API failure', async () => {
    const user = userEvent.setup();
    useAuthStore.setState({ user: null, isAuthenticated: true });
    const getProfileSpy = vi
      .spyOn(profileApi, 'getProfile')
      .mockRejectedValueOnce(
        new ApiError({
          status: 503,
          kind: 'http',
          messages: ['Profile backend unavailable'],
        })
      )
      .mockResolvedValueOnce(baseUser);

    renderProfile();

    expect(
      await screen.findByText(/could not load your latest profile/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Profile backend unavailable')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /retry/i }));
    await waitFor(() => {
      expect(getProfileSpy).toHaveBeenCalledTimes(2);
    });
    expect(await screen.findByDisplayValue('Ada Lovelace')).toBeInTheDocument();
  });

  it('validates required displayName with localized copy and saves updated profile while invalidating query cache', async () => {
    const user = userEvent.setup();
    vi.spyOn(profileApi, 'getProfile').mockResolvedValue(baseUser);
    const updatedUser: CurrentUser = {
      ...baseUser,
      displayName: 'Ada King',
      givenName: 'Ada',
      familyName: 'King',
      firstName: 'Ada',
      lastName: 'King',
    };
    const updateSpy = vi
      .spyOn(profileApi, 'updateProfile')
      .mockResolvedValue(updatedUser);

    const { invalidateSpy } = renderProfile();

    const displayNameInput = await screen.findByLabelText(/display name/i);
    await user.clear(displayNameInput);

    expect(
      await screen.findByText(/display name is required/i)
    ).toBeInTheDocument();

    await user.type(displayNameInput, 'Ada King');
    const lastNameInput = screen.getByLabelText(/last name/i);
    await user.clear(lastNameInput);
    await user.type(lastNameInput, 'King');

    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await waitFor(() => expect(saveButton).toBeEnabled());
    await user.click(saveButton);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          displayName: 'Ada King',
          firstName: 'Ada',
          lastName: 'King',
        })
      );
    });

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.auth.me() });
    expect(useAuthStore.getState().user?.displayName).toBe('Ada King');
  });

  it('switches language preference on profile save and updates active i18n language', async () => {
    const user = userEvent.setup();
    vi.spyOn(profileApi, 'getProfile').mockResolvedValue(baseUser);
    vi.spyOn(profileApi, 'updateProfile').mockResolvedValue({
      ...baseUser,
      locale: 'fa',
    });

    renderProfile();
    await screen.findByDisplayValue('Ada Lovelace');

    const languageTabs = screen.getAllByRole('tab', { name: /language & region/i });
    await user.click(languageTabs[0]!);
    const localeTrigger = await screen.findByRole('combobox', {
      name: /preferred language/i,
    });
    await user.click(localeTrigger);

    const persianOption = await screen.findByRole('option', { name: /فارسی/i });
    await user.click(persianOption);

    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await waitFor(() => expect(saveButton).toBeEnabled());
    await user.click(saveButton);

    await waitFor(() => {
      expect(i18n.language).toBe('fa');
    });
  });
});
