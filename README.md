# ROOXEL — Unified Development Workspace

> **Global Technology Platform Workspace**

This workspace organizes the ROOXEL technology ecosystem into sixteen
approved top-level domains. It is a **multi-repository workspace**: the root
is not a Git repository and contains no root-level build tooling.

- Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)
- Agent instructions: [AGENTS.md](./AGENTS.md)
- Engineering standards: [`14-documentation/rooxel-documentation/standards/`](./14-documentation/rooxel-documentation/standards/README.md)

---

## 1. Ecosystem Overview

ROOXEL is a global technology holding company building software products,
digital platforms, and technology services. This workspace is the engineering
foundation for the entire ecosystem.

**Backend standard:** Node.js · TypeScript · NestJS · **Fastify** · Prisma · PostgreSQL
**Frontend standard:** React · TypeScript · shared design system
**Architecture style:** **Modular Monolith** (DDD, Clean Architecture, SOLID,
in-process event-driven communication, API-first contracts)

Go is **not** a ROOXEL backend standard for new APIs. See
[ARCHITECTURE.md §5.1](./ARCHITECTURE.md#51-backend-standard).

Microservices require an approved ADR. See
[ARCHITECTURE.md §4.2](./ARCHITECTURE.md#42-modular-microservices-requires-an-approved-adr).

---

## 2. Directory Map

The workspace root is **not** a Git repository and has **no** root
`package.json`, `turbo.json`, `tsconfig.base.json`, `.npmrc`, or `scripts/`
directory. Each application owns its own build, lint, format, and test
configuration. Git repositories are nested (see
[§8](#8-git-repository-management)).

```text
rooxel/
├── AGENTS.md               # Global agent instructions (authoritative)
├── ARCHITECTURE.md         # Authoritative architecture baseline
├── README.md               # This document
│
├── 00-company/             # Corporate identity, branding, legal, governance
├── 01-platform/            # Foundational platforms (main-api is the only one)
├── 02-products/            # Customer-facing products (empty)
├── 03-internal/            # Internal systems and automation
├── 04-control-plane/       # Central management and orchestration (Mother, empty)
├── 05-frontend/            # Frontend products and deployable applications
├── 06-shared/              # Shared backend and frontend packages
├── 07-contracts/           # Shared API, event, and messaging contracts
├── 08-infrastructure/      # Infrastructure as Code and environments
├── 09-devops/              # CI/CD, builds, releases, developer experience
├── 10-security/            # Security governance, policies, compliance
├── 11-data/                # Data governance, ownership, lifecycle
├── 12-observability/       # Logging, metrics, tracing, alerting, SLOs
├── 13-quality/             # Testing strategy and quality assurance
├── 14-documentation/       # Central technical documentation and standards
└── 15-agent-governance/    # AI-agent policies, skills, validation
```

> **Note:** `.agents/skills/` (workspace-level agent skills) does not exist
> yet. Skills are discoverable only when that directory exists — see
> [AGENTS.md §20.2](./AGENTS.md#202-skill-discovery).

---

## 3. Directory Ownership Standard

| Directory | Owns | Must not contain |
|---|---|---|
| `00-company/` | Corporate identity, branding, trademarks, copyright, legal notices, company governance | Application source code |
| `01-platform/` | Foundational platforms consumed by multiple products. Each platform owns its application source, `database/`, `deploy/`, `scripts/`, and documentation | Product-specific business logic |
| `02-products/` | Customer-facing products and their domain-specific business logic | Platform capabilities; shared packages |
| `03-internal/` | Internal business systems, engineering systems, employee-facing applications, internal automation | Customer-facing products |
| `04-control-plane/` | Centralized management and orchestration systems (Mother): service inventory, config, deployment orchestration, policy enforcement | Application business logic; public user-traffic gateway duties |
| `05-frontend/` | One directory per product; one directory per independently deployable frontend application inside its product | Backend source; shared package source |
| `06-shared/` | Reusable backend packages and frontend packages/design system | Product-specific or application-specific logic; build/lint/format configuration |
| `07-contracts/` | Shared API contracts, event schemas, messaging contracts, cross-application specifications | Database schemas; service-private types |
| `08-infrastructure/` | Infrastructure definitions, environments, clusters, provisioning, IaC automation | DevOps process documentation (belongs in `09-devops/`) |
| `09-devops/` | CI/CD, build pipelines, release management, developer experience, deployment workflows | Infrastructure manifests (belong in `08-infrastructure/`) |
| `10-security/` | Security governance, policies, standards, threat models, vulnerability and secret management, compliance | Application source code |
| `11-data/` | Data governance, database strategy, data lifecycle and ownership, backup/recovery, analytics, integration standards | Application-private database schemas |
| `12-observability/` | Logging, metrics, tracing, alerting, reliability, SLOs, operational monitoring | Application business logic |
| `13-quality/` | Testing strategy, test standards, integration/E2E/performance/contract testing, QA | Application source code |
| `14-documentation/` | Central technical documentation, architecture standards, engineering guides, ADRs, templates | Application source code |
| `15-agent-governance/` | AI-agent policies, instruction hierarchy, skills governance, validation, safe repository operations | Application source code |

---

## 4. Backend Architecture

### 4.1 Platform layout

**Modular Monolith (the only approved backend layout):**

```text
01-platform/<platform>/
├── README.md
├── AGENTS.md
├── ARCHITECTURE.md
├── src/                    # application source
│   └── modules/            # domain modules
├── database/               # canonical schema, migrations, seeders
├── deploy/
│   ├── development/        # development environment
│   └── production/         # production environment
├── scripts/                # utility scripts
├── package.json            # canonical package manifest
├── tsconfig.json
├── nest-cli.json
├── eslint.config.mjs
├── prisma.config.ts        # Prisma configuration
└── test/
```

A microservice layout is never introduced without an approved ADR — see
[ARCHITECTURE.md §4.2](./ARCHITECTURE.md#42-modular-microservices-requires-an-approved-adr).

### 4.2 Application layout (reference)

```text
<application>/
├── package.json
├── prisma.config.ts        # points at the application database/
├── tsconfig.json
├── nest-cli.json
├── eslint.config.mjs
├── src/
│   ├── main.ts             # single bootstrap entry point
│   ├── app.module.ts       # single root application module
│   ├── modules/            # one directory per feature
│   ├── config/             # project-owned configuration
│   ├── common/
│   ├── health/
│   ├── logger/
│   └── infrastructure/     # Prisma, cache, messaging adapters
├── database/
└── deploy/
```

### 4.3 Current platform inventory

| Platform | Architecture | Applications | Docs | Git |
|---|---|---|---|---|
| [`main-api`](./01-platform/main-api/README.md) (ROOXEL Main API) | **Modular Monolith** | 1 (7 domain modules) | README, AGENTS, ARCHITECTURE, CHANGELOG | ✅ |

**ROOXEL Main API** is the ecosystem's central backend: a single NestJS
application with 7 domain modules (`identity`, `account`, `session`,
`authentication`, `authorization`, `administration`, `security`). The
identity, authentication, and session functionality of the former standalone
ROOXEL Identity platform is preserved as business modules inside this
application. See
[`ADR-0001`](./14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

**Implemented:** Fastify as mandatory HTTP adapter, Jest as mandatory
testing framework, HTTP request logging with ANSI-colored terminal output,
canonical module structure with repository pattern, CQRS-style query
separation, event-driven async processing, project-local TypeScript/ESLint/
Prettier/Jest configuration.

> **Correction:** earlier revisions of this document listed `rooxel-identity`,
> `rooxel-access-control`, `rooxel-ai-platform`, and twelve further platform
> skeletons. None of those directories exist. `01-platform/` contains only
> `main-api/` and this README.

### 4.4 Database ownership

One application owns one PostgreSQL database. Migration ownership is
centralized at the application `database/` directory; the application holds a
`prisma.config.ts` that points at it. The application applies migrations
with `migrate deploy`; migration authoring happens once, at the application
level.

Full rules: [ARCHITECTURE.md §13](./ARCHITECTURE.md#13-database-ownership-and-prisma-strategy).

> **Current state:** **ROOXEL Main API** has Prisma installed with canonical
> schema at `database/schema.prisma`, migrations at `database/migrations/`
> (18 directories: 1 foundational + 17 per-table), and seeders at
> `database/seeders/`. No other application in the workspace uses Prisma.

---

## 5. Frontend Architecture

```text
05-frontend/
├── academy/
│   ├── academy-admin/
│   ├── academy-panel/
│   └── academy-web/
├── main/
│   └── user-auth-account/
└── mother/
```

Rules:

1. Every product has its own directory under `05-frontend/`.
2. Every independently deployable frontend application has its own directory
   inside its product.
3. Applications consume `06-shared/frontend` packages through explicit
   dependencies — never by copying source.
4. Applications must support Persian (RTL) and English (LTR).
5. Applications must not bypass backend authorization.

> **Current state:** `05-frontend/` is an empty directory skeleton. No
> `package.json`, source file, or README exists anywhere under it.

---

## 6. Shared Architecture

| Directory | Contents |
|---|---|
| `06-shared/backend` | NestJS/TypeScript utilities: error handling, validation, logging, messaging helpers, testing utilities — **empty skeleton** |
| `06-shared/frontend` | Design tokens, theme (light/dark), UI and layout components, hooks, utilities, icons, accessibility, i18n (fa-IR RTL / en LTR), testing utilities, API client abstractions — **empty skeleton** |

Rules:

- Shared packages expose intentional public APIs and must not import from
  applications.
- Product-specific business logic must never move into a shared package.
- Applications extend the design system without forking its core.
- **Build, compiler, lint, and format configuration is not shared.** Each
  project owns its own TypeScript, ESLint, Prettier, and Jest configuration.

> **Current state:** no shared package has been implemented.
> `06-shared/configuration/` (the former `@rooxel/config-*` packages) was
> removed: nothing consumed it and it contradicted project-local
> configuration ownership. See
> [`ADR-0001`](./14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

---

## 7. Technology Stack & Workspace

### Prerequisites

- **Node.js ≥ 20.0.0** (LTS)
- **npm ≥ 10.0.0**

### No root workspace tooling

There is deliberately **no** root `package.json`, `turbo.json`,
`tsconfig.base.json`, `.npmrc`, or `scripts/` directory. The workspace is a
collection of independent repositories and application directories; each
owns its own toolchain.

### Development commands

Commands are run **per application**. For ROOXEL Main API:

```bash
cd 01-platform/main-api
npm install
npm run start:dev            # development server (watch)
npm run dev:run              # full Docker development environment
npm run build                # build
npm run test                 # Jest tests
npm run lint                 # ESLint
npm run typecheck            # TypeScript check
npm run prisma:generate      # Prisma client generation
npm run prisma:migrate:deploy # apply migrations
```

See [`01-platform/main-api/README.md`](./01-platform/main-api/README.md) for
the full command reference.

---

## 8. Git Repository Management

The workspace root is **not** a Git repository.

| Rule | Description |
|---|---|
| ❌ No Git at root | `rooxel/` is not a Git repository |
| ✅ Nested repos | Each repository has its own `.git` |
| ✅ No nested repos inside | Never create `.git` under an application's `src/`, `apps/`, or `packages/` |
| ✅ Preserve existing | Never move or rename an existing repository |

Verified repositories (current branch `develop`):

| Repository | Path | Remote |
|---|---|---|
| Corporate | `00-company/` | `origin` (GitHub) |
| Main API | `01-platform/main-api/` | none configured |
| Infrastructure | `08-infrastructure/rooxel-infrastructure/` | none configured |

> **Correction:** earlier revisions of this document listed five repositories
> including `rooxel-identity`, `rooxel-access-control`, `rooxel-ai-platform`,
> and `15-documentation`. None of those are Git repositories, and
> `15-documentation` does not exist — the domain is `14-documentation/`.

---

## 9. Environment & Security

Create `.env` files in each application directory, never at the workspace
root:

```bash
# 01-platform/main-api/deploy/development/.env
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=...
```

- Never commit `.env` files; use `.env.example` for documentation.
- Each application manages its own secrets.
- The workspace root has no secrets.
- Never log passwords, tokens, keys, or sensitive personal data.

---

## 10. Documentation Navigation

| Document | Purpose |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Authoritative architecture baseline |
| [AGENTS.md](./AGENTS.md) | Global engineering and agent rules |
| [`14-documentation/rooxel-documentation/standards/`](./14-documentation/rooxel-documentation/standards/README.md) | Engineering standards index |
| [`14-documentation/rooxel-documentation/decisions/`](./14-documentation/rooxel-documentation/decisions/) | ADR catalog and template |
| [`01-platform/`](./01-platform/README.md) | Platform directory standard |
| [`05-frontend/`](./05-frontend/README.md) | Frontend organization standard |
| [`06-shared/`](./06-shared/README.md) | Shared package governance |

---

## 11. Agent Governance Navigation

| Document | Purpose |
|---|---|
| [AGENTS.md](./AGENTS.md) | Instruction hierarchy and mandatory rules |
| [`15-agent-governance/`](./15-agent-governance/README.md) | Agent policies, workflows, validation |
| [`15-agent-governance/skills-catalog/SKILL-REGISTRY.md`](./15-agent-governance/skills-catalog/SKILL-REGISTRY.md) | Inventory of installed skills |
| `.agents/skills/` | Installed skill directories — **does not exist yet** |

Skills are discovered by scanning `.agents/skills/` (when it exists) and
reading each `SKILL.md` frontmatter. Never assume a skill exists because a
document mentions it.

---

## 12. Deferred Changes

The following are documented but intentionally **not** applied:

- Implementation of `06-shared/backend`, `06-shared/frontend`, and all
  frontend applications.
- Root-level workspace tooling — deliberately absent; see [§7](#7-technology-stack--workspace).
- Implementation of `02-products/`, `03-internal/`, `04-control-plane/`, and
  the remaining domain directories.
- Renaming of state-bearing Docker/Redis operational identifiers in
  `01-platform/main-api/deploy/` (see [AGENTS.md §5](./AGENTS.md#5-architecture-preservation)).

See [AGENTS.md §12](./AGENTS.md#12-repository-safety) before changing any of
these.

---

## 13. Company

**ROOXEL — Global Technology Holding**

- Founder, CEO & Senior Software Engineer: **Hadi Mousavi**
- Email: [hadi@rooxel.com](mailto:hadi@rooxel.com)
- Website: [https://rooxel.com](https://rooxel.com)
- Support: [support@rooxel.com](mailto:support@rooxel.com)

Corporate materials live in [`00-company/`](./00-company/README.md).

---

**Built and owned by ROOXEL** — Proprietary & Confidential
