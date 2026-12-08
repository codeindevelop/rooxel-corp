import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { configureAuthBridge, type TokenResponse } from '@/lib/api';

/**
 * The signed-in identity, as returned by `GET /auth/me`.
 *
 * This mirrors the flat resource produced by ROOXEL Main API: `Identity`
 * columns plus the 1:1 `Account` profile columns. It is client state — the
 * authoritative copy always lives on the server and is refreshed through
 * TanStack Query (`queryKeys.auth.me()`), never written here from a form.
 */
export interface CurrentUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  phoneNumber: string | null;
  locale: string;
  timezone: string;
  status: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  mfaEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;

  // Account profile columns
  avatarUrl: string | null;
  bio: string | null;
  website: string | null;
  company: string | null;
  jobTitle: string | null;
  givenName: string | null;
  familyName: string | null;
  middleName: string | null;
  preferredName: string | null;
  accountType: string;

  // Extended profile fields (optional)
  location: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  pronouns: string | null;
  twitter: string | null;
  linkedin: string | null;
  github: string | null;
  firstName?: string | null;
  lastName?: string | null;
  roles?: string[];
  permissions?: string[];
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  user: CurrentUser | null;

  /** Establish a session from a successful sign-in / sign-up / OTP exchange. */
  setSession: (tokens: SessionTokens, user: CurrentUser) => void;
  /** Replace the cached identity after a profile mutation. */
  setUser: (user: CurrentUser) => void;
  /** Alias for setUser. */
  updateUser: (user: CurrentUser) => void;
  /** Persist a rotated token pair produced by the silent refresh. */
  updateTokens: (tokens: TokenResponse | SessionTokens) => void;
  /** Drop everything. Safe to call when already signed out. */
  clearSession: () => void;
  /** Alias for clearSession. */
  clearAuth: () => void;
}

const initialState = {
  accessToken: null as string | null,
  refreshToken: null as string | null,
  isAuthenticated: false,
  user: null as CurrentUser | null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,

      setSession: (tokens, user) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          isAuthenticated: true,
          user,
        }),

      setUser: (user) => set({ user }),
      updateUser: (user) => set({ user }),

      updateTokens: (tokens) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        }),

      clearSession: () => set({ ...initialState }),
      clearAuth: () => set({ ...initialState }),
    }),
    {
      name: 'rooxel-auth',
      storage: createJSONStorage(() => localStorage),
      // Only the session survives a reload. Derived flags are recomputed so a
      // stale `isAuthenticated: true` with a missing token cannot happen.
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<AuthState>;
        const accessToken = stored.accessToken ?? null;
        const refreshToken = stored.refreshToken ?? null;
        return {
          ...current,
          accessToken,
          refreshToken,
          user: stored.user ?? null,
          isAuthenticated: Boolean(accessToken && refreshToken),
        };
      },
    }
  )
);

/**
 * Wire the auth store into the API transport.
 *
 * The transport must not import the store (that would create a cycle through
 * the store's own API usage), so the store registers itself here once. This
 * module has no other side effects and is imported by `src/store/index.ts`.
 */
configureAuthBridge({
  getAccessToken: () => useAuthStore.getState().accessToken,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  onTokensRefreshed: (tokens) => useAuthStore.getState().updateTokens(tokens),
  onSessionExpired: () => useAuthStore.getState().clearSession(),
});

/** Convenience selector: is a session currently established? */
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;

/** Convenience helper: clear the auth session */
export const clearAuth = () => useAuthStore.getState().clearSession();
