# Environment Configuration

Client environment variables are strictly validated at startup using Zod in `src/config/env.ts` and read by Vite during dev/build in `vite.config.ts`.

---

## 1. Tracked Template (`.env.example`)

```ini
VITE_API_BASE_URL=
VITE_API_PROXY_TARGET=
VITE_APP_ENV=
VITE_APP_NAME=
VITE_QUERY_DEVTOOLS=
```

Copy `.env.example` to `.env` for local development (or set explicit overrides). Blank values automatically use the validated defaults below. Only `.env.example` is committed to git; `.env` and `.env.*` are excluded by `.gitignore`.

---

## 2. Variable Reference

| Variable | Consumer | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | `src/config/env.ts` & `vite.config.ts` | `/api` | Prefix applied by `src/lib/api/request.ts` (`apiBaseUrl`) to every API request. Use `/api` in dev with Vite proxy or an absolute API URL (e.g. `https://api.rooxel.example/api/v1`) in standalone deployments. |
| `VITE_API_PROXY_TARGET` | `vite.config.ts` (dev server only) | `http://localhost:5001` | Target origin for Vite dev server's `server.proxy[apiBaseUrl]`. Never shipped into client code. |
| `VITE_APP_ENV` | `src/config/env.ts` | `development` | Runtime mode (`'development' | 'production'`). |
| `VITE_APP_NAME` | `src/config/env.ts` | `ROOXEL Identity Panel` | Public application display name. |
| `VITE_QUERY_DEVTOOLS` | `src/config/env.ts` & `src/app/providers.tsx` | `false` | Boolean string (`true`/`1` or `false`/`0`) enabling TanStack Query Devtools overlay. |

---

## 3. Rules & Security Constraints

1. **No direct `import.meta.env` scattered in components/modules:** Application modules import `{ env, apiBaseUrl, appName }` from `@config/env` (`@/config/env`).
2. **No hardcoded backend URLs:** `vite.config.ts` reads `VITE_API_BASE_URL` and `VITE_API_PROXY_TARGET` via `loadEnv(mode, rootDir, '')`. Production deployments configure `VITE_API_BASE_URL` without editing source files.
3. **No secrets in `VITE_*` variables:** All `VITE_*` values are compiled into the public browser bundle. OAuth client secrets, signing keys, and SMS/SMTP provider credentials remain exclusively on ROOXEL Main API (`01-platform/main-api/`).
