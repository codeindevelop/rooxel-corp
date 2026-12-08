# Application Architecture

ROOXEL Identity Panel is a modular React + TypeScript single-page application built with Vite and organized around strict domain ownership, centralized HTTP transport, and declarative routing.

---

## 1. Entry & Provider Composition

1. `index.html` loads `/src/main.tsx`.
2. `src/main.tsx` imports `src/core/assets/css/index.css` (which imports Tailwind CSS v4 tokens from `src/styles/globals.css`), bootstraps `src/i18n/index.ts`, and renders `<App />` inside `React.StrictMode`.
3. `src/app/App.tsx` wraps `<AppRouter />` inside `<Providers>` (`src/app/providers.tsx`), which initializes in order:
   - `QueryClientProvider` (single `QueryClient` instance from `createQueryClient()`)
   - `ThemeProvider` (`next-themes` class-based `light`/`dark`/`system` + reduced-motion sync via `useUIStore`)
   - `FontProvider` (`documentElement.lang`, `documentElement.dir`, and directional `--font-sans` / `--font-heading` CSS variables)
   - `SolarProvider` (default SVG stroke/size config for Solar Icons V2)
   - `TooltipProvider` (Radix tooltip timing)
   - `AuthSessionSync` (hydrates `/auth/me` when tokens are present and validates session status)
   - `<Toaster />` (`sonner`) and optional `<ReactQueryDevtools />` (controlled by `env.VITE_QUERY_DEVTOOLS`)

---

## 2. State Management Split

| Concern | Owner | Files |
|---|---|---|
| **Server State** (profile, sessions, activity, devices, passkeys, security events) | TanStack Query v5 | `src/lib/query/query-client.ts`, `src/lib/query/query-keys.ts`, feature `hooks/` |
| **Global Auth Session** (tokens, current user snapshot, `isAuthenticated`, `isResolvingSession`) | Zustand (`useAuthStore`) | `src/store/auth.ts`, `src/lib/api/auth-bridge.ts` |
| **Global UI Preferences** (theme, reduced motion, sidebar drawer/collapse state) | Zustand (`useUIStore`) | `src/store/ui.ts` |
| **In-App Notifications** (local alert center & unread badge) | Zustand (`useNotificationStore`) | `src/store/notifications.ts` |
| **Local Feature Flow State** (registration step draft, active profile tab) | Feature Zustand stores | `src/modules/auth/store/auth-flow.store.ts`, `src/modules/profile/store/profile.store.ts` |

Query defaults (`src/lib/query/query-client.ts`):
- `staleTime`: 60 seconds
- `gcTime`: 5 minutes
- `refetchOnWindowFocus`: `false`
- `refetchOnReconnect`: `true`
- Retries: skipped for aborted requests, `429` rate limits, and non-rate-limit `4xx` responses; up to 2 retries for transient `5xx`/network failures.

---

## 3. Centralized Routing & Layouts

- Feature modules export `RouteConfig[]` and optional `RouteGroup` metadata from `<module>/routes/*.routes.tsx`.
- `src/routes/index.ts` registers all feature modules and fallback error routes (`src/routes/core.routes.tsx`) into the singleton `routeRegistry` (`src/routes/registry.ts`).
- `src/routes/AppRouter.tsx` groups registered routes by layout:
  - **`AuthLayout` (`src/layouts/auth/AuthLayout.tsx`):** guest authentication card layout with theme toggle, 15-locale language switcher, and ROOXEL brand mark.
  - **`MainLayout` (`src/layouts/main/MainLayout.tsx`):** protected dashboard shell featuring a two-layer sidebar (icon-based primary navigation rail with tooltips + contextual secondary sidebar with grouped child links), top bar search/notifications/locale/theme controls, and responsive mobile navigation drawer.
  - **`PublicLayout` (`src/layouts/public/PublicLayout.tsx`):** shared shell for public/fallback views.
- Route guards (`src/routes/guards.tsx`):
  - `ProtectedRoute`: displays a full-viewport spinner while `isResolvingSession` is true (preventing authenticated chrome from flashing), redirects unauthenticated users to `/signin?redirect=...`, and renders children when authenticated.
  - `PublicOnlyRoute`: keeps unauthenticated users on guest flows and redirects authenticated users to `/dashboard`.
- HTTP error pages (`src/core/pages/ErrorPage.tsx` and exported wrappers): localized recovery views for `400`, `401`, `403`, `404`, `408`, `429`, `500`, `502`, and `503`.

---

## 4. Typography, RTL/LTR & Design System

- **Bundled Fonts (`src/core/assets/fonts/`):**
  - `Estedad[KSHD,wght].woff2` (`Estedad Variable`) for RTL locales (`fa`, `ar`, `ku`).
  - `SF UI Display` `.woff` + `.otf` across weights `100`–`900` (`thin` to `black`) for LTR locales.
- `FontProvider` updates `document.documentElement.lang` and `document.documentElement.dir` dynamically on `i18n.languageChanged` without reloading the browser.
- `src/styles/globals.css` defines Tailwind v4 `@theme` and `:root` / `.dark` CSS tokens consumed by all `src/core/ui/` shadcn primitives (`Button`, `Card`, `Input`, `Dialog`, `AlertDialog`, `Tabs`, `Select`, `Tooltip`, etc.).
