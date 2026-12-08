# API Integration

ROOXEL Identity Panel communicates with ROOXEL Main API (`01-platform/main-api/`) through a single centralized HTTP transport layer in `src/lib/api/` paired with TanStack Query v5 (`src/lib/query/`).

---

## 1. Centralized Transport (`src/lib/api/`)

| File | Responsibility |
|---|---|
| `client.ts` | Public `api` / `apiClient` facade exposing `request`, `get`, `post`, `put`, `patch`, `delete` wrapped with `runWithAuthRetry`. |
| `request.ts` | Executes `fetch` against `buildUrl(apiBaseUrl, path, query)`, sets `Accept: application/json`, serializes JSON or `FormData`, attaches `Authorization: Bearer <token>` when `withAuth !== false`, applies 15s default timeout (`AbortSignal.timeout`), handles `204 No Content`, and converts failures to `ApiError`. |
| `interceptors.ts` | Single-flight 401 token refresh (`refreshSession()` -> `POST /auth/refresh`). Concurrent 401s share one promise so rotating refresh tokens are not raced; if refresh fails, calls `bridge.onSessionExpired()`. |
| `auth-bridge.ts` | Decouples transport from Zustand (`useAuthStore`) so interceptors never import React hooks directly. |
| `errors.ts` | Normalizes NestJS `{ statusCode, message, error }` envelopes (single string or string array) plus network, timeout, abort, and parse errors into `ApiError`. |
| `serializers.ts` | Safe URL assembly (`buildUrl`) and JSON / FormData body serialization. |

---

## 2. Error Contract

Every failed request throws an `ApiError` with:
- `status`: HTTP status code (`0` for network/timeout/abort)
- `kind`: `'http' | 'network' | 'timeout' | 'aborted' | 'parse'`
- `messages`: normalized `string[]`
- `firstMessage`: primary message suitable for localized inline/toast feedback
- `retryAfterSeconds`: extracted from `envelope.retryAfter` for `429` throttling responses
- Semantic helpers: `isUnauthorized`, `isForbidden`, `isNotFound`, `isConflict`, `isValidation`, `isRateLimited`, `isServerError`, `isNetworkFailure`

---

## 3. Main API Endpoint Coverage

### Integrated Endpoints
- `POST /auth/signin`, `POST /auth/signup`, `POST /auth/signout`, `POST /auth/refresh`
- `GET /auth/me`, `PATCH /auth/me`, `POST /auth/me/avatar`, `DELETE /auth/me/avatar`
- `POST /auth/email/verify`, `POST /auth/email/verify/resend` (auth verification flow) & `POST /auth/verify-email/resend` (account/profile resend trigger)
- `POST /auth/password/reset/request`, `POST /auth/password/reset/confirm`, `POST /auth/password/change`
- `POST /auth/mfa/setup`, `POST /auth/mfa/enable`, `POST /auth/mfa/verify`, `POST /auth/mfa/disable`
- `GET /auth/sessions`, `POST /auth/sessions/:sessionId/revoke`, `POST /auth/sessions/revoke-all`

### Backend-Dependent / Provider-Gated Endpoints
- `POST /auth/otp/request`, `POST /auth/otp/verify` — Frontend OTP login UI & hooks are wired; delivery requires backend SMS/email OTP provider configuration.
- `GET /auth/oauth/google`, `GET /auth/oauth/github`, `POST /auth/oauth/callback` — Frontend OAuth initiation and callback exchange are wired; requires Main API provider client credentials and redirect configuration.
- `GET /auth/activity`, `GET /security/devices`, `DELETE /security/devices/:id`, `GET/POST /auth/passkeys`, `GET /security/events` — Feature hooks/UI query these endpoints and show localized error/empty recovery states when unavailable on the connected backend.
- Email change, username change, GDPR data export, account deletion, and server-synced notification/privacy settings intentionally display backend-pending notices in UI instead of faking mutations.
