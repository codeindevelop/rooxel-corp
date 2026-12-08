# ROOXEL Frontend Domain (`05-frontend`)

## Overview

This is the central organizational domain for ROOXEL frontend applications.

Every product has its own directory. Every independently deployable frontend
application has its own directory inside its product.

Frontend applications consume shared resources from
[`06-shared/frontend`](../06-shared/README.md) through explicit package or
workspace dependencies — never by copying source.

## Directory Organization

```text
05-frontend/
└── <product>/                    # one directory per product
    └── <application>/            # one directory per deployable app
        ├── package.json
        ├── tsconfig.json
        ├── src/
        │   ├── features/         # feature-organized source
        │   ├── components/       # application-specific components
        │   ├── app/              # shell, routing, providers
        │   └── lib/              # application utilities
        └── test/
```

## Current Inventory

| Product | Application | State |
|---|---|---|
| `academy` | `academy-admin` | Empty directory — no files |
| `academy` | `academy-panel` | Empty directory — no files |
| `academy` | `academy-web` | Empty directory — no files |
| `main` | `user-auth-account` | Empty directory — no files |
| `mother` | — | Empty product directory |

> **Current state:** `05-frontend/` contains no `package.json`, no source
> file, no README inside any product, and no application. The entire domain
> is a directory skeleton. Nothing here is implemented.

## Ownership Boundaries

| Component type | Location | Reuse scope |
|---|---|---|
| Shared components | `06-shared/frontend/components/` | All products |
| Product-specific components | `05-frontend/<product>/` | One product's applications |
| Application-specific components | `05-frontend/<product>/<app>/` | One application |
| Feature-specific components | Inside the feature directory | One feature |

Promote a component downward (feature → application → product → shared)
only when reuse is real and proven. Never hoist code speculatively.

## Rules

1. Every product has a separate directory.
2. Every independently deployable frontend application has a separate
   directory inside its product.
3. Applications consume `06-shared/frontend` through workspace
   dependencies — never by copying source files.
4. Applications must support Persian (fa-IR, RTL) and English (en, LTR).
5. Applications must not bypass backend authorization.
6. Both light and dark themes must be supported through shared theme tokens.
7. Accessibility targets WCAG 2.2 AA.

## Dependencies

- **Upstream:** [`06-shared/frontend`](../06-shared/README.md) for design
  tokens, themes, components, hooks, utilities, icons, i18n, accessibility,
  and testing utilities.
- **Upstream:** backend APIs from `01-platform/` and `02-products/`.
- **Contracts:** [`07-contracts/`](../07-contracts/README.md) for API
  contracts and generated types.
- **Standards:** root [`AGENTS.md`](../AGENTS.md) §8 and
  [`ARCHITECTURE.md`](../ARCHITECTURE.md) §11.

## Applicable Engineering Standards

- [Root AGENTS.md §8 — Frontend Engineering Rules](../AGENTS.md#8-frontend-engineering-rules)
- [Root ARCHITECTURE.md §11 — Frontend Architecture](../ARCHITECTURE.md#11-frontend-architecture)
- [Shared package governance](../AGENTS.md#9-shared-resource-rules)
