# Authentication Flows

All authentication screens live in `src/modules/auth/views/` inside `AuthLayout`, using Zod validation, Solar Icons V2, and `useAuthStore` + `AuthSessionSync` session hydration.

---

## 1. Unified Sign In (`SignInView.tsx`)

Supports two modes sharing one localized card:
1. **Password Mode:** Accepts email, phone/mobile, or username (`detectIdentifierKind` classifies `email` / `mobile` / `username`), password visibility toggle, "Remember me" option, and link to `/forgot-password`. Submits `POST /auth/signin`, stores tokens/user in `useAuthStore`, and redirects safely to `redirect` query param (default `/dashboard`).
2. **One-Time Code (OTP Login) Mode:** Requests a 6-digit login code (`POST /auth/otp/request`), renders a 6-slot `InputOTP` verification step with countdown resend timer, and submits `POST /auth/otp/verify` to establish an authenticated session. Requires Main API OTP delivery support.

---

## 2. Three-Step Registration (`SignUpView.tsx`)

1. **Step 1 — Identity & Contact Details:** First name, last name, unified identifier (`email`, `mobile`, or `username`), conditional contact email when signing up with username/phone, optional custom username, and terms acceptance.
2. **Step 2 — Password Setup & Cryptographic Generator:** Includes password + confirmation inputs, real-time 5-rule policy strength meter (minimum 8 chars, lowercase, uppercase, digit, symbol), and **Generate Random Password** (`generateSecurePassword()` using `crypto.getRandomValues` producing 16-character passwords that satisfy every policy rule) with one-click copy. Submits `POST /auth/signup`.
3. **Step 3 — OTP Verification (`VerifyEmailView.tsx` / inline step):** 6-digit verification entry with expiration tracking, resend cooldown countdown, invalid-code inline error feedback, and rate-limit (`retryAfterSeconds`) handling via `POST /auth/email/verify` and `POST /auth/email/verify/resend`.

---

## 3. Password Recovery (`ForgotPasswordView.tsx` & `ResetPasswordView.tsx`)

1. User enters email, mobile, or username on `/forgot-password` -> `POST /auth/password/reset/request`.
2. Recovery confirmation / `/reset-password` handles token/OTP validation, new password + confirmation with strength check, and submits `POST /auth/password/reset/confirm` with generic security responses to prevent account enumeration.

---

## 4. Google & GitHub OAuth (`OAuthButtons.tsx` & `OAuthCallbackView.tsx`)

- `authApi.createOAuthAuthorizeUrl(provider, callbackUrl)` generates a cryptographically random `state`, records `{ state, provider, callbackUrl }` in `sessionStorage`, and redirects to `buildUrl(apiBaseUrl, '/auth/oauth/<provider>', ...)`. No client secrets live in frontend code.
- `OAuthCallbackView` (`/auth/oauth/callback`) validates returned `code` / `state` / `error` query parameters, exchanges the authorization code via `POST /auth/oauth/callback` (`withAuth: false`), stores the returned session, and navigates to the destination without asking for a password or OTP. Operational status depends on backend Google/GitHub OAuth provider configuration.

---

## 5. MFA & Session Lifecycle

- **MFA Setup (`MFASetupView.tsx` & `MfaManagementCard.tsx`):** Supports TOTP QR/secret setup (`POST /auth/mfa/setup`), verification (`POST /auth/mfa/enable` / `/auth/mfa/verify`), backup code display, and MFA disable confirmation modal (`POST /auth/mfa/disable`).
- **Session Initialization (`AuthSessionSync.tsx`):** On mount, if a refresh/access token exists, resolves `GET /auth/me` before clearing `isResolvingSession`, preventing unauthenticated/authenticated UI flicker.
- **Logout (`useLogout`):** Calls `POST /auth/signout` (revoking refresh token), clears `useAuthStore` + `queryClient.clear()`, clears local auth flow drafts, and navigates to `/signin`.
