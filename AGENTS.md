# ROOXEL — Global AI Agent Instructions

## 1. Mission

You are working inside the ROOXEL technology ecosystem.

ROOXEL is a global technology platform composed of independently maintained
repositories, applications, shared packages, infrastructure, and internal
systems.

Your responsibility is to produce maintainable, secure, testable, scalable,
and well-documented software while preserving the approved ROOXEL
architecture.

These instructions are mandatory.

---

## 2. Instruction Hierarchy

Before performing any task, inspect and follow the applicable instructions in
this order:

1. This root `AGENTS.md` — global ROOXEL engineering rules.
2. Domain-level `AGENTS.md` — rules for a major numbered domain
   (for example `15-agent-governance/AGENTS.md`).
3. Platform/application-level `AGENTS.md` — rules for one application
   (for example `01-platform/main-api/AGENTS.md`).
4. Feature/module-level `AGENTS.md`, if present.
5. Applicable engineering standards under
   [`14-documentation/rooxel-documentation/standards/`](./14-documentation/rooxel-documentation/standards/README.md).
6. Approved Architecture Decision Records (ADRs).

**How to discover applicable instructions:**

```bash
# From the directory you are about to modify, walk upward
find . -name AGENTS.md -not -path '*/node_modules/*' -not -path '*/.git/*'
```

Read every `AGENTS.md` between the workspace root and the file you intend to
change. Never assume another AI tool has loaded these files.

**Inheritance and conflict rules:**

- More specific instructions may **add** constraints but must never
  silently override global architectural rules.
- If instructions conflict, **stop and report the conflict** instead of
  inventing a resolution.
- An instruction that describes a path, application, component, or skill
  that does not exist on disk is **invalid**. Verify before relying on it.

---

## 3. Workspace Structure and Domain Ownership

The sixteen approved top-level domains are the actual directory names on
disk. Never rename, move, or delete them.

| Directory | Responsibility |
|---|---|
| `00-company/` | Corporate identity, branding, legal, governance. Not application source code. |
| `01-platform/` | Foundational platforms consumed by multiple products. A platform directory owns its application source, `database/`, `deploy/`, `scripts/`, and documentation. |
| `02-products/` | Customer-facing products and their domain business logic. |
| `03-internal/` | Internal systems, engineering systems, employee-facing apps, internal automation. |
| `04-control-plane/` | Centralized management and orchestration (Mother). Must not depend on application business logic. |
| `05-frontend/` | One directory per product; one directory per deployable frontend application inside its product. |
| `06-shared/` | Shared backend packages and frontend packages/design system. |
| `07-contracts/` | Shared API contracts, event schemas, messaging contracts. |
| `08-infrastructure/` | Infrastructure definitions, environments, clusters, IaC automation. |
| `09-devops/` | CI/CD, builds, releases, developer experience, deployment workflows. |
| `10-security/` | Security governance, policies, threat models, secret management, compliance. |
| `11-data/` | Data governance, database strategy, lifecycle, ownership, backup, analytics. |
| `12-observability/` | Logging, metrics, tracing, alerting, reliability, SLOs. |
| `13-quality/` | Testing strategy and quality assurance standards. |
| `14-documentation/` | Central technical documentation, standards, guides, ADRs, templates. |
| `15-agent-governance/` | AI-agent policies, instruction hierarchy, skills governance, validation. |

Full ownership rules: [README.md](./README.md#3-directory-ownership-standard).

**Current implemented platform:** `01-platform/main-api/` — ROOXEL Main API,
the single central backend of the ecosystem. Every other platform directory
is either absent or an empty skeleton; never describe one as implemented.

**Distinguish reality from plans.** Never describe an empty directory as an
implemented subsystem. Never reference a path, application, or skill that
does not exist. Clearly label planned capabilities as planned.

---

## 4. Technology Standards

### 4.1 Backend (mandatory)

- **Node.js ≥ 20**, **TypeScript**, **NestJS**, **Prisma**, **PostgreSQL**.
- **Redis** for caching where justified.
- **Fastify** as the mandatory NestJS HTTP adapter (Express is not the standard).
- **Jest** as the mandatory testing framework for all NestJS backends (Vitest is not the backend standard).
- Backend ports must start at **5000** (React frontends use 3000 range).
- **Each project owns its own configuration.** TypeScript, ESLint, Prettier,
  Jest, and build configuration live inside the project that uses them and
  are maintained independently. No shared TypeScript configuration package
  is introduced.
- HTTP request logging with ANSI-colored terminal output for every request.

**Go is not a ROOXEL backend standard for new APIs.** Do not introduce Go
unless an approved ADR authorizes it for a specific component.

### 4.2 Frontend (mandatory)

- **React** and **TypeScript**.
- Independently deployable applications under `05-frontend/<product>/<app>/`.
- Shared design system, components, themes, and utilities from
  `06-shared/frontend`.

### 4.3 Architecture style

**Modular Monolith is the ROOXEL backend standard.** It combines
Domain-Driven Design, Clean Architecture, SOLID, feature-based modular
organization, in-process event-driven communication, and API-first contracts.

A ROOXEL backend is a **single NestJS application** with clearly separated
domain modules under `src/modules/`.

Independent microservices are **not** the default and must not be created to
represent different business modules. Extracting a module into an independent
service requires an approved ADR that demonstrates genuine deployment
independence, scaling isolation, team autonomy, security boundaries, or
technology heterogeneity. See
[`14-documentation/rooxel-documentation/decisions/`](./14-documentation/rooxel-documentation/decisions/).

---

## 5. Architecture Preservation

The existing ROOXEL workspace structure is an approved baseline.

You MUST NOT, without explicit authorization:

- Rename repositories, applications, packages, or services.
- Delete or move existing directories.
- Replace approved technologies.
- Change repository boundaries.
- Introduce a different architectural pattern.
- Change public API or event contracts incompatibly.
- Remove existing functionality or tests.
- Rewrite existing modules without a clear task requirement.

Preserve existing code and extend it where possible. When a change requires
modifying existing behaviour, make the smallest safe change.

**Operational identifiers are state-bearing.** Docker Compose project names,
container names, volume names, network names, Redis key namespaces, and
database schema names may only be renamed with an approved migration plan.
Never rename them merely to make documentation look consistent.

---

## 6. Mandatory Engineering Principles (SOLID)

All code must follow:

- **Single Responsibility** — one cohesive responsibility per file, class,
  and module. This does not mean one trivial function per file; separate
  files by meaningful, independently testable behaviour.
- **Open/Closed** — extend behaviour through composition and abstraction
  rather than modifying stable code.
- **Liskov Substitution** — implementations must be substitutable for their
  abstractions without altering correctness.
- **Interface Segregation** — depend on narrow, purpose-specific interfaces.
- **Dependency Inversion** — high-level policy depends on abstractions;
  infrastructure implements them.

Also mandatory: separation of concerns, explicit module boundaries,
dependency injection, high cohesion and low coupling, secure-by-default
engineering, automated testing, and observability.

---

## 7. Backend Engineering Rules (NestJS)

### 7.1 Application structure

**Modular Monolith — the only approved backend layout:**

```text
<application>/
├── package.json
├── prisma.config.ts
├── tsconfig.json
├── nest-cli.json
├── eslint.config.mjs
├── src/
│   ├── main.ts             # single bootstrap
│   ├── app.module.ts       # single root module
│   ├── modules/            # one directory per domain module
│   ├── config/             # project-owned configuration
│   ├── common/
│   ├── health/
│   ├── logger/
│   └── infrastructure/     # Prisma, cache, messaging adapters
├── database/
│   ├── schema.prisma
│   ├── migrations/
│   └── seeders/
├── deploy/
│   ├── development/
│   └── production/
├── scripts/
└── test/
```

This is a reference architecture. **Do not create missing application
directories merely to match the example.** A microservice layout is never
introduced without an approved ADR (see §4.3).

### 7.2 Feature modules — Canonical Structure (MANDATORY)

Every feature module MUST follow this canonical directory structure. All
directories are required and must exist even when empty (use `.gitkeep` to
preserve them in Git).

```
src/modules/<feature-name>/
├── controllers/           # HTTP presentation layer (one per endpoint group)
│   ├── <action-name>/
│   │   └── <action-name>.controller.ts
│   └── .gitkeep
├── services/              # Application use cases (one per use case)
│   ├── <action-name>/
│   │   └── <action-name>.service.ts
│   └── .gitkeep
├── repositories/          # Database abstraction
│   ├── contracts/
│   │   └── <entity>.repository.ts
│   ├── prisma/
│   │   └── prisma-<entity>.repository.ts
│   └── .gitkeep
├── queries/               # Read operations (CQRS)
│   ├── <query-name>/
│   │   └── <query-name>.query.ts
│   └── .gitkeep
├── requests/              # Input validation contracts
│   ├── <action-name>/
│   │   └── <action-name>.request.ts
│   └── .gitkeep
├── resources/             # Output response contracts
│   ├── <resource-name>/
│   │   ├── <resource-name>.resource.ts
│   │   └── <resource-name>.resource.mapper.ts
│   └── .gitkeep
├── exceptions/            # Domain-specific exceptions
│   ├── <exception-name>.exception.ts
│   └── .gitkeep
├── routes/                # Route metadata
│   ├── <route-name>.route.ts
│   └── .gitkeep
├── events/                # Domain/integration events
│   ├── <event-name>.event.ts
│   └── .gitkeep
├── listeners/             # Event listeners
│   ├── <listener-name>/
│   │   └── <listener-name>.listener.ts
│   └── .gitkeep
├── jobs/                  # Background jobs
│   ├── <job-name>/
│   │   └── <job-name>.job.ts
│   └── .gitkeep
├── tests/                 # Unit and integration tests
│   ├── <action-name>/
│   │   ├── <action-name>.service.spec.ts
│   │   └── fixtures/
│   │       └── .gitkeep
│   └── .gitkeep
├── interfaces/            # Shared interfaces
│   └── .gitkeep
├── types/                 # Shared types
│   └── .gitkeep
├── constants/             # Module constants
│   └── .gitkeep
├── mappers/               # Data mappers
│   └── .gitkeep
├── <feature-name>.module.ts
└── README.md
```

**Mandatory Rules:**
- Every module MUST have all directories listed above.
- One controller per endpoint or cohesive endpoint group.
- One service per use case (not per entity).
- Repository contracts separate from Prisma implementation.
- Read queries separated from write operations.
- Request/Response contracts separate from database models.
- Domain exceptions in dedicated directory.
- Events, listeners, and jobs for async processing.
- Tests organized by use case.

**Prohibited:**
- Creating empty directories without `.gitkeep`.
- Placing all CRUD operations in a single service file.
- Placing all endpoints in a single controller file.
- Direct Prisma access in application services or controllers.
- Mixing read queries with write operations in services.
- Using Prisma model types directly in API responses.

### 7.3 Module boundaries and dependency rules

Dependency direction points inward: **Presentation → Application → Domain**.
Infrastructure implements interfaces defined by inner layers.

- Domain MUST NOT depend on NestJS, Prisma, Redis, HTTP, or
  infrastructure-specific libraries.
- Application services MUST NOT access Prisma directly.
- Controllers MUST NOT contain business logic or database queries.
- Repositories MUST NOT contain use-case orchestration.
- Infrastructure MUST implement application/domain ports.
- **A module exposes only its public surface**: exported providers,
  request/resource contracts, and events. Another module must never import
  a module's internal repositories, entities, or private types.
- Cross-module dependencies must be explicit and minimal.
- Circular dependencies are prohibited.
- Modules own their data logically. A module must never reach into another
  module's tables through a shared Prisma client shortcut.

### 7.4 File responsibilities

- Each HTTP endpoint has its own controller file.
- Each use case has its own service file.
- Each database operation has its own repository implementation file.
- Request and response contracts live in separate files.
- Each custom exception has its own file.
- Each event type has its own file.
- Each listener/handler and independently executable job has its own file.
- Tests are separated by responsibility.

### 7.5 Messaging Policy — No Direct Email or SMS (MANDATORY)

**No ROOXEL business application may directly send email or SMS.**

Examples of prohibited direct operations:
- Calling SMTP directly from a business service.
- Sending email through a third-party email provider directly.
- Calling an SMS provider API directly.
- Embedding email/SMS provider credentials in a business service.
- Sending messages directly from controllers.

Instead:
1. The business operation completes its appropriate application-level state
   change.
2. The application publishes a versioned messaging request event.
3. The dedicated ROOXEL Messaging service consumes the message and handles
   provider selection, templates, delivery, retries, and status tracking.

> **Current state:** the Messaging service is **planned, not implemented**.
> Inside the Modular Monolith, publish the intent through the application's
> own event infrastructure (`@nestjs/event-emitter`) and keep the payload a
> messaging *request*, never a delivery implementation.

Example event types:
```
messaging.email.requested.v1
messaging.sms.requested.v1
messaging.notification.requested.v1
```

Audit all applications for any direct email or SMS delivery code and correct
it without losing business functionality.

---

### 7.6 Versioning and Change Management (MANDATORY)

Every meaningful feature addition, feature modification, or architectural change must be reflected in the owning package's version and release history.

Use Semantic Versioning:
- PATCH: backward-compatible bug fixes and small internal corrections.
- MINOR: backward-compatible features and capabilities.
- MAJOR: breaking API, contract, or behavior changes.

Requirements:
1. Update the owning `package.json` version when a feature or meaningful change is completed.
2. Update `CHANGELOG.md`.
3. Update the owning project's README when capabilities, endpoints, configuration, or usage change.
4. Keep release history chronological.
5. Do not arbitrarily bump unrelated packages.
6. Do not modify the root version just because a child application changes.
7. Document breaking changes explicitly.
8. Ensure version information is consistent across package metadata and documentation.

---

### 7.7 Configuration Ownership for NestJS Backends

**Configuration is owned by the project that runs it.**

Each ROOXEL NestJS backend maintains its own `src/config/` directory inside
that application's repository. There is no shared configuration package and
no cross-project configuration inheritance.

**ROOXEL Main API (`01-platform/main-api/`) establishes the reference
configuration architecture** with these files:

```
src/config/
├── app.config.ts
├── backup-config.service.ts
├── backup.config.ts
├── cache-config.service.ts
├── cache.config.ts
├── config.module.ts
├── configuration.ts
├── database-config.service.ts
├── database.config.ts
├── database-url.util.ts
├── kafka.config.ts
├── load-env.ts
├── logging.config.ts
├── metrics.config.ts
├── minio.config.ts
├── pg-pool.util.ts
├── redis.config.ts
├── session.config.ts
├── swagger.config.ts
└── validation.schema.ts
```

New backends copy and adapt this structure **into their own repository**;
they never import it from another project.

**Configuration Rules:**

Agents MUST:
1. Keep `configuration.ts` as the single aggregation point for all configuration.
2. Validate environment variables at startup using the Joi schema.
3. Keep optional integrations (MinIO, Kafka, Backup, Metrics) disabled by default.
4. Never log secrets, credentials, or sensitive values.
5. Provide injectable config services (`*ConfigService`) for complex configuration.
6. Integrate configuration with the actual application (Prisma, Redis, Logger, Swagger, Health).
7. Update documentation when adding configuration concerns.
8. Add Jest tests for configuration utilities and services.

Agents MUST NOT:
- Access `process.env` randomly throughout the application.
- Create duplicate configuration systems.
- Introduce hardcoded credentials.
- Enable optional infrastructure without valid configuration.
- Silently disable an explicitly enabled integration when its configuration is invalid.
- Import configuration from another project or a shared configuration package.

#### Environment Variable Standards

- Use consistent naming: `SECTION_SUBSECTION_SETTING` (e.g., `DATABASE_MAX_CONNECTIONS`).
- No duplicate variables with different meanings.
- Validate required variables at startup.
- Validate optional integrations only when enabled.
- Safe defaults for non-sensitive development settings.
- No real secrets in `.env.example` files.
- Production fails clearly if required secrets missing.
- Error messages identify invalid variable names without revealing values.

---

## 8. Frontend Engineering Rules

- Application source lives in `src/`, organized by feature, not by
  component type alone.
- Keep components presentational where possible; push data fetching and
  mutation to an explicit API/integration layer.
- State management scope must be explicit: server state, shared UI state,
  and local state must not be conflated.
- Forms use a consistent validation approach shared through
  `06-shared/frontend`.
- Applications consume shared components, tokens, and themes through
  explicit package dependencies — **never by copying source files**.
- Products may extend the design system without forking its core.
- Themes: both light and dark must be supported through shared theme
  tokens.
- Internationalization is mandatory: Persian (fa-IR, RTL) and English
  (en, LTR). Layout must be direction-aware, not hardcoded.
- Accessibility targets WCAG 2.2 AA: semantic HTML, keyboard support,
  focus management, and screen-reader support.
- Frontend applications must never bypass backend authorization.

**Component ownership:**

1. **Shared components** — `06-shared/frontend`, reusable by all products.
2. **Product-specific components** — `05-frontend/<product>/`, reusable
   across that product's applications.
3. **Application-specific components** — `05-frontend/<product>/<app>/`,
   used by one application only.
4. **Feature-specific components** — inside a feature directory, used by one
   feature only.

Promote a component downward (feature → application → product → shared) only
when reuse is real and proven. Never hoist code speculatively.

---

## 9. Shared Resource Rules

`06-shared/` is the only sanctioned location for cross-application reusable
code.

- **`06-shared/backend`** — NestJS/TypeScript utilities, common
  abstractions, error handling, validation, logging, reusable infrastructure
  abstractions, shared testing utilities.
- **`06-shared/frontend`** — design tokens, colors, typography, spacing,
  radii, shadows, light/dark themes, UI/layout/form components, hooks,
  utilities, icons, accessibility, i18n, shared testing utilities, API
  client abstractions.

Rules:

- Shared packages expose intentional, documented public APIs.
- Shared packages MUST NOT import from applications.
- **Never move product-specific or application-specific business logic into
  a shared package.**
- Applications must not depend on another application's private source.
- **Shared configuration is not a shared package concern.** Build,
  compiler, lint, and format configuration belongs to each project.
- Shared package changes must be validated against every consuming
  application.

> **Current state:** `06-shared/backend` and `06-shared/frontend` contain
> empty package skeletons only. No shared package has been implemented.

---

## 10. Database and Prisma Rules

- The Modular Monolith owns exactly one PostgreSQL database.
- **No application may access another application's database directly.**
- Inside an application, Prisma access is restricted to the repository
  adapters under `src/modules/<module>/repositories/prisma/` and the shared
  `src/infrastructure/prisma/` service.
- Prisma schema definitions are organized by model.
- Migration ownership is **centralized at the application level**:

  ```text
  01-platform/main-api/database/
  ├── schema.prisma     # canonical schema
  ├── migrations/       # the ONE authoritative migration history
  └── seeders/
  ```

- `prisma migrate dev` (authoring) runs only from that `database/` context.
  The application applies migrations with `prisma migrate deploy`.
- **Migrations are versioned and immutable once applied. Never edit or
  delete an applied migration.**
- **Per-table migration architecture is MANDATORY:** every application table
  must have its own dedicated, independently identifiable Prisma migration
  directory. Never bundle unrelated table creation into one generic
  migration.
- Use transactions where atomicity is required.
- Never store secrets in source code.
- Never expose database implementation details through API contracts.

---

## 11. API, Contract and Event Rules

- API contracts must be explicit, versioned, and documented with OpenAPI.
- Validate all external input.
- Use consistent error and response envelopes.
- Keep transport DTOs separate from domain entities.
- Breaking API changes require explicit approval and a migration plan.
- Never silently change an existing public contract.
- Shared cross-application contracts belong in `07-contracts/` and must
  never create database coupling between applications.

**Event-driven rules:**

- Separate domain events from integration events.
- Use the transactional Outbox Pattern where a transaction must reliably
  produce an event.
- Use explicit, versioned event schemas.
- Consumers must be idempotent, with retries and dead-letter handling.
- Propagate correlation and causation identifiers.
- Do not publish events for meaningless internal operations.
- Do not create a job when synchronous execution is sufficient.
- Inside a Modular Monolith, prefer an in-process event over network
  communication between two modules of the same application.

---

## 12. Repository Safety

Mandatory rules for every agent:

- **Inspect before modifying.** Read the whole file and understand its
  purpose before editing it.
- **Preserve existing work.** Never delete code, files, or documentation
  without explicit approval.
- **Never overwrite a file blindly.** Prepare a revision that preserves
  valid existing content.
- **Never recreate an existing project.**
- **Never move directories** without impact analysis and approval.
- **Never modify unrelated modules.**
- **Never introduce unnecessary dependencies.**
- **Never expose secrets.**
- **Never perform destructive database operations.**
- **Never use `git reset --hard`.**
- **Never use `git clean`.**
- **Never run `docker compose down -v`.**
- **Never drop or truncate a database** without explicit authorization.
- **Never modify `rooxel-nestj-ms-old/`.** The historical backup is
  read-only reference material.
- **Always inspect Git status** before and after changes where a Git
  repository exists. The workspace root is not a Git repository; nested
  repositories are.
- **Always run relevant tests** after approved code changes.
- **Document architectural decisions** in an ADR.
- Use incremental implementation and prefer backward-compatible changes.
- Explain potentially breaking changes **before** executing them.

---

## 13. Naming and Code Quality

- Follow the existing conventions of the file and module you are changing.
- Prefer intention-revealing names over abbreviations.
- Use consistent file naming within a directory.
- Do not add abstractions, indirection, or dependencies without a concrete
  need.
- Keep functions cohesive; extract only when a responsibility is genuinely
  separate.
- Prefer explicit error handling over broad `catch`-and-ignore logic.
- Formatting and linting must pass before completion.

**Application naming:**

| Kind | Convention | Example |
|---|---|---|
| Application package name | kebab-case, unscoped | `rooxel-main-api` |
| Project display name | Title Case | `ROOXEL Main API` |
| NestJS module directory | kebab-case | `src/modules/identity/` |
| File name | kebab-case | `create-identity.service.ts` |
| Class name | PascalCase | `CreateIdentityService` |
| Env var | `SECTION_SUBSECTION_SETTING` | `DATABASE_MAX_CONNECTIONS` |

---

## 14. Testing

Every new behaviour must have appropriate tests.

Test layers: unit, integration, contract, end-to-end, performance where
required, security where required.

- The standard runner for new NestJS backend applications is **Jest**.
- The standard runner for new React frontend applications is **Vitest**.
- Tests must be deterministic and must not depend on production data or
  credentials.
- Never delete, weaken, skip, or disable tests merely to make a pipeline
  pass.
- Never claim tests passed unless they were actually executed.

---

## 15. Security

- Apply least privilege.
- Validate and normalize untrusted input.
- Enforce authentication and authorization at the appropriate boundaries.
- Never log passwords, tokens, secrets, or sensitive personal data.
- Use approved secret-management systems.
- Avoid unsafe deserialization and injection vulnerabilities.
- Apply rate limiting where appropriate.
- Security-sensitive changes require tests and review.
- Never implement cryptographic primitives manually.
- Never commit `.env` files or real credentials.

---

## 16. Documentation

Update relevant documentation when changing public APIs, event contracts,
database schemas, module boundaries, environment configuration, deployment
behaviour, security-sensitive functionality, or architecture decisions.

- Architecture changes require an ADR when they affect established
  decisions.
- Write in clear, concise, professional technical English.
- Do not duplicate application-specific documentation in central standards.
- Do not claim a document exists unless it exists.
- Verify every path, command, and anchor you reference.

---

## 17. Required Workflow

**Before coding:**

1. Read the applicable `AGENTS.md` files down the hierarchy.
2. Inspect the repository and the relevant modules.
3. Read relevant architecture documents and ADRs.
4. Identify the exact scope, dependencies, and contracts.
5. Prepare a concise implementation plan.

**During coding:**

1. Follow existing conventions.
2. Keep changes focused.
3. Add or update tests.
4. Avoid unrelated refactoring.
5. Preserve existing functionality.

**Before completion:**

1. Run formatting and lint checks.
2. Run type checks.
3. Run relevant tests.
4. Run architecture validation where available.
5. Review the final diff.
6. Update documentation.

---

## 18. Prohibited Behavior

Never:

- Invent requirements or architectural decisions.
- Silently change approved technologies.
- Add unnecessary abstractions.
- Introduce circular dependencies.
- Put multiple unrelated use cases in one service.
- Put multiple unrelated database operations in one repository.
- Access Prisma outside approved infrastructure.
- Hide errors with broad catch-and-ignore logic.
- Return success before a required operation is complete.
- Claim tests passed without actually running them.
- Claim a migration was applied without verifying it.
- Describe an empty directory as an implemented subsystem.
- Reference a nonexistent path, document, or skill.
- Introduce service discovery, gRPC, inter-service HTTP, or distributed
  deployment inside the Modular Monolith.

---

## 19. Completion Report

Every completed task must report:

- Summary of the implementation.
- Files created and files modified.
- Important design decisions.
- Database or contract changes.
- Tests and commands executed, with actual results.
- Security considerations.
- Known limitations.
- Any deviation from the standards and its justification.

If a requirement cannot be fulfilled safely, explain why and request
clarification instead of silently violating the architecture.

---

## 20. AI Agent and Skill Governance

### 20.1 General rules

All AI agents operating inside the ROOXEL workspace must follow this file
and all applicable lower-level instructions. Agent definitions and skills
provide execution procedures; they do not replace or override architecture,
engineering, security, or repository standards. No agent may weaken,
bypass, or silently override these instructions.

### 20.2 Skill discovery

Workspace-level reusable skills live in `.agents/skills/` **when that
directory exists**.

To discover skills:

1. Check whether `.agents/skills/` exists at the workspace root.
2. If it does, scan it for directories and read each `SKILL.md` frontmatter
   (`name`, `description`).
3. Load only the skills relevant to the current task.

The authoritative inventory is
[`15-agent-governance/skills-catalog/SKILL-REGISTRY.md`](./15-agent-governance/skills-catalog/SKILL-REGISTRY.md).
If the registry and the filesystem disagree, **the filesystem is correct** —
report the discrepancy.

Never assume a skill exists because a document mentions it. Never load every
available skill without a reason.

An entry in `skills-lock.json` is **not** an installed skill. Only
directories under `.agents/skills/` are discoverable; a lock entry records
provenance for an optional third-party skill and must not be loaded or
registered as active when the directory is absent. A skill directory whose
`SKILL.md` is empty is invalid and must not be loaded.

Each skill must have its own directory containing a `SKILL.md` with
purpose, activation description, required context, preconditions,
execution steps, stop conditions, validation requirements, completion
criteria, and report format. Skills must reference existing standards
rather than redefining them.

### 20.3 Agent responsibilities

- **Orchestrator** — task coordination and workflow control.
- **Architect** — architecture analysis and design proposals.
- **Developer** — implementation within approved scope.
- **Database** — database design and migration analysis.
- **QA** — test planning and execution.
- **Security** — security assessment.
- **Reviewer** — independent code review.
- **Documentation** — documentation maintenance.

Each agent must operate only within its assigned responsibility.

### 20.4 Write ownership

- The **Developer** is the primary owner of application source-code changes.
- The **Database Agent** may modify database-related files only when
  explicitly included in the approved task scope.
- The **Documentation Agent** may modify documentation files only when
  explicitly included in the approved task scope.
- **Architect, QA, Security, and Reviewer** agents are read-only by default.
- No two agents may concurrently edit the same files.

### 20.5 Task approval

An implementation plan must define the task objective, repository and
application, allowed scope, forbidden scope, responsible agents, required
skills, acceptance criteria, required tests, and approval requirements.

The user must approve changes that require architectural, technological,
destructive, or breaking-contract decisions.

### 20.6 Agent independence

QA, Security, and Reviewer agents must independently evaluate the
implementation. They must not treat the Developer's claims as verified
evidence; they must inspect actual source files, test outputs, and Git
diffs.

### 20.7 Failure and escalation

An agent must stop and report when:

- Required instructions are missing.
- Applicable instructions conflict.
- Task scope is unclear.
- Required approval is missing.
- The implementation would violate architecture.
- Existing user changes may be overwritten.
- A destructive action is required.
- A required validation cannot be performed safely.

### 20.8 Reporting

Each specialized agent must report work performed, files inspected, files
changed (if authorized), validation performed, actual results, findings, and
unresolved risks. The Orchestrator consolidates these into the final task
completion report.
