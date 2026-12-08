import { api, buildUrl, type TokenResponse } from '@/lib/api';
import { apiBaseUrl } from '@/config/env';
import type { CurrentUser } from '@/store';
import { AUTH_ENDPOINTS, OAUTH_STATE_STORAGE_KEY } from '../constants/auth.constants';
import type {
  ForgotPasswordFormData,
  MFASetupFormData,
  MFASetupResponse,
  OAuthProvider,
  OtpLoginRequestFormData,
  OtpLoginVerifyFormData,
  ResetPasswordFormData,
  SignInFormData,
  SignInResponse,
  SignUpPayload,
  SignUpResponse,
  VerifyEmailFormData,
} from '../types/auth.types';

export const authApi = {
  signIn(data: SignInFormData): Promise<SignInResponse> {
    return api.post<SignInResponse>(
      AUTH_ENDPOINTS.signIn,
      {
        identifier: data.identifier.trim(),
        password: data.password,
        rememberMe: Boolean(data.rememberMe),
      },
      { withAuth: false }
    );
  },

  requestOtpLogin(data: OtpLoginRequestFormData): Promise<{ expiresIn?: number }> {
    return api.post<{ expiresIn?: number }>(
      AUTH_ENDPOINTS.requestOtpLogin,
      { identifier: data.identifier.trim() },
      { withAuth: false }
    );
  },

  verifyOtpLogin(data: OtpLoginVerifyFormData): Promise<SignInResponse> {
    return api.post<SignInResponse>(
      AUTH_ENDPOINTS.verifyOtpLogin,
      {
        identifier: data.identifier.trim(),
        code: data.code.trim(),
      },
      { withAuth: false }
    );
  },

  signUp(payload: SignUpPayload): Promise<SignUpResponse> {
    return api.post<SignUpResponse>(AUTH_ENDPOINTS.signUp, payload, {
      withAuth: false,
    });
  },

  signOut(refreshToken: string | null): Promise<void> {
    if (!refreshToken) return Promise.resolve();
    return api.post<void>(AUTH_ENDPOINTS.signOut, { refreshToken });
  },

  refresh(refreshToken: string): Promise<TokenResponse> {
    return api.post<TokenResponse>(
      AUTH_ENDPOINTS.refresh,
      { refreshToken },
      { withAuth: false }
    );
  },

  getMe(signal?: AbortSignal): Promise<CurrentUser> {
    return api.get<CurrentUser>(AUTH_ENDPOINTS.me, { signal });
  },

  forgotPassword(data: ForgotPasswordFormData): Promise<void> {
    return api.post<void>(
      AUTH_ENDPOINTS.forgotPassword,
      { identifier: data.identifier.trim(), email: data.identifier.trim() },
      { withAuth: false }
    );
  },

  resetPassword(data: ResetPasswordFormData): Promise<void> {
    return api.post<void>(
      AUTH_ENDPOINTS.resetPassword,
      { token: data.token, password: data.password },
      { withAuth: false }
    );
  },

  verifyEmail(data: VerifyEmailFormData): Promise<void> {
    return api.post<void>(
      AUTH_ENDPOINTS.verifyEmail,
      { token: data.token.trim() },
      { withAuth: false }
    );
  },

  resendVerificationEmail(identifier?: string): Promise<void> {
    return api.post<void>(
      AUTH_ENDPOINTS.resendVerificationEmail,
      identifier ? { identifier } : undefined
    );
  },

  setupMfa(): Promise<MFASetupResponse> {
    return api.post<MFASetupResponse>(AUTH_ENDPOINTS.mfaSetup);
  },

  enableMfa(data: MFASetupFormData): Promise<{ backupCodes: string[] }> {
    return api.post<{ backupCodes: string[] }>(AUTH_ENDPOINTS.mfaEnable, {
      code: data.code.trim(),
    });
  },

  verifyMfa(data: MFASetupFormData): Promise<{ backupCodes: string[] }> {
    return api.post<{ backupCodes: string[] }>(AUTH_ENDPOINTS.mfaVerify, {
      code: data.code.trim(),
    });
  },

  createOAuthAuthorizeUrl(provider: OAuthProvider, callbackUrl: string): string {
    const stateBytes = new Uint8Array(16);
    if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
      globalThis.crypto.getRandomValues(stateBytes);
    }
    const state = Array.from(stateBytes, (b) => b.toString(16).padStart(2, '0')).join('');

    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(
          OAUTH_STATE_STORAGE_KEY,
          JSON.stringify({ state, provider, callbackUrl })
        );
      } catch {
        // Ignore storage restriction errors; callback checks gracefully
      }
    }

    const redirectUri =
      typeof window !== 'undefined'
        ? `${window.location.origin}/auth/oauth/callback`
        : '/auth/oauth/callback';

    return buildUrl(apiBaseUrl, AUTH_ENDPOINTS.oauthAuthorize(provider), {
      callbackUrl: redirectUri,
      redirectTo: callbackUrl,
      state,
    });
  },

  exchangeOAuthCode(params: {
    provider?: OAuthProvider | null;
    code: string;
    state?: string | null;
  }): Promise<SignInResponse> {
    return api.post<SignInResponse>(
      AUTH_ENDPOINTS.oauthExchange,
      {
        provider: params.provider ?? undefined,
        code: params.code,
        state: params.state ?? undefined,
      },
      { withAuth: false }
    );
  },
};
