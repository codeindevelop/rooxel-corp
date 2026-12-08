# React — Solar Icons

## Installation

```bash
npm install @solar-icons/react
# or
pnpm add @solar-icons/react
# or
yarn add @solar-icons/react
```

## Import Patterns

### V2 Path-based Imports (Recommended)

For tree-shakable imports with explicit style in path:

```tsx
// Line Duotone style (used in ROOXEL Identity Panel)
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { UserIcon } from '@solar-icons/react/line-duotone/user';
import { SettingsIcon } from '@solar-icons/react/line-duotone/settings';

// Bold style
import { HomeBoldIcon } from '@solar-icons/react/bold/home';

// Linear style
import { HomeLinearIcon } from '@solar-icons/react/linear/home';

// Outline style
import { HomeOutlineIcon } from '@solar-icons/react/outline/home';

// Broken style
import { HomeBrokenIcon } from '@solar-icons/react/broken/home';

// Duotone style
import { HomeDuotoneIcon } from '@solar-icons/react/duotone/home';
```

### V2 Barrel Imports (Alternative)

Top-level barrel imports with style in component name:

```tsx
import { HomeIcon, HomeBoldIcon, SettingsIcon } from '@solar-icons/react';
```

## Provider Setup

For theming with CSS variables:

```tsx
import { SolarProvider } from '@solar-icons/react';
import { HomeIcon } from '@solar-icons/react/line-duotone/home';

function App() {
  return (
    <SolarProvider
      color="currentColor"
      size={24}
      strokeWidth={1.5}
      secondaryColor="#888"
      secondaryOpacity={0.5}
    >
      <HomeIcon />
    </SolarProvider>
  );
}
```

## ROOXEL Identity Panel Convention

The Identity Panel uses **Line Duotone style** with **Icon suffix** for exports:

```tsx
// ✅ CORRECT - Path-based imports with Icon suffix for line-duotone
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { UserIcon } from '@solar-icons/react/line-duotone/user';
import { SettingsIcon } from '@solar-icons/react/line-duotone/settings';
import { CheckCircleIcon } from '@solar-icons/react/line-duotone/check-circle';

// ❌ INCORRECT - LineDuotone suffix on export (style is in path)
import { HomeLineDuotoneIcon } from '@solar-icons/react/line-duotone/home';

// ❌ INCORRECT - Barrel import
import { Home } from '@solar-icons/react';
```

### Central Icon Map

Use the centralized icon mapping from `@/core/icons`:

```tsx
import { SolarIconMap } from '@/core/icons';

// Use semantic names
const HomeIcon = SolarIconMap['home'];
const SettingsIcon = SolarIconMap['settings'];
```

See `src/core/icons/index.ts` for the complete mapping.

## Dynamic Icons

For runtime style switching:

```tsx
import { DynamicIcon } from '@solar-icons/react/dynamic';

// Dynamic switching at runtime
<DynamicIcon name="home" weight="bold" />
<DynamicIcon name="home" weight="linear" />
<DynamicIcon name="home" weight="line-duotone" />
```

## Props

All Solar Icons accept these props:

```tsx
<HomeIcon
  size={24}          // number | string, default: 24
  weight={1.5}       // number, for Linear/Broken/LineDuotone styles
  color="currentColor"  // string, default: currentColor
  secondaryColor="#888"  // string, only for Duotone/LineDuotone styles
  secondaryOpacity={0.5} // number, only for Duotone/LineDuotone styles
/>
```

## CSS Variables

When using `SolarProvider`, these CSS variables are available:

```css
--solar-color: currentColor;
--solar-size: 24px;
--solar-stroke-width: 1.5px;
--solar-secondary-color: #888;
--solar-secondary-opacity: 0.5;
```

## Troubleshooting

### Icon Not Found

If you get a "Cannot find module" error:
- Verify the icon name matches the file in `node_modules/@solar-icons/react/dist/icons/line-duotone/`
- Check the spelling (Solar Icons uses kebab-case for file names)

### TypeScript Errors

Ensure you're using the correct export name:
- For path-based imports: `{ IconName }Icon` (e.g., `HomeIcon`, `UserIcon`)
- The style is specified in the import path, not the export name