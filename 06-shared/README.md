# ROOXEL Shared Resources (`06-shared`)

## Overview

`06-shared/` is a critical architectural domain and the **only sanctioned
location** for cross-application reusable code.

It exists so that reusable capability is written once, versioned once, and
consumed through explicit dependencies — not copied between applications.

## Directory Organization

```text
06-shared/
├── backend/           # shared backend packages
└── frontend/          # shared frontend packages and design system
```

### `backend/` — Shared Backend Packages

Planned contents:

- Reusable NestJS utilities.
- Common TypeScript abstractions.
- Shared API response contracts where appropriate.
- Error handling utilities.
- Validation utilities.
- Logging utilities.
- Messaging contracts and helpers.
- Reusable backend infrastructure abstractions.
- Shared testing utilities.

**Must stay out of shared packages:** product-specific business logic,
application-specific workflows, service-private database models, and any
code that would create a dependency from a shared package back to an
application.

### `frontend/` — Design System and Shared UI

Planned package directories (all currently empty):

| Directory | Responsibility |
|---|---|
| `design-tokens/` | Colors, typography, spacing, border radii, shadows |
| `theme/` | Theme definitions, light theme, dark theme |
| `components/` | Shared UI, layout, and form components (`components/ui/`) |
| `typography/` | Shared type scale and font definitions |
| `icons/` | Shared icon set |
| `accessibility/` | Shared accessibility helpers and standards |
| `api-client-core/` | API client abstractions where appropriate |
| `frontend-config/` | Shared frontend configuration |
| `testing/` | Shared frontend testing utilities |
| `tooling/` | Shared frontend build tooling |
| `docs/` | Design system documentation |

The design system provides consistent visual and interaction standards
across all ROOXEL frontend applications, including **Persian RTL** and
**English LTR** locale support.

Individual products may extend the design system without forking or
duplicating its core.

### Build, lint, and format configuration is NOT shared

TypeScript, ESLint, Prettier, and Jest configuration is **owned by each
project** and lives inside that project's repository. There is no shared
configuration package.

> **Removed:** `06-shared/configuration/` (the `@rooxel/config-*` packages)
> was removed on 2026-12-07. Nothing consumed it — there is no root
> workspace tooling, and `01-platform/main-api/` has always used its own
> local configuration. See
> [`ADR-0001`](../14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

## How Applications Consume Shared Packages

1. Declare the shared package as an explicit dependency in the consuming
   application's `package.json`.
2. Import only through the package's public API.
3. Never copy source files out of `06-shared/`.
4. Validate shared package changes against every consuming application
   before merging.

## Ownership Boundaries

| Rule | Detail |
|---|---|
| Direction of dependency | Applications → shared. Shared packages MUST NOT import from applications. |
| Public API | Shared packages expose intentional, documented APIs only. |
| Scope | Application-specific reusable code belongs inside the application, not here. |
| Product logic | Never move product-specific or application-specific business logic into a shared package. |
| Circularity | Shared packages must never create circular dependencies. |

## Dependencies

- **Consumed by:** `05-frontend/`, `01-platform/`, `02-products/`,
  `03-internal/`.
- **Governed by:** root [`AGENTS.md`](../AGENTS.md) §9 and
  [`ARCHITECTURE.md`](../ARCHITECTURE.md) §12.

## Applicable Engineering Standards

- [Root AGENTS.md §9 — Shared Resource Rules](../AGENTS.md#9-shared-resource-rules)
- [Root ARCHITECTURE.md §12 — Shared Architecture](../ARCHITECTURE.md#12-shared-architecture)
- [Standards index — Shared Package Governance Standard](../14-documentation/rooxel-documentation/standards/README.md)

## Current Status

**Implemented Packages:** none.

**Empty Directories:**
- `backend/` — awaiting first shared backend package
- `frontend/` — eleven empty package directories (design-tokens, theme, components, etc.)

There is no root `package.json` and no workspace tooling; shared packages
are consumed through explicit per-application dependencies when they exist.
