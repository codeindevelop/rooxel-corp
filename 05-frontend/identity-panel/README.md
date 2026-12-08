# ROOXEL Identity Panel

Frontend web application (`05-frontend/identity-panel/`) for authentication, identity management, profile administration, active session control, security preferences, and 15-language localization in the ROOXEL ecosystem.

---

## Tech Stack

- **Core:** React 19, TypeScript (strict), Vite 8
- **Routing & State:** React Router 8 (`routeRegistry` + layout guards), TanStack Query 5, Zustand 5
- **Forms & Validation:** React Hook Form + Zod 4
- **UI & Icons:** Tailwind CSS v4, shadcn/ui (`src/core/ui/`), Solar Icons V2 (`@solar-icons/react/line-duotone/*`)
- **Internationalization & Typography:** i18next (15 locales, RTL/LTR), bundled Estedad Variable (RTL) & SF UI Display (LTR) fonts
- **Testing & Quality:** Vitest 5, Testing Library, ESLint 10, `scripts/validate-solar-icons.js`

---

## Feature & Backend Integration Status

| Area | Status | Details |
|---|---|---|
| **Password Sign In / Sign Out / Refresh** | Integrated | `POST /auth/signin`, `POST /auth/refresh` (single-flight), `POST /auth/signout`, `GET /auth/me` |
| **3-Step Registration + Password Generator** | Integrated (registration + email verify) | `POST /auth/signup`, cryptographically random 16+ char password generator, 6-digit OTP verification step (`/auth/email/verify`, `/auth/email/verify/resend`) |
| **OTP Login & Google/GitHub OAuth** | Frontend wired, backend-dependent | Uses `/auth/otp/request`, `/auth/otp/verify`, `/auth/oauth/:provider`, `/auth/oauth/callback`; operational once Main API SMS/OAuth providers are configured |
| **Password Recovery** | Integrated | 3-step recovery flow (`/auth/password/reset/request`, `/auth/password/reset/confirm`) |
| **Profile Management** | Integrated | View/edit personal info, contact info, social links, avatar upload/delete, timezone & preferred locale persisted to `PATCH /auth/me` |
| **Sessions** | Integrated | Active session list, individual session revoke, revoke all other sessions (`/auth/sessions*`) |
| **Account Management** | Verification integrated; mutations backend-pending | Email/username display & email verification resend live; email change, username change, data export, and account deletion show honest backend-pending notices |
| **Security** | Password & MFA integrated; devices/passkeys/events backend-ready | Password change & MFA setup/verify/disable wired; trusted devices, WebAuthn passkeys, and security audit log render honest unavailable states until Main API endpoints exist |
| **Settings & Notifications** | Client preferences live; server sync partial | Theme, reduced motion, and active language switch dynamically; localization syncs via `PATCH /auth/me`; notification/privacy preference sync marked backend-pending |

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Defaults proxy `/api` to `http://localhost:5001` via Vite dev server (`vite.config.ts`). See [Environment Configuration](docs/environment-configuration.md).
3. **Start development server (port 3000):**
   ```bash
   npm run dev
   ```

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server on `http://0.0.0.0:3000` with API proxy |
| `npm run typecheck` | Run TypeScript project checks (`tsconfig.app.json` + `tsconfig.node.json`) |
| `npm run lint` | Run ESLint across the repository (including Solar Icons rule) |
| `npm run icons:check` | Validate every Solar Icons V2 import, export name, style, and inline `<svg>` rule |
| `npm run test` | Execute Vitest unit & component tests |
| `npm run check` | Run `typecheck`, `lint`, `icons:check`, and `test` sequentially |
| `npm run build` | Compile TypeScript (`tsc -b`) and build production bundle to `dist/` |

---

## Documentation

- [Agent Instructions](AGENTS.md)
- [Application Architecture](docs/architecture.md)
- [Module Architecture](docs/module-architecture.md)
- [API Integration](docs/api-integration.md)
- [Authentication Flows](docs/authentication-flows.md)
- [Solar Icons V2 Guide](docs/solar-icons.md)
- [Testing Guide](docs/testing.md)
- [Environment Configuration](docs/environment-configuration.md)
