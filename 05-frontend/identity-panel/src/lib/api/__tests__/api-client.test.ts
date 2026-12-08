import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  apiClient,
  buildUrl,
  configureAuthBridge,
  resetAuthInterceptors,
  resetFetchImplementation,
  serializeQuery,
  setFetchImplementation,
} from '@/lib/api';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });
}

describe('shared API transport', () => {
  beforeEach(() => {
    resetAuthInterceptors();
  });

  afterEach(() => {
    resetFetchImplementation();
    resetAuthInterceptors();
  });

  it('builds versioned URLs with serialized query parameters', () => {
    expect(buildUrl('/api/', '/auth/me')).toBe('/api/v1/auth/me');
    expect(buildUrl('https://api.rooxel.dev', 'auth/sessions', { page: 2, active: true })).toBe(
      'https://api.rooxel.dev/v1/auth/sessions?page=2&active=true'
    );
    expect(serializeQuery({ empty: undefined, nullable: null, tags: ['a', 'b'] })).toBe(
      '?tags=a&tags=b'
    );
  });

  it('normalizes NestJS string and array error envelopes into ApiError', async () => {
    setFetchImplementation(async () =>
      jsonResponse(
        {
          statusCode: 400,
          message: ['email must be an email', 'password is too weak'],
          error: 'Bad Request',
        },
        400,
        { 'x-request-id': 'req-400' }
      )
    );

    let captured: unknown;
    try {
      await apiClient.post('/auth/signup', { email: 'bad' });
    } catch (error) {
      captured = error;
    }

    expect(captured).toBeInstanceOf(ApiError);
    const err = captured as ApiError;
    expect(err.status).toBe(400);
    expect(err.isValidation).toBe(true);
    expect(err.firstMessage).toBe('email must be an email');
    expect(err.messages).toEqual(['email must be an email', 'password is too weak']);
    expect(err.requestId).toBe('req-400');
  });

  it('sends FormData without forcing application/json Content-Type', async () => {
    let observedHeaders: Record<string, string> | undefined;
    let observedBody: BodyInit | null | undefined;

    configureAuthBridge({
      getAccessToken: () => 'access-token-1',
      getRefreshToken: () => 'refresh-token-1',
      onTokensRefreshed: vi.fn(),
      onSessionExpired: vi.fn(),
    });

    setFetchImplementation(async (_url, init) => {
      observedHeaders = init?.headers as Record<string, string>;
      observedBody = init?.body;
      return jsonResponse({ avatarUrl: 'https://cdn.example.com/a.png' }, 200);
    });

    const formData = new FormData();
    formData.append('avatar', new Blob(['img'], { type: 'image/png' }), 'avatar.png');

    const res = await apiClient.post<{ avatarUrl: string }>('/identity/avatar', formData);
    expect(res.avatarUrl).toBe('https://cdn.example.com/a.png');
    expect(observedBody).toBeInstanceOf(FormData);
    expect(observedHeaders?.['Content-Type']).toBeUndefined();
    expect(observedHeaders?.Authorization).toBe('Bearer access-token-1');
  });

  it('deduplicates concurrent 401 refreshes (single-flight) and replays requests', async () => {
    let accessToken = 'expired-access';
    let refreshToken = 'valid-refresh';
    const onTokensRefreshed = vi.fn((next: { accessToken: string; refreshToken: string }) => {
      accessToken = next.accessToken;
      refreshToken = next.refreshToken;
    });
    const onSessionExpired = vi.fn();

    configureAuthBridge({
      getAccessToken: () => accessToken,
      getRefreshToken: () => refreshToken,
      onTokensRefreshed,
      onSessionExpired,
    });

    const calls: string[] = [];
    setFetchImplementation(async (url, init) => {
      calls.push(url);
      if (url.endsWith('/auth/refresh')) {
        return jsonResponse({
          accessToken: 'fresh-access',
          refreshToken: 'fresh-refresh',
        });
      }

      const authHeader = (init?.headers as Record<string, string> | undefined)?.Authorization;
      if (authHeader !== 'Bearer fresh-access') {
        return jsonResponse({ statusCode: 401, message: 'Unauthorized' }, 401);
      }
      return jsonResponse({ ok: true, endpoint: url });
    });

    const [a, b] = await Promise.all([
      apiClient.get<{ ok: boolean; endpoint: string }>('/auth/me'),
      apiClient.get<{ ok: boolean; endpoint: string }>('/auth/sessions'),
    ]);

    expect(a.ok).toBe(true);
    expect(b.ok).toBe(true);
    expect(onTokensRefreshed).toHaveBeenCalledTimes(1);
    expect(onSessionExpired).not.toHaveBeenCalled();
    expect(calls.filter((u) => u.endsWith('/auth/refresh'))).toHaveLength(1);
  });

  it('calls onSessionExpired when refresh fails on 401', async () => {
    const onSessionExpired = vi.fn();
    configureAuthBridge({
      getAccessToken: () => 'expired-access',
      getRefreshToken: () => 'revoked-refresh',
      onTokensRefreshed: vi.fn(),
      onSessionExpired,
    });

    setFetchImplementation(async () =>
      jsonResponse({ statusCode: 401, message: 'Token revoked' }, 401)
    );

    await expect(apiClient.get('/auth/me')).rejects.toBeInstanceOf(ApiError);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });
});
