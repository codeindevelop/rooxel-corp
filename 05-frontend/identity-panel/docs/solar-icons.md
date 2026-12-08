# Solar Icons V2 Integration Guide

This document defines the mandatory Solar Icons V2 conventions, automated validation, and central mapping used across the ROOXEL Identity Panel.

---

## 1. Policy Overview

- **Exclusive icon library:** `@solar-icons/react` (v2.8.0), **Line Duotone** style (`@solar-icons/react/line-duotone/<icon-name>`).
- **Zero legacy icon libraries:** `lucide-react`, `@radix-ui/react-icons`, Heroicons, Tabler, Phosphor, React Icons, and similar packages are prohibited in `src/`.
- **Zero homemade SVG icons:** Inline `<svg>` elements are banned in application source except `src/core/icons/brand.tsx`, which holds third-party OAuth/social brand marks (`GoogleIcon`, `GithubIcon`, `TwitterIcon`, `LinkedinIcon`, `ChromeIcon`) and the `RooxelLogo` brand mark.

---

## 2. Mandatory Import Convention

```typescript
// ✅ CORRECT — path-based Line Duotone import + <Name>Icon export
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { SettingsIcon } from '@solar-icons/react/line-duotone/settings';
import { UserIcon } from '@solar-icons/react/line-duotone/user';

// ❌ INCORRECT — barrel import from '@solar-icons/react'
import { HomeIcon } from '@solar-icons/react';

// ❌ INCORRECT — style suffix on export name (style lives in the path)
import { HomeLineDuotone } from '@solar-icons/react/line-duotone/home';

// ❌ INCORRECT — missing Icon suffix
import { Home } from '@solar-icons/react/line-duotone/home';
```

All shared icons are curated and re-exported from `src/core/icons/index.ts`, which is also wrapped by `<SolarProvider>` (`src/core/icons/SolarProvider.tsx`) inside `src/app/providers.tsx` to provide consistent sizing, stroke weight (`1.5`), and RTL mirror helpers (`SolarRtlFlip` CSS utility in `src/styles/globals.css`).

---

## 3. Central Icon Registry (`src/core/icons/index.ts`)

Use direct exports from `@/core/icons` in components, routes, and layouts:

```tsx
import { HomeIcon, SettingsIcon } from '@/core/icons';

export function SettingsButton() {
  return (
    <button type="button" className="inline-flex items-center gap-2">
      <SettingsIcon className="h-4 w-4" aria-hidden />
      <span>Settings</span>
    </button>
  );
}
```

For dynamic lookups (such as config-driven menus), `SolarIconMap` and `SolarIconName` map semantic keys to verified components:

```tsx
import { SolarIconMap, type SolarIconName } from '@/core/icons';

function DynamicIcon({ name }: { name: SolarIconName }) {
  const Icon = SolarIconMap[name];
  return <Icon className="h-4 w-4" aria-hidden />;
}
```

### Selected Semantic Mappings in `SolarIconMap`

| Key | Solar Path | Exported Component |
|---|---|---|
| `home`, `dashboard` | `@solar-icons/react/line-duotone/home` | `HomeIcon` |
| `user` | `@solar-icons/react/line-duotone/user` | `UserIcon` |
| `users` | `@solar-icons/react/line-duotone/user-rounded` | `UserRoundedIcon` |
| `settings`, `cog` | `@solar-icons/react/line-duotone/settings` | `SettingsIcon` |
| `shield` | `@solar-icons/react/line-duotone/shield` | `ShieldIcon` |
| `logout` | `@solar-icons/react/line-duotone/logout` | `LogoutIcon` |
| `menu`, `panelLeft` | `@solar-icons/react/line-duotone/hamburger-menu` | `HamburgerMenuIcon` |
| `close` | `@solar-icons/react/line-duotone/close` | `CloseIcon` |
| `search` | `@solar-icons/react/line-duotone/magnifier` | `SearchIcon` (`MagnifierIcon` alias) |
| `mail` | `@solar-icons/react/line-duotone/letter` | `MailIcon` (`LetterIcon` alias) |
| `mapPin` | `@solar-icons/react/line-duotone/map-point` | `MapPinIcon` (`MapPointIcon` alias) |
| `save` | `@solar-icons/react/line-duotone/diskette` | `SaveIcon` (`DisketteIcon` alias) |
| `refresh` | `@solar-icons/react/line-duotone/refresh` | `RefreshIcon` |
| `check`, `checkCircle` | `.../check`, `.../check-circle` | `CheckIcon`, `CheckCircleIcon` |
| `danger`, `alertTriangle` | `.../danger`, `.../danger-triangle` | `DangerIcon`, `DangerTriangleIcon` |
| `link`, `externalLink` | `.../link`, `.../link-circle` | `LinkIcon`, `LinkCircleIcon` |

---

## 4. Automated Validation Tooling

1. **Package-backed CLI validator (`npm run icons:check` / `scripts/validate-solar-icons.js`):**
   - Scans every `.ts` and `.tsx` file in `src/`.
   - Verifies zero forbidden icon libraries (`lucide-react`, `@radix-ui/react-icons`, Heroicons, Tabler, Phosphor, etc.).
   - Rejects `@solar-icons/react` barrel imports and non-`line-duotone` style paths.
   - Resolves each import path against `node_modules/@solar-icons/react/dist/icons/line-duotone/<name>.d.mts` and confirms the named export exists in the installed package.
   - Rejects inline `<svg>` outside `src/core/icons/brand.tsx`.
2. **ESLint enforcement (`eslint-solar-icons.js` in `eslint.config.js`):**
   - Reports lint errors immediately on `@solar-icons/react` barrel imports or forbidden icon imports.

Available icons can be inspected on disk at `node_modules/@solar-icons/react/dist/icons/line-duotone/`.