# ROOXEL — System Architecture

Version: 3.0
Status: Baseline
Scope: Entire ROOXEL Workspace
Last validated against the filesystem: 2026-12-07

This document is the authoritative description of the ROOXEL ecosystem
architecture. It describes the **approved architecture** and, where the
filesystem differs from it, states explicitly which parts are **implemented**
and which are **planned**.

---

## 1. Overview

ROOXEL is a global technology ecosystem consisting of:

- One central platform backend (`01-platform/main-api/`).
- Commercial products.
- Internal company systems.
- Control-plane services.
- Frontend applications.
- Shared backend and frontend packages.
- API and event contracts.
- Infrastructure and DevOps systems.
- Security, data, observability, and quality domains.
- Central documentation and AI-agent governance.

The architecture is designed for independent development, secure boundaries,
observability, and controlled evolution.

## 2. Architectural Goals

The system must support:

- Clear ownership of every bounded context.
- Explicit module and application boundaries.
- Secure identity and access management.
- Multi-tenant capabilities.
- In-process event-driven communication with a path to async integration.
- Internationalization (Persian RTL and English LTR).
- Observability.
- Disaster recovery.
- Extensible product development.
- Operational simplicity over premature distribution.

## 3. Workspace Structure

The workspace is organized into sixteen approved top-level domains. These are
the **actual directory names on disk** and must not be changed without
explicit approval.

| # | Directory | Responsibility |
|---|---|---|
| 00 | `00-company/` | Corporate identity, branding, legal, governance |
| 01 | `01-platform/` | Foundational platforms consumed by multiple products |
| 02 | `02-products/` | Customer-facing products |
| 03 | `03-internal/` | Internal systems and automation |
| 04 | `04-control-plane/` | Central management and orchestration (Mother) |
| 05 | `05-frontend/` | Frontend products and deployable frontend apps |
| 06 | `06-shared/` | Shared backend and frontend packages |
| 07 | `07-contracts/` | Shared API, event, and messaging contracts |
| 08 | `08-infrastructure/` | Infrastructure as Code and environments |
| 09 | `09-devops/` | CI/CD, builds, releases, developer experience |
| 10 | `10-security/` | Security governance, policies, and compliance |
| 11 | `11-data/` | Data governance, ownership, and lifecycle |
| 12 | `12-observability/` | Logging, metrics, tracing, alerting, SLOs |
| 13 | `13-quality/` | Testing strategy and quality assurance |
| 14 | `14-documentation/` | Central technical documentation and standards |
| 15 | `15-agent-governance/` | AI-agent policies, skills, and validation |

The detailed ownership rules for each domain are defined in
[README.md](./README.md#3-directory-ownership-standard).

## 4. Architectural Style

ROOXEL uses a **Modular Monolith** — Domain-Driven Design, Clean
Architecture, SOLID, feature-based modular organization, in-process
event-driven communication, and API-first contracts.

### 4.1 Modular Monolith (The Backend Architecture)

The ROOXEL backend is a **single NestJS application** with clearly separated
domain modules under `src/modules/`.

**Characteristics:**
- One application, one deployment, one build, one lifecycle
- Domain capabilities organized as modules with explicit boundaries
- One PostgreSQL database with per-module schemas
- One Redis instance per environment
- In-process event communication between modules
- Shared infrastructure reduces operational overhead
- Controlled module contracts preserve a future extraction path

**Why this is the standard:**
- Multiple capabilities share one lifecycle
- Independent deployment or scaling is not required today
- Team size supports a single deployable unit
- Operational simplicity is valued
- Strong domain boundaries can be enforced at module level
- Avoids distributed-system complexity (network latency, eventual
  consistency, distributed tracing, deployment orchestration) before it is
  needed

### 4.2 Modular Microservices (Requires an Approved ADR)

An independent microservice may be introduced only when an approved ADR
demonstrates genuine need:

- Genuine deployment independence requirements
- Different scaling requirements for different domains
- Team autonomy boundaries requiring separate deployments
- Security isolation requirements
- Technology heterogeneity needs

Do not create microservices merely to represent different business modules.
Do not introduce service discovery, gRPC, inter-service HTTP, Kafka, or
distributed deployment for hypothetical future requirements.

> **Current state:** no microservice exists in this workspace. The previous
> microservices-first plan was abandoned; see
> [`ADR-0001`](./14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

The system is neither a single undifferentiated blob nor a repository per
trivial function. Repositories are grouped around meaningful domains and
bounded contexts. Applications inside repositories remain independently
buildable and deployable where required.

## 5. Technology Responsibilities

### 5.1 Backend Standard

- **Node.js ≥ 20** — runtime.
- **TypeScript** — mandatory language.
- **NestJS** — mandatory application framework.
- **Fastify** — mandatory NestJS HTTP adapter (Express is not the standard).
- **Prisma** — mandatory ORM.
- **PostgreSQL** — default relational database.
- **Redis** — caching and ephemeral coordination, where justified.
- **Jest** — mandatory testing framework for NestJS backends.

**Vitest** is the standard test runner for React frontend applications only.

**Go is not a ROOXEL backend standard for new APIs.** Any documentation that
presents Go as the default backend language is obsolete and must be
corrected. Go may only appear in an approved ADR for a specific
performance-critical component; it is never the default.

### 5.2 Frontend — Official Standard

- **React** — mandatory UI framework.
- **TypeScript** — mandatory language.
- Independently deployable frontend applications.
- Shared design system, components, themes, and utilities from `06-shared/frontend`.

Next.js may be used as a build/rendering layer inside a frontend application
where a specific application requires it, but React + TypeScript is the
portfolio-wide standard and the shared layer is framework-agnostic.

### 5.3 Data and Messaging

- PostgreSQL: transactional relational data.
- Redis: caching and ephemeral coordination.
- In-process events (`@nestjs/event-emitter`) for communication between
  modules of the same application.
- Async integration events (outbox-based) for cross-application
  integration — **planned, not implemented**.
- S3-compatible object storage: files and object data, optional.
- OpenSearch / ClickHouse: search and analytical workloads — **planned**.

Apache Kafka is retained as an **optional, disabled-by-default** integration
in configuration. It is not required for the Modular Monolith to run.

### 5.4 Infrastructure

- Docker and Docker Compose (implemented, per-application `deploy/`).
- Kubernetes, Helm, Kustomize, Traefik, Argo CD, Terraform — **planned**.

### 5.5 Observability

- Structured logging with ANSI-colored HTTP request logging (implemented).
- Prometheus metrics configuration (implemented, optional).
- OpenTelemetry-style instrumentation via `@nestjs/observe`
  (configured; requires external credentials).
- Grafana, Loki, Tempo, Sentry — **planned**.

Technology choices must remain consistent with the approved workspace
baseline and relevant ADRs.

## 6. Repository and Application Boundaries

A **repository** represents a meaningful domain or shared technical
capability. An **application** is a deployable runtime unit. A **package** is
a reusable library with a defined public API.

Rules:

- Applications own their runtime configuration.
- Applications must not depend on another application's private source.
- Shared packages must expose intentional public APIs.
- A package must not become a dumping ground for unrelated code.
- Deployable applications must have independent build and deployment paths.
- Repository boundaries must reflect ownership and change boundaries.

### 6.1 Git Repository Boundaries

The workspace root is **not** a Git repository. Git repositories are nested.

Verified Git repositories (current branch `develop`):

| Repository | Path | Remote |
|---|---|---|
| Corporate | `00-company/` | `origin` (GitHub) |
| Main API | `01-platform/main-api/` | none configured |
| Infrastructure | `08-infrastructure/rooxel-infrastructure/` | none configured |

Never create a `.git` directory inside an application's `src/`, `apps/`, or
`packages/`. Never run Git initialization at the workspace root. Adding a
Git repository to an existing platform is an approved-scope decision, not an
agent default.

## 7. Application Ownership

Every application must explicitly own:

- Its domain responsibilities.
- Its application logic.
- Its data model.
- Its database schema or storage boundary.
- Its API contracts.
- Its published integration events.
- Its operational configuration.
- Its tests and documentation.

No application may directly read or write another application's database.
Cross-application communication uses approved APIs or asynchronous
integration events.

**Inside the Modular Monolith**, a domain module owns its data logically and
exposes only its public surface (exported providers, request/resource
contracts, events). A module must never reach into another module's
repositories, entities, or tables.

## 8. Identity and Access Architecture

Identity is delivered as a **business module inside ROOXEL Main API**
(`01-platform/main-api/`), not as an independent backend application.

Identity represents the person/account. Organization membership, employment,
product roles, and permissions are separate concepts. The same person may
have multiple relationships with ROOXEL and customer organizations.

Authorization must consider the applicable scope, including product,
organization, department, branch, and resource.

Authentication and authorization are separate responsibilities inside Main
API (`authentication`, `session`, `identity`, `account` modules vs.
`authorization` module) and must never be merged into a single module.

> **Current state:** a dedicated central authorization/policy platform does
> not exist in this workspace. The `authorization` module inside Main API
> currently provides placeholder permission checks and must be replaced by a
> real policy implementation through an approved design — not by an
> unreviewed new service.

Use approved authentication and authorization standards; do not implement
cryptographic protocols from scratch.

## 9. Control Plane

Mother is the ROOXEL Control Plane, organized under `04-control-plane/`.

It manages operational and administrative capabilities such as service
inventory, configuration management, deployment orchestration, cluster
operations, secrets integration, monitoring, backup operations, incident
management, release management, and policy enforcement.

Mother is **not** the public user-traffic API gateway. Customer-facing
applications must continue serving requests even if Mother is temporarily
unavailable, except for operations that explicitly require control-plane
coordination. The control plane must not depend on application business
logic.

> **Current state:** `04-control-plane/` exists and is empty. Mother is
> planned, not implemented.

## 10. Backend Application Architecture

### 10.1 Canonical Backend Module Structure (MANDATORY)

Every NestJS application module MUST follow this canonical structure:

```text
src/
├── main.ts                 # single bootstrap entry point
├── app.module.ts           # single root application module
├── modules/                # one directory per domain module
│   └── <module-name>/
│       ├── controllers/           # HTTP presentation layer
│       │   ├── <action-name>/
│       │   │   └── <action-name>.controller.ts
│       │   └── .gitkeep
│       ├── services/              # Application use cases
│       │   ├── <action-name>/
│       │   │   └── <action-name>.service.ts
│       │   └── .gitkeep
│       ├── repositories/          # Database abstraction
│       │   ├── contracts/
│       │   │   └── <entity>.repository.ts
│       │   ├── prisma/
│       │   │   └── prisma-<entity>.repository.ts
│       │   └── .gitkeep
│       ├── queries/               # Read operations (CQRS)
│       │   ├── <query-name>/
│       │   │   └── <query-name>.query.ts
│       │   └── .gitkeep
│       ├── requests/              # Input validation contracts
│       │   ├── <action-name>/
│       │   │   └── <action-name>.request.ts
│       │   └── .gitkeep
│       ├── resources/             # Output response contracts
│       │   ├── <resource-name>/
│       │   │   ├── <resource-name>.resource.ts
│       │   │   └── <resource-name>.resource.mapper.ts
│       │   └── .gitkeep
│       ├── exceptions/            # Domain-specific exceptions
│       │   ├── <exception-name>.exception.ts
│       │   └── .gitkeep
│       ├── routes/                # Route metadata
│       │   ├── <route-name>.route.ts
│       │   └── .gitkeep
│       ├── events/                # Domain/integration events
│       │   ├── <event-name>.event.ts
│       │   └── .gitkeep
│       ├── listeners/             # Event listeners
│       │   ├── <listener-name>/
│       │   │   └── <listener-name>.listener.ts
│       │   └── .gitkeep
│       ├── jobs/                  # Background jobs
│       │   ├── <job-name>/
│       │   │   └── <job-name>.job.ts
│       │   └── .gitkeep
│       ├── tests/                 # Unit and integration tests
│       │   ├── <action-name>/
│       │   │   ├── <action-name>.service.spec.ts
│       │   │   └── fixtures/
│       │   │       └── .gitkeep
│       │   └── .gitkeep
│       ├── interfaces/            # Shared interfaces
│       │   └── .gitkeep
│       ├── types/                 # Shared types
│       │   └── .gitkeep
│       ├── constants/             # Module constants
│       │   └── .gitkeep
│       ├── mappers/               # Data mappers
│       │   └── .gitkeep
│       ├── <module-name>.module.ts
│       └── README.md
├── config/              # project-owned configuration
├── common/              # shared utilities, guards, interceptors
├── health/              # health checks
├── logger/              # structured logging
└── infrastructure/      # Prisma, cache, messaging adapters
```

**Mandatory Rules:**
- Every module MUST have all directories listed above (use `.gitkeep` for
  empty directories).
- One controller per endpoint or cohesive endpoint group.
- One service per use case (not per entity).
- Repository contracts separate from Prisma implementation.
- Read queries separated from write operations.
- Request/Response contracts separate from database models.
- Domain exceptions in dedicated directory.
- Events, listeners, and jobs for async processing.
- Tests organized by use case.

### 10.2 Module Creation Procedure

To add a new module or feature, follow this exact procedure:

1. Inspect existing module structure and domain ownership.
2. Create the complete standard directory tree (see §10.1).
3. Create the module definition (`<module-name>.module.ts`).
4. Define requests and input validation in `requests/`.
5. Define resources and response mapping in `resources/`.
6. Define repository contracts in `repositories/contracts/`.
7. Implement repository adapters in `repositories/prisma/`.
8. Implement query handlers in `queries/` for read operations.
9. Implement one focused application service per state-changing use case in `services/`.
10. Implement one focused controller per endpoint group in `controllers/`.
11. Define domain exceptions in `exceptions/`.
12. Define meaningful domain/integration events in `events/`.
13. Implement event listeners in `listeners/`.
14. Implement asynchronous jobs in `jobs/`.
15. Register controllers, providers, repositories, listeners, and integrations in module.
16. Register the module in `src/app.module.ts`.
17. Add Jest tests for each implemented use case in `tests/`.
18. Update API documentation (OpenAPI/Swagger).
19. Update module README.
20. Update package version in `package.json`.
21. Update CHANGELOG.md.
22. Run validation: `npm run typecheck && npm run lint && npm run test && npm run build`.

### 10.3 Messaging Policy — No Direct Email or SMS

**No ROOXEL business application may directly send email or SMS.**

Instead, publish a versioned messaging *request* event. A dedicated
Messaging service will consume it — **planned, not implemented**. Inside the
Modular Monolith the request is published through the application's own
event infrastructure.

### 10.4 Versioning and Change Management

Every meaningful change must update the owning package's version and
CHANGELOG.md following Semantic Versioning.

Detailed rules are defined in [README.md](./README.md#4-backend-architecture)
and root [AGENTS.md](./AGENTS.md).

## 11. Frontend Architecture

Frontend applications use React and TypeScript and are organized under
`05-frontend/<product>/<application>/`.

- Every product has its own directory.
- Every independently deployable frontend application has its own directory
  inside its product.
- Shared UI components, design tokens, themes, API clients, and utilities
  belong in `06-shared/frontend`.
- Applications consume shared packages through explicit package
  dependencies — never by copying source.
- Frontend applications must not bypass backend authorization.
- API contracts must be consumed through approved clients or generated types
  where applicable.
- Applications must support Persian (RTL) and English (LTR) locales.

Detailed rules are defined in [README.md](./README.md#5-frontend-architecture).

## 12. Shared Architecture

`06-shared/` is the only sanctioned location for cross-application reusable
code.

| Directory | Responsibility |
|---|---|
| `06-shared/backend` | NestJS/TypeScript utilities, error handling, validation, logging, reusable infrastructure abstractions, testing utilities |
| `06-shared/frontend` | Design tokens, themes, UI components, hooks, utilities, icons, i18n, accessibility, testing utilities, API client abstractions |

Rules:

- Shared packages expose intentional, documented public APIs.
- Product-specific or application-specific business logic must **never** be
  moved into a shared package.
- Shared packages must not import from applications.
- Applications may extend shared packages without forking their core.
- **Build, compiler, lint, and format configuration is not shared.** Each
  project owns its own TypeScript, ESLint, Prettier, and Jest configuration.

> **Current state:** `06-shared/backend` and `06-shared/frontend` contain
> empty package skeletons only. No shared package has been implemented.
> `06-shared/configuration/` was removed: it had no consumers and
> contradicted project-local configuration ownership.

## 13. Database Ownership and Prisma Strategy

### 13.1 Ownership

- The Modular Monolith owns exactly one PostgreSQL database.
- No application may access another application's database directly.
- Prisma access is restricted to repository adapters and the shared
  Prisma service inside the owning application.

### 13.2 Schema and migration ownership

Database migration ownership is **centralized at the application level**:

```text
01-platform/main-api/
├── prisma.config.ts          # points at ./database
├── database/
│   ├── schema.prisma         # canonical schema
│   ├── migrations/           # the ONE authoritative migration history
│   └── seeders/
```

- One application = one database = **one authoritative migration history**.
- `prisma migrate dev` (authoring) runs only from the application's
  `database/` context. The application applies migrations with
  `prisma migrate deploy`.
- **Applied migrations are immutable and must never be edited or deleted.**
- **Per-table migration architecture is MANDATORY:** every application table
  must have its own dedicated, independently identifiable Prisma migration
  directory. Never bundle unrelated table creation into one generic
  migration.
- Migration naming: `YYYYMMDDNNNN_create_<table_name>_table`.
- Seeders live alongside migrations in `database/seeders/`.

### 13.3 Current state

**ROOXEL Main API (`01-platform/main-api/`):** Prisma is installed.
Canonical schema at `database/schema.prisma` (17 models), authoritative
migrations at `database/migrations/` (18 directories: 1 foundational +
17 per-table), seeders at `database/seeders/`, Prisma configuration at
`prisma.config.ts`. PostgreSQL schemas created by the foundational
migration: `account`, `session`, `security`, `protocol`, `admin`,
`worker`.

> **Prisma 7:** connection strings are **not** declared in the schema
> file. `prisma.config.ts` owns `datasource.url` for the CLI
> (`generate`, `migrate`, `studio`), and the application passes a driver
> adapter (`@prisma/adapter-pg`) to `PrismaClient`.

**Other applications:** none exist. Prisma is the approved ORM for any
future ROOXEL backend; pin its version explicitly and record the decision
in an ADR when first adopted outside Main API.

## 14. Communication Patterns

- Use synchronous calls when an immediate response or query is required.
- **Inside the Modular Monolith, prefer an in-process call or in-process
  event over network communication between two modules of the same
  application.** Never introduce HTTP or gRPC between two modules of Main
  API.
- Use asynchronous events for decoupled business reactions and integration.
- Use the transactional Outbox Pattern when a database transaction must
  reliably produce an integration event.
- Event consumers must be idempotent.
- Events must carry explicit, versioned schemas.
- Do not use events as a replacement for every internal function call.

Shared cross-application contracts belong in `07-contracts/` and must never
introduce direct database coupling between applications.

> **Current state:** `07-contracts/` exists and contains a README only.

## 15. Data Architecture

Each application owns its data. Inside Main API, each domain module owns its
data logically within the shared PostgreSQL database and per-module schemas.
Data duplication for read models and analytics is allowed when it is
intentional, documented, and synchronized through approved mechanisms.
Analytical workloads must not overload transactional databases.

Data access, retention, classification, residency, and deletion requirements
must be documented under `11-data/`.

## 16. Security Architecture

Security is applied across all layers: identity and authentication,
authorization, network boundaries, secret management, data protection,
container security, supply-chain security, audit logging, vulnerability
management, and incident response.

Security controls must be testable and observable. Real credentials, keys,
and certificates must never be committed.

Main API additionally mandates: exact redirect-URI allowlisting, PKCE/state/
nonce validation, CSRF and secure cookie policy, brute-force protection and
rate limiting, token audience restriction and short lifetimes, explicit
signing-algorithm allowlists, key rotation with `kid` handling, least
privilege, and deny-by-default when an authorization condition cannot be
established safely.

## 17. Reliability and Scalability

Applications must provide appropriate health checks, readiness checks,
graceful shutdown, timeouts, retry policies, circuit breaking where
justified, idempotency, resource limits, metrics, and tracing.

Capacity decisions must be based on measured workloads and load tests, not
unsupported request-per-second assumptions.

## 18. Internationalization

Applications must be designed for multiple languages and locales:

- Unicode support.
- RTL (Persian) and LTR (English) layouts.
- Locale-aware formatting.
- Explicit timezone handling.
- UTC storage for timestamps where appropriate.
- Currency-aware monetary representations.
- Translation management.

## 19. Testing Architecture

Testing is organized into unit, integration, contract, end-to-end,
performance, security, and resilience layers. Each application owns its
tests and provides reproducible test commands.

- **Jest** is the standard test runner for NestJS backends.
- **Vitest** is the standard test runner for React frontends.

## 20. SOLID Requirements

All ROOXEL code must satisfy:

- **Single Responsibility** — one cohesive responsibility per file, class,
  and module; not one trivial function per file.
- **Open/Closed** — extend behaviour through composition and abstraction
  rather than modifying stable code.
- **Liskov Substitution** — implementations must be substitutable for their
  abstractions without altering correctness.
- **Interface Segregation** — depend on narrow, purpose-specific interfaces.
- **Dependency Inversion** — high-level policy depends on abstractions;
  infrastructure implements them.

These are enforced through code review and `15-agent-governance`
validation.

## 21. Architecture Governance

Any change to the following requires an Architecture Decision Record (ADR):

- Application or repository boundaries.
- Technology choices.
- Database ownership.
- Event contracts.
- Authentication and authorization architecture.
- Deployment topology.
- Extraction of a module into an independent service.
- Security-critical design.

ADRs are recorded under `14-documentation/rooxel-documentation/decisions/`
using `decisions/template.md`. ADRs must record context, decision,
alternatives, consequences, and status.

## 22. Implementation Status

The following table separates the approved architecture from the current
filesystem reality. It must be kept accurate.

| Area | Status |
|---|---|
| `00-company` | Corporate documents present (README, branding, legal, trademarks); Git repository |
| `01-platform/main-api` | **Implemented** — ROOXEL Main API, 1 NestJS Modular Monolith with 7 domain modules; Prisma schema, 18 migrations, seeders, dev/prod Docker Compose, dev launcher, Git repository |
| `01-platform/` (other) | No other platform directory exists |
| `02-products` | Empty |
| `03-internal` | README only; 6 empty subdirectories |
| `04-control-plane` | README only |
| `05-frontend` | README only; `academy/`, `main/`, `mother/` directory skeletons, no `package.json` anywhere |
| `06-shared` | README only; `backend/` empty; `frontend/` eleven empty package directories; `configuration/` removed |
| `07-contracts` | README only |
| `08-infrastructure` | Git repository; README + AGENTS + ADR template; ~50 empty directories; one untracked local `.env` under `domains/databases/redis/development/rooxel-identity/` |
| `09`–`13` domains | README only; all subdirectories empty |
| `14-documentation` | README, AGENTS, standards index, ADR template, ADR-0001 |
| `15-agent-governance` | Governance files + skills catalog; remaining directories empty |

**ROOXEL Main API** is the previous ROOXEL Identity project restructured into
the ecosystem's central backend. Its identity, authentication,
authorization, session, account, administration, and security
functionality is preserved as **business modules inside one application**.
The previous multi-application (`apps/`) and microservices-first plans are
abandoned — see
[`ADR-0001`](./14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

## 23. Non-Goals

This architecture does not require:

- A microservice for every small function.
- An event for every CRUD operation.
- A background job for every operation.
- A repository for every individual source file.
- Distributed transactions across services.
- Service discovery, gRPC, or inter-service HTTP inside Main API.
- Premature multi-region deployment.
- Premature optimization without measurements.
- An internal company-management API (explicitly out of scope).

## 24. Change Policy

This document is the approved workspace architecture baseline. Changes
require explicit authorization or an approved ADR. Do not silently
reinterpret this document.
