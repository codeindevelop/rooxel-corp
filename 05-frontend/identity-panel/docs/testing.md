# Testing Guide

ROOXEL Identity Panel uses **Vitest 5**, **jsdom**, and **@testing-library/react** (`vite.config.ts`, `src/test/setup.ts`).

---

## 1. Running Tests & Quality Checks

```bash
npm run test         # Single-run Vitest suite across all src/**/__tests__/**/*.test.{ts,tsx}
npm run test:watch   # Watch mode during active development
npm run typecheck    # Strict TypeScript check for app and node tsconfigs
npm run lint         # ESLint across repository (including Solar Icons V2 rule)
npm run icons:check  # Package-backed Solar Icons V2 & inline SVG validator
npm run check        # Runs typecheck + lint + icons:check + test
npm run build        # Full tsc -b + vite production bundle build
```

---

## 2. Global Test Environment (`src/test/setup.ts`)

- Mounts `@testing-library/jest-dom/vitest` matchers and runs `cleanup()` after each test.
- Polyfills jsdom globals required by `ThemeProvider`, `FontProvider`, and Radix UI primitives:
  - `window.matchMedia`
  - `ResizeObserver`
  - `Element.prototype.scrollIntoView`
  - `Element.prototype.hasPointerCapture`, `setPointerCapture`, `releasePointerCapture`

---

## 3. Existing Test Suites

| File | Coverage |
|---|---|
| `src/__tests__/aliases.test.ts` | Verifies path aliases in `vite.config.ts`, `tsconfig.json`, and `tsconfig.app.json` stay aligned |
| `src/lib/api/__tests__/api-client.test.ts` | Tests `api` client Bearer attachment, single-flight 401 refresh + replay, refresh failure logout trigger, and NestJS `ApiError` normalization |
| `src/modules/auth/__tests__/password-generator.test.ts` | Tests `generateSecurePassword`, `evaluatePasswordStrength`, `detectIdentifierKind`, and `buildSignUpPayload` |
| `src/modules/auth/__tests__/auth-flows.test.tsx` | Tests password login + visibility toggle, 3-step registration with cryptographic password generation, OTP login, password recovery, OAuth callback, and logout session clearing |
| `src/modules/profile/__tests__/ProfileView.test.tsx` | Tests loading skeleton, API error alert + retry, `displayName` validation, profile save (`PATCH /auth/me`) + query cache invalidation, and dynamic language switching |
| `src/routes/__tests__/routing-and-sidebar.test.tsx` | Tests session-resolution spinner guard, `ProtectedRoute` / `PublicOnlyRoute` redirects, HTTP error pages (`400`–`503`), and two-layer primary/secondary sidebar navigation |
| `src/i18n/__tests__/locales-and-theme.test.tsx` | Verifies all 15 locales match `en.json` key-for-key with real non-English translations, dynamic `lang`/`dir`/font updates across RTL (`fa`, `ar`, `ku`) & LTR (`de`, etc.), and dark theme + reduced-motion toggles |

---

## 4. Testing Boundaries

Network boundaries are mocked with `setFetchImplementation` or `vi.spyOn(moduleApi, ...)` solely for deterministic frontend unit/component tests. Passing Vitest suites verify frontend behavior and API contract serialization, not live Main API server availability.
