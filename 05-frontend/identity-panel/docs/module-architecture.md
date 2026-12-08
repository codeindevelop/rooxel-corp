# Module Architecture

All domain features in `src/modules/` follow a consistent modular monolith directory structure. No feature module contains a `pages/` folder; route-level screens live in `views/`.

---

## 1. Directory Contract

```text
src/modules/<feature>/
├── actions/      # Side-effect orchestrators (e.g. cache sync, sign-out cleanup)
├── api/          # Thin HTTP modules delegating exclusively to `@/lib/api`
├── components/   # Reusable feature UI & form sections
├── constants/    # Endpoint paths, form policies, static options
├── hooks/        # TanStack Query queries/mutations & RHF orchestration
├── lib/          # Pure mappers/normalizers between API DTOs and forms
├── providers/    # Session/context mount components
├── routes/       # RouteConfig[] & RouteGroup definitions owned by the feature
├── store/        # Feature-local Zustand stores (step state, tab selection)
├── types/        # Zod schemas & TypeScript request/response interfaces
├── utils/        # Pure utilities (e.g. Web Crypto password generator)
├── views/        # Route views (`*View.tsx`) referenced by routes/*.routes.tsx
├── __tests__/    # Vitest unit and component tests
└── index.ts      # Controlled public module exports
```

Views remain concise orchestration layers: they bind React Hook Form or TanStack Query hooks to subcomponents in `components/` and never execute raw `fetch` requests directly.

---

## 2. Inventory of Modules (`src/modules/`)

| Module | View(s) | Key Responsibilities |
|---|---|---|
| `auth` | `SignInView`, `SignUpView`, `VerifyEmailView`, `ForgotPasswordView`, `ResetPasswordView`, `MFASetupView`, `OAuthCallbackView` | Unified email/mobile/username login, OTP login request/verify UI, 3-step registration with cryptographic password generator, email OTP verification, password recovery, MFA setup/verification, OAuth redirect + callback exchange |
| `profile` | `ProfileView` | `GET/PATCH /auth/me`, avatar upload/delete, email verification resend, personal/contact/social tabs, language & timezone preference synced with i18next |
| `dashboard` | `DashboardView` | Welcome summary, active session count, account status cards, quick navigation links, recent activity feed (`GET /auth/activity` with graceful error/empty states) |
| `account` | `AccountView` | Current email & verification resend, username readout, and explicit backend-pending cards for email change, username change, data export, and account deletion |
| `security` | `SecurityView` | Password change (`POST /auth/password/change`), MFA enable/verify/disable, active sessions tab (shared with `sessions`), trusted devices, passkeys, and security audit log |
| `sessions` | `SessionsView` | Active session inspection, single session revocation, revoke-all-other-sessions |
| `settings` | `SettingsView` | Theme & reduced motion (`useUIStore`), language & timezone persistence (`PATCH /auth/me` + `i18n.changeLanguage`), and backend-pending notices for notification/privacy preferences |
| `notifications` | `NotificationsView` | Client-side notification filtering (`all` / `unread`), mark read, remove, and clear controls |

---

## 3. Navigation Registration

Each main-panel module exports a `RouteGroup` registered in `src/routes/index.ts` and read by `MainLayout`:
1. `dashboardRouteGroup` (`overview` rail item)
2. `profileRouteGroup`, `accountRouteGroup` (`identity` rail group)
3. `securityRouteGroup`, `sessionsRouteGroup` (`security` rail group)
4. `settingsRouteGroup`, `notificationsRouteGroup` (`preferences` rail group)

Adding a new module requires adding its feature directory under `src/modules/<name>/`, exporting its routes/group from `index.ts`, and registering it in `src/routes/index.ts` — layout components never hardcode route paths.
