# ROOXEL Platforms Domain (`01-platform`)

## Overview

This domain contains ROOXEL **platforms**: foundational capabilities consumed by multiple ROOXEL products and internal systems.

A platform is not a product. It does not contain customer-facing business logic; it provides reusable capability that products build on.

## Directory Organization

```text
01-platform/
├── README.md               # this document
└── <platform>/             # one directory per platform
    ├── README.md           # platform purpose and application inventory
    ├── AGENTS.md           # mandatory repository instructions
    ├── ARCHITECTURE.md     # platform architecture and boundaries
    ├── src/                # application source (Modular Monolith)
    │   └── modules/        # domain modules
    ├── database/           # canonical schema, migrations, seeders
    ├── deploy/             # deployment artifacts
    │   ├── development/    # development environment
    │   └── production/     # production environment
    ├── scripts/            # utility scripts
    ├── package.json        # canonical package manifest
    ├── tsconfig.json
    ├── nest-cli.json
    ├── eslint.config.mjs
    ├── prisma.config.ts    # Prisma configuration
    └── test/               # application-level tests
```

## Platform Inventory

### Implemented

| Platform | Architecture | Applications | Documentation | Git |
|---|---|---|---|---|
| [`main-api`](./main-api/README.md) — **ROOXEL Main API** | **Modular Monolith** | 1 (7 domain modules) | README, AGENTS, ARCHITECTURE, CHANGELOG | ✅ |

### Non-existent / removed

Earlier revisions of this document listed `rooxel-identity`,
`rooxel-access-control`, `rooxel-ai-platform`, twelve further platform
skeletons, and `rooxel-mail`. **None of those directories exist.**
`01-platform/` contains only `main-api/` and this README.

The identity, authentication, authorization, session, account,
administration, and security functionality of the former standalone
ROOXEL Identity platform now lives as **business modules inside ROOXEL Main
API**. The microservices-first plan for access control and AI was abandoned.
See [`ADR-0001`](../14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

## Architecture Pattern

### Modular Monolith (the only approved backend layout)

**ROOXEL Main API** uses a **Modular Monolith** architecture — a single
NestJS application with clearly separated domain modules under
`src/modules/`.

This is the **default and only approved architecture** for ROOXEL backends when:

- Multiple capabilities share one lifecycle
- Independent deployment or scaling is not required
- Team size supports a single deployable unit
- Operational simplicity is valued

**Benefits:**
- Single application to deploy, monitor, and scale
- Strong domain boundaries with clear module ownership
- Controlled module contracts preserve a future extraction path
- No premature distributed system complexity
- Shared infrastructure (PostgreSQL, Redis)

**When a module may be extracted into an independent service:**

- Genuine deployment independence required
- Different scaling requirements for different domains
- Team autonomy boundaries requiring separate deployments
- Security isolation requirements
- Technology heterogeneity needs

Extraction requires an **approved ADR**. Do not create microservices merely
to represent different business modules, and do not introduce service
discovery, gRPC, inter-service HTTP, Kafka, or distributed deployment for
hypothetical future requirements.

## Ownership Boundaries

| Rule | Detail |
|---|---|
| Platform scope | A platform owns one bounded context. Do not merge platform responsibilities. |
| Data | Each platform owns its own database. Never access another platform's database. |
| Applications | One application with domain modules. Never depend on another application's private source. |
| Module boundaries | Inside a platform, a module exposes only its public surface (exported providers, request/resource contracts, events). Never reach into another module's repositories, entities, or tables. |
| Migrations | Centralized at the platform `database/` directory — one authoritative history per database. |
| Packages | Platform-scoped packages live inside the platform. Truly cross-platform packages belong in `06-shared/`. |
| Configuration | TypeScript, ESLint, Prettier, and Jest configuration is owned by the project that uses it. There is no shared configuration package. |
| Git | Never initialize a nested Git repository inside an application's `src/`, `apps/`, or `packages/`. |

## Dependencies

- **Upstream:** `06-shared/` for shared packages, `07-contracts/` for cross-application contracts.
- **Downstream consumers:** `02-products/`, `03-internal/`, `05-frontend/`.
- **Standards:** root [`AGENTS.md`](../AGENTS.md) and [`ARCHITECTURE.md`](../ARCHITECTURE.md).

Authentication (`authentication`, `session`, `identity`, `account` modules)
and authorization (`authorization` module) are separate responsibilities
inside Main API and must never be merged into a single module.

## Applicable Engineering Standards

- [Root AGENTS.md](../AGENTS.md) — §7 Backend Engineering Rules, §10 Database and Prisma Rules, §11 API, Contract and Event Rules.
- [Root ARCHITECTURE.md](../ARCHITECTURE.md) — §10 Backend Application Architecture, §13 Database Ownership.
- [Standards index](../14-documentation/rooxel-documentation/standards/README.md).

## Status of This Domain

One platform — **ROOXEL Main API** — is implemented as a Modular Monolith
with 7 domain modules. Prisma schema is implemented at
`main-api/database/schema.prisma` with 18 migrations and seeders.
Deployment configurations are in `main-api/deploy/development/` and
`main-api/deploy/production/`. Development launcher is available via
`npm run dev:run`.

No shared package has been implemented in `06-shared/` yet.
