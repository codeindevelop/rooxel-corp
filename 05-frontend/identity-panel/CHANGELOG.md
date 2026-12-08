# Changelog

All notable changes to the Identity Panel project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-07

### Changed

- **Solar Icons V2 Migration**: Migrated all Solar Icons imports from barrel imports to path-based imports
  - Updated `src/core/icons/index.ts` with correct path-based imports using Line Duotone style
  - Fixed all route files (`dashboard.routes.tsx`, `profile.routes.tsx`, `account.routes.tsx`, `security.routes.tsx`, `settings.routes.tsx`)
  - Fixed error pages (`Error404.tsx`, `Error500.tsx`)
  - Fixed UI components (`dialog.tsx`, `checkbox.tsx`)
  - Fixed navigation layout (`MainLayout.tsx`)

### Fixed

- Added missing `Link` import in `MainLayout.tsx`
- Removed unused `HomeLineDuotone` import from `src/routes/index.tsx`

### Added

- **docs/solar-icons.md**: Comprehensive Solar Icons V2 integration guide with:
  - Import conventions and examples
  - Icon naming differences from Lucide React
  - Central icon mapping reference
  - Troubleshooting tips

- **scripts/validate-solar-icons.js**: Automated validation script to detect barrel imports
  - Can be run via `npm run lint:icons`
  - Validates all `.ts` and `.tsx` files in the source directory

- **eslint-solar-icons.js**: Custom ESLint rule to prevent barrel imports
  - Integrated into `eslint.config.js`
  - Reports errors when barrel imports are detected

### Security

- No security-related changes in this release

## [2.0.0] - Previous Release

Initial production-ready release with:
- Authentication flows (sign in/up, OTP, password recovery, MFA)
- Profile management
- Account settings
- Security settings
- App settings
- 15 locales with RTL support