# ROOXEL Identity Panel — Agent Instructions

> **Canonical Frontend Instructions for `05-frontend/identity-panel/`.**
> Every agent modifying this application must follow these architecture, API, icon, localization, environment, and verification rules without exception.

---

## 1. Overview & Runtime

- **Application:** ROOXEL Identity Panel (`identity-panel`)
- **Framework Stack:** React 19, TypeScript (strict), Vite 8, React Router 8, TanStack Query 5, Zustand 5, React Hook Form + Zod 4, i18next (15 locales + RTL/LTR), Tailwind CSS v4, shadcn/ui (`src/core/ui/`), Solar Icons V2 (`@solar-icons/react/line-duotone/*`).
- **Entry Point:** `src/main.tsx` mounts `<App />` and initializes `src/core/assets/css/index.css` + `src/i18n/index.ts`.
- **Application Shell:** `src/app/App.tsx` composes `<Providers>` (`src/app/providers.tsx`: QueryClientProvider, ThemeProvider, FontProvider, SolarProvider, TooltipProvider, AuthSessionSync, Sonner `<Toaster />`) and `<AppRouter />` (`src/routes/AppRouter.tsx`).
- **Backend Dependency:** ROOXEL Main API (`01-platform/main-api/`). The frontend never embeds mock backends, fake auth tokens, or hardcoded backend hosts.

---

## 2. Canonical Directory Structure

```text
src/
├── app/                   # Root shell (App.tsx, providers.tsx)
├── config/                # Typed client environment (env.ts)
├── core/                  # Shared infrastructure
│   ├── assets/            # CSS entry (css/index.css), bundled fonts (estedad, sf-ui)
│   ├── fonts/             # Font definitions & FontProvider
│   ├── hooks/             # Reusable hooks (use-local-storage, use-media-query)
│   ├── icons/             # Solar Icons V2 exports, SolarIconMap, SolarProvider, brand marks
│   ├── pages/             # Shared HTTP error pages (400..503) & ComingSoon
│   ├── ui/                # Canonical shadcn/ui primitives (never src/components/ui)
│   └── utils/             # Shared utilities (cn.ts)
├── i18n/                  # i18next bootstrap + 15 locale JSON bundles
├── layouts/               # AuthLayout, MainLayout (two-layer sidebar), PublicLayout
├── lib/
│   ├── api/               # Centralized HTTP transport, single-flight refresh, ApiError
│   └── query/             # Single QueryClient factory and centralized queryKeys
├── modules/               # Self-contained feature modules (see Section 3)
├── routes/                # Centralized router, routeRegistry, ProtectedRoute / PublicOnlyRoute
├── store/                 # Global client Zustand stores (auth, ui, notifications)
├── styles/                # Tailwind v4 design tokens & light/dark theme variables
├── test/                  # Global Vitest + jsdom test setup (setup.ts)
└── __tests__/             # Cross-cutting alias/architecture verification tests
```

---

## 3. Canonical Feature Module Contract (MANDATORY)

Every feature module lives under `src/modules/<feature>/` using these role-specific directories (only include directories needed by the feature, never invent `pages/` inside modules):

```text
src/modules/<feature>/
├── actions/      # Cross-cutting orchestration helpers (cache sync, logout cleanup)
├── api/          # Pure HTTP endpoint wrappers consuming `api` from `@/lib/api`
├── components/   # Feature-scoped presentational & form components
├── constants/    # Endpoint paths, policies, static configuration arrays
├── hooks/        # TanStack Query queries/mutations & feature interaction hooks
├── lib/          # Pure domain helpers (normalizers, mappers, classifiers)
├── providers/    # Feature-scoped lifecycle components (e.g. AuthSessionSync)
├── routes/       # Feature-owned RouteConfig[] and RouteGroup metadata
├── store/        # Feature-scoped Zustand client UI/flow state
├── types/        # Zod schemas & TypeScript contracts close to the feature
├── utils/        # Pure algorithmic utilities (e.g. secure password generator)
├── views/        # Route-level view components (`*View.tsx`) — ONLY page layer in modules
├── __tests__/    # Vitest unit & component tests for this feature
└── index.ts      # Public module barrel (exports routes, views/hooks/api needed externally)
```

### Strict Module Rules
- **`views/` is the sole page-level directory inside feature modules.** Never re-introduce `src/modules/<feature>/pages/`.
- **Views stay thin:** Route views compose feature hooks, forms, and subcomponents from `components/`. Never call `fetch` or `api` directly inside a `.tsx` view or component.
- **No cross-feature spaghetti:** Import from `@/modules/<other>` public barrel or shared `@/lib/*` / `@/core/*`.
- **React Refresh rule:** `.tsx` files must export React components only. Place contexts, variant helpers (`cva`), hooks, and constants in `.ts` files.

### Current Modules
| Module | Directory | Integration Status |
|---|---|---|
| `auth` | `src/modules/auth/` | Sign in, sign up (3-step + password generator), email verification, forgot/reset password, MFA verify/setup, logout integrated with Main API; OTP login and OAuth callback wired to backend contract (`/auth/otp/*`, `/auth/oauth/*`) — operational when backend providers are enabled. |
| `profile` | `src/modules/profile/` | Integrated with `GET /auth/me`, `PATCH /auth/me`, `POST/DELETE /auth/me/avatar`, `POST /auth/verify-email/resend`. Persists personal info, contact info, social links, timezone, and preferred `locale` to Main API and syncs `i18n` + `useAuthStore`. |
| `dashboard` | `src/modules/dashboard/` | Overview KPIs, session summary, quick actions; recent activity queries `GET /auth/activity` cleanly with honest error/empty fallback when backend endpoint is absent. |
| `account` | `src/modules/account/` | Displays email/username and verification resend (`POST /auth/verify-email/resend`); email change, username change, data export, and account deletion show explicit backend-pending notices rather than mocking success. |
| `security` | `src/modules/security/` | Password change (`POST /auth/password/change`) and MFA setup/verify/disable (`/auth/mfa/*`) wired; devices (`/security/devices`), passkeys (`/auth/passkeys`), and security events (`/security/events`) query Main API and render honest unavailable/empty states when backend endpoints are not provisioned. |
| `sessions` | `src/modules/sessions/` | Active sessions list (`GET /auth/sessions`), revoke session, revoke all other sessions (`/auth/sessions/*`) wired to Main API. |
| `settings` | `src/modules/settings/` | Appearance (theme + reduced motion) persisted locally via `useUIStore`; localization persists language/timezone to `PATCH /auth/me` when authenticated and locally via i18next; notifications/privacy preferences show honest backend-pending notices. |
| `notifications` | `src/modules/notifications/` | Client notification center backed by `useNotificationStore`; no fabricated backend feed. |

---

## 4. API Transport, TanStack Query & Zustand

- **Single API Transport:** `src/lib/api/` (`client.ts`, `request.ts`, `interceptors.ts`, `errors.ts`, `serializers.ts`, `auth-bridge.ts`).
  - Uses `apiBaseUrl` from `@/config/env` (never hardcode API URLs in `src/`).
  - Automatically attaches `Authorization: Bearer <accessToken>` via `auth-bridge.ts`.
  - Uses single-flight `refreshSession()` on `401` (`POST /auth/refresh`) and replays once; triggers `onSessionExpired()` on refresh failure without infinite retry loops.
  - Normalizes NestJS error envelopes `{ statusCode, message, error }` into `ApiError`.
- **Server State (TanStack Query):** One `QueryClient` created in `src/app/providers.tsx` via `createQueryClient()` (`src/lib/query/query-client.ts`). All query keys live in `src/lib/query/query-keys.ts`.
- **Client State (Zustand):**
  - `src/store/auth.ts`: tokens, current user projection, `isAuthenticated`, `isResolvingSession`. Tokens and session expiry are never logged to console.
  - `src/store/ui.ts`: theme (`light | dark | system`), `reducedMotion`, sidebar navigation collapse state.
  - `src/store/notifications.ts`: local in-app notifications.
  - Feature stores (`auth-flow.store.ts`, `profile.store.ts`): multi-step wizard drafts and tab UI state.
- **Honesty Mandate:** Never simulate backend success, invent endpoints, or cast unverified payloads into fabricated success states. Clearly label backend-pending capabilities in UI and docs.

---

## 5. Solar Icons V2 (Exclusive Icon System)

- **Only** `@solar-icons/react` (Line Duotone style) may be used for application iconography.
- **Mandatory import convention:**
  ```ts
  import { HomeIcon } from '@solar-icons/react/line-duotone/home';
  ```
- **Forbidden:**
  - Barrel imports from `@solar-icons/react`.
  - Style suffixes like `HomeLineDuotone`.
  - Competing icon libraries (`lucide-react`, `@radix-ui/react-icons`, Heroicons, Tabler, Phosphor, React Icons, etc.).
  - Homemade `<svg>` icons outside `src/core/icons/brand.tsx` (reserved strictly for third-party OAuth/social brand marks and the `RooxelLogo` mark).
- **Mandatory verification:** `npm run icons:check` (runs `node scripts/validate-solar-icons.js`) must exit `0`. Note `node_modules/@solar-icons/react` is inspected directly against `.d.mts` declarations by this validator.

---

## 6. Internationalization, RTL/LTR, Typography & Themes

- **15 Supported Locales (`src/i18n/index.ts`):**
  `en`, `fa` (RTL), `de`, `fr`, `es`, `ar` (RTL), `ru`, `zh`, `ja`, `ko`, `hi`, `tr`, `az`, `ku` (RTL), `pt`.
- Every locale file must maintain **100% key parity** with `src/i18n/locales/en.json` and real translated copy.
- Direction comes strictly from `getLocaleDirection(locale)` metadata in `src/i18n/index.ts` (never OS or regex text heuristics).
- `FontProvider` (`src/core/fonts/FontProvider.tsx`) updates `document.documentElement.lang`, `document.documentElement.dir`, `--font-sans`, `--font-heading`, and `--font-mono` dynamically without page reload:
  - **RTL (`fa`, `ar`, `ku`):** `Estedad Variable` from `src/core/assets/fonts/estedad/Estedad[KSHD,wght].woff2`.
  - **LTR (remaining 12 locales):** `SF UI Display` weights `100..900` from `src/core/assets/fonts/sf-ui/`.
- **Themes:** CSS custom properties in `src/styles/globals.css` consumed by Tailwind v4 and shadcn/ui tokens; light/dark mode and reduced-motion controlled via `ThemeProvider` (`next-themes`) + `useUIStore`.

---

## 7. Environment & Path Aliases

- All client environment access goes through `src/config/env.ts` (`env`, `apiBaseUrl`, `appName`). Never read `import.meta.env` directly outside `vite.config.ts` / `src/config/env.ts` / `src/i18n/index.ts`.
- Never place secrets in `VITE_*` variables. Only `.env.example` is tracked in git; `.env` and `.env.*` are gitignored.
- Path aliases (`@`, `@app`, `@core`, `@layouts`, `@modules`, `@store`, `@config`, `@lib`, `@i18n`, `@routes`, `@styles`, `@shared`) are defined once in `vite.config.ts` and mirrored in `tsconfig.json` + `tsconfig.app.json` (verified by `src/__tests__/aliases.test.ts`).

---

## 8. Verification Commands (Zero-Error Gate)

Run and confirm exit code `0` on the final source state before completing any task:

```bash
npm run typecheck    # tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
npm run lint         # eslint .
npm run icons:check  # node scripts/validate-solar-icons.js
npm run test         # vitest run
npm run build        # tsc -b && vite build
```

Shortcut (runs typecheck + lint + icons:check + test):
```bash
npm run check
```

Never disable TypeScript checks, relax ESLint rules, add broad `any` types, delete failing tests, or claim unexecuted checks passed.