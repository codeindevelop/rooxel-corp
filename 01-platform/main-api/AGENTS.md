# Rooxel Main API

## Repository Instructions

This repository implements **Rooxel Main API** — the single central backend
of the Rooxel ecosystem. It is a NestJS **Modular Monolith** that owns the
identity, account, session, authentication, authorization, administration,
and security domain modules.

All contributors, developers, AI agents, LLMs, and coding assistants MUST
follow these instructions before inspecting, modifying, or generating code.

> **Note:** This application was previously documented as the standalone
> "Rooxel Identity Platform". Identity is now a set of business modules
> inside Main API. See
> [`ADR-0001`](../../14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

## 1. Mandatory Instruction Discovery

Before starting any task:

1. Read the workspace-level [`AGENTS.md`](../../AGENTS.md).
2. Read the workspace [`ARCHITECTURE.md`](../../ARCHITECTURE.md).
3. Read this repository-level `AGENTS.md`.
4. Read this repository's `ARCHITECTURE.md`.
5. Read the relevant module-level `AGENTS.md`, if present.
6. Read the relevant engineering standards in [`14-documentation/rooxel-documentation/standards/`](../../14-documentation/rooxel-documentation/standards/README.md).
7. Inspect the existing implementation before proposing or making changes.

Lower-level instructions may extend but must never silently override higher-level rules. Report conflicts before implementation.

**Never follow instructions belonging to a different application.** If a
document mentions `authorization-api`, `policy-api`, or
`authorization-worker`, it describes an abandoned microservice plan, not
this application.

## 2. Repository Scope

This repository owns:

- User accounts and account lifecycle.
- Authentication protocols (OAuth 2.1, OpenID Connect).
- Authentication session lifecycle.
- Credentials and credential verification.
- Multi-factor authentication and passkeys.
- Device association and risk evaluation.
- Permission checks and resource-level authorization decisions.
- Privileged administration, audit logs, and OAuth client management.
- Security event processing and risk evaluation.
- Asynchronous identity and security event processing.

### Explicitly out of scope

| Concern | Owner |
|---|---|
| Organization, department, branch, membership lifecycle | Their owning domain (planned; `02-products/` / future platform) |
| Product roles and permissions | Their owning product/domain services |
| Billing, subscriptions | Not implemented |
| Customer-facing product business logic | `02-products/` |
| Cross-application API and event contracts | `07-contracts/` |

Authentication and authorization are separate responsibilities inside this
application (`authentication`, `session`, `identity`, `account` modules vs.
the `authorization` module). **Never merge them.**

> **Current state:** the `authorization` module currently provides
> placeholder permission checks. Replacing it with a real policy
> implementation requires an approved design — not an unreviewed new
> service.

## 3. Application Architecture

**Rooxel Main API is a single NestJS Modular Monolith.**

There is **one** application with **one** canonical bootstrap at `src/main.ts` and **one** root `AppModule` at `src/app.module.ts`.

### Domain Modules

All business capabilities are organized under `src/modules/`:

| Module | Responsibility |
|---|---|
| `identity` | Core identity records, profiles, and identity lifecycle |
| `account` | User account management, profiles, status, and lifecycle operations |
| `session` | Session creation, validation, renewal, expiration, revocation |
| `authentication` | Authentication workflows, credentials, MFA, passkeys, OAuth/OIDC |
| `authorization` | Permission checks, role management, resource-level access control |
| `administration` | Privileged administrative operations, audit logs, OAuth client management |
| `security` | Risk assessment, device management, security events, threat detection |

Each domain module owns its relevant functionality. A module may contain:
```
src/modules/<domain>/
├── <domain>.module.ts
├── controllers/
├── services/
├── repositories/
├── dto/
├── interfaces/
├── entities/
├── policies/
├── exceptions/
└── ...
```

Use only the directories that are genuinely needed. Do not create empty directories or unnecessary layers.

## 4. Technology Standards

The approved baseline includes:

- NestJS and TypeScript.
- Node.js ≥ 20.
- PostgreSQL as the primary relational database.
- Prisma as the ORM.
- Redis for appropriate caching and session coordination.
- Apache Kafka as an **optional, disabled-by-default** integration (not required to run).
- **Fastify** as the mandatory NestJS HTTP adapter (Express is not the standard).
- **Jest** as the mandatory testing framework (Vitest is not the backend standard).
- Docker for packaging and deployment (Kubernetes/Helm/Traefik/Argo CD are planned).
- Backend ports starting at **5000** (Main API uses **5001**).
- **Project-owned configuration.** TypeScript, ESLint, Prettier, and Jest
  configuration live in this repository and are maintained here. There is no
  shared configuration package.
- HTTP request logging with ANSI-colored terminal output.

**Go is not a Rooxel backend standard.** Do not introduce it here without an approved ADR.

Do not introduce a new infrastructure dependency or replace an approved technology without documenting the proposal and obtaining the required architectural approval.

## 5. Architectural Boundaries

The following rules are mandatory:

- Each module owns its data logically; no module may directly access another module's database tables.
- Migration ownership is centralized at the application `database/` directory.
- Cross-module communication must use explicit contracts, exported providers, or application-level abstractions. Prefer in-process calls/events; never introduce HTTP or gRPC between two modules of this application.
- Authentication and authorization are separate responsibilities.
- Never implement cryptographic primitives manually; use reviewed protocol and cryptographic libraries.
- Never invent non-standard OAuth/OIDC behaviour.
- Never log tokens, authorization codes, credentials, or private keys.
- Signing keys are managed through approved secure infrastructure with rotation and `kid` handling.
- Deny by default when a required authorization condition cannot be established safely.
- **No direct email or SMS.** Publish a versioned messaging *request*
  event instead; the dedicated Rooxel Messaging service (planned) consumes
  it. See root `AGENTS.md` §7.5.

## 6. Code Organization

All features MUST be organized under:

`src/modules/`

### 6.1 Canonical Module Structure

Every domain module MUST follow this canonical structure:

```
src/modules/<domain>/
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
├── <domain>.module.ts
└── README.md
```

**Mandatory Rules:**
- Every module MUST have all directories listed above (use `.gitkeep` for empty directories)
- One controller per endpoint or cohesive endpoint group
- One service per use case (not per entity)
- Repository contracts separate from Prisma implementation
- Read queries separated from write operations
- Request/Response contracts separate from database models
- Domain exceptions in dedicated directory
- Events, listeners, and jobs for async processing
- Tests organized by use case

### 6.2 Module Creation Procedure

To add a new module or feature, follow this exact procedure:

1. **Inspect** existing module structure and domain ownership
2. **Create** the complete standard directory tree (see §6.1)
3. **Create** the module definition (`<domain>.module.ts`)
4. **Define** requests and input validation in `requests/`
5. **Define** resources and response mapping in `resources/`
6. **Define** repository contracts in `repositories/contracts/`
7. **Implement** repository adapters in `repositories/prisma/`
8. **Implement** query handlers in `queries/` for read operations
9. **Implement** one focused application service per state-changing use case in `services/`
10. **Implement** one focused controller per endpoint group in `controllers/`
11. **Define** domain exceptions in `exceptions/`
12. **Define** meaningful domain/integration events in `events/`
13. **Implement** event listeners in `listeners/`
14. **Implement** asynchronous jobs in `jobs/`
15. **Register** controllers, providers, repositories, listeners, and integrations in module
16. **Register** the module in `src/app.module.ts`
17. **Add** Jest tests for each implemented use case in `tests/`
18. **Update** API documentation (OpenAPI/Swagger)
19. **Update** module README
20. **Update** package version in `package.json`
21. **Update** CHANGELOG.md
22. **Run** validation: `npm run typecheck && npm run lint && npm run test && npm run build`

### 6.3 Coding Standards

Follow the centralized Rooxel coding standards:

- SOLID principles and meaningful single responsibility.
- One cohesive use case per service file.
- Separate files for meaningful database operations.
- Separate request and response contracts.
- Explicit validation and error handling.
- Clear separation of domain logic, application orchestration, and infrastructure.
- No unnecessary abstraction or file fragmentation.

Do not create files merely to satisfy a numerical interpretation of the one-responsibility rule. Do not create empty directories without `.gitkeep`.

## 7. Data and Persistence

- PostgreSQL is the primary persistent data store.
- Prisma is the approved ORM.
- Migration ownership is centralized at this repository's `database/` directory:

  ```text
  database/
  ├── schema.prisma     # canonical schema
  ├── migrations/       # the ONE authoritative migration history
  └── seeders/
  ```

- The application points its `prisma.config.ts` at that directory.
- `prisma migrate dev` runs only from the application `database/` context. The application applies migrations with `prisma migrate deploy`.
- **Migrations are immutable once applied.**
- **Per-table migration architecture is MANDATORY:** every application table — including tables that already existed before this architecture was established — must have its own dedicated, independently identifiable Prisma migration directory under `database/migrations/`.
- Current canonical migration set: **18 migrations (1 foundational + 17 per-table)**. See `database/MIGRATIONS.md` for complete inventory.
- When introducing a new Prisma model/table, create a dedicated migration directory for that table.
- Never bundle unrelated table creation into one generic migration.
- Never modify existing migration files.
- Keep Prisma models separate from domain entities; use repository abstractions.
- Never expose Prisma records through APIs.
- Redis must not silently become the durable source of truth for accounts, credentials, or sessions.

> **Current state:** Prisma schema exists at `database/schema.prisma`.
> Migrations and seeders are in `database/migrations/` and
> `database/seeders/`. Run `npm run prisma:generate` to generate the
> client. **Prisma 7:** the schema file carries no `url`; the CLI reads
> `datasource.url` from `prisma.config.ts`, which loads
> `deploy/<environment>/.env` when present.

## 8. Security Requirements

All implementations MUST consider:

- Strict client validation and exact redirect URI allowlisting.
- PKCE, state, and nonce validation.
- CSRF protection and secure cookie policies.
- Brute-force and abuse protection, and rate limiting.
- Token audience restriction, short lifetimes, and explicit algorithm allowlists.
- Key rotation and `kid` handling.
- Least-privilege access and security audit integration.
- Safe failure behaviour when dependencies are unavailable.

Never expose internal protocol errors, stack traces, database messages, or sensitive implementation details to clients.

## 9. Events and Background Processing

Background processing capabilities are integrated into the Modular Monolith:

- Event consumers and handlers live in the appropriate domain modules.
- The `security` module handles risk evaluation and threat detection.
- The `authentication` module handles async credential operations.
- The `administration` module handles audit event processing.

Requirements:

- Prefer **in-process events** (`@nestjs/event-emitter`) for communication
  between modules of this application.
- Assume at-least-once delivery unless a transport contract proves otherwise.
- Implement idempotent message handling.
- Use bounded retries and controlled dead-letter handling.
- Support graceful shutdown.
- Expose processing metrics and failures.
- Respect event ownership and versioned contracts.

Do not perform long-running background processing inside HTTP requests. Do not use events as a substitute for a synchronous call when protocol correctness requires an immediate result.

## 10. Testing Requirements

Changes must include appropriate tests:

- Unit tests for domain and protocol logic.
- Integration tests for persistence and infrastructure boundaries.
- Contract tests for external APIs and events.
- End-to-end tests for critical authentication flows (Authorization Code Flow with PKCE, refresh, key rotation).
- Security tests for privilege escalation, token misuse, and redirect-uri validation.
- Performance tests where the identity path is on a critical path.

Tests must be deterministic and must not depend on production data or credentials.

## 11. Documentation Requirements

Any change to module responsibilities, identity semantics, data ownership, APIs, events, or security behaviour MUST update the relevant documentation.

Architectural decisions that are not yet approved must be labelled as proposed or unresolved. Never represent an unresolved design as an established fact. Never describe an empty directory as an implemented subsystem.

## 12. Prohibited Actions

Without explicit approval, agents and contributors MUST NOT:

- Create a second NestJS application for capabilities that belong in this Modular Monolith.
- Introduce independently deployed microservices, service discovery, gRPC, or inter-service HTTP.
- Merge Identity and Authorization responsibilities.
- Introduce direct cross-module database access.
- Implement custom cryptographic algorithms.
- Store account lifecycle data owned by `account` module inside another module.
- Manage sessions outside the approved `session` module contract.
- Modify shared contracts incompatibly.
- Remove existing code or documentation merely to simplify a change.
- Store secrets, private keys, or credentials in source control.
- Reintroduce an `apps/` + `packages/` multi-application architecture without an approved ADR.
- Rename state-bearing Docker Compose project/container/volume/network names or Redis key namespaces without an approved migration plan.

## 13. Completion Requirements

Before reporting a task as complete:

1. Summarize the implementation and affected boundaries.
2. List files created or modified.
3. Report tests executed and their results.
4. Identify migration, API, event, and configuration changes.
5. Identify unresolved decisions and risks.
6. Confirm that relevant documentation has been updated.

All changes must comply with the applicable Rooxel engineering standards.

---

## 14. Deployment Architecture

### 14.1 Application-Owned Deployment

Rooxel Main API owns its complete deployment configuration under the `deploy/` directory:

```text
deploy/
├── development/
│   ├── compose.yaml             # Development environment orchestration
│   ├── .env.example             # Development environment template
│   ├── app/
│   │   ├── Dockerfile           # Development multi-stage Dockerfile
│   │   └── .dockerignore
│   ├── postgres/
│   │   └── compose.yaml         # Development PostgreSQL
│   └── redis/
│       └── compose.yaml         # Development Redis
└── production/
    ├── compose.yaml             # Production environment orchestration
    ├── .env.example             # Production environment template
    ├── app/
    │   ├── Dockerfile           # Production multi-stage Dockerfile
    │   └── .dockerignore
    ├── postgres/
    │   └── compose.yaml         # Production PostgreSQL
    └── redis/
        └── compose.yaml         # Production Redis
```

### 14.2 Development Workflow

The canonical development startup command is:

```bash
npm run dev:run
```

This script performs the following checks in order:

1. **Resolve Project Root** — Determines the actual project root using the script's location.
2. **Verify Docker CLI** — Checks that Docker CLI is installed and executable.
3. **Verify Docker Daemon** — Checks that Docker daemon is running using `docker info`.
4. **Verify Compose** — Checks that Docker Compose v2+ is available.
5. **Validate Environment File** — Checks whether `.env` exists; explains how to create from `.env.example` if not.
6. **Verify Dedicated Network** — Inspects/creates the development Docker network.
7. **Start Environment** — Runs `docker compose up -d --build` for the development environment.
8. **Report Status** — Shows container health, volumes, network, and useful commands.

**The Development launcher never starts Production services.**

### 14.3 Safe Development Shutdown

```bash
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env stop
```

Stopping preserves persistent volumes. **Never use `down -v`** for normal operation.

### 14.4 Environment Isolation

- Development and Production have completely separate directories, networks, volumes, and configurations.
- No shared containers, networks, or persistent volumes between environments.
- Development binds host ports to loopback (127.0.0.1) only.
- Production does not expose database or Redis ports to host.

### 14.5 Database Migration Ownership

- Prisma schema and migrations remain in the application `database/` directory.
- **No PostgreSQL initialization SQL scripts** in `docker-entrypoint-initdb.d/`.
- The application manages its schemas via Prisma migrations.
- Infrastructure only runs the database service.

### 14.6 Redis Usage

- Single Redis instance per environment for the entire application.
- ACL-based authentication with dedicated application user.
- Key namespace convention: `rooxel:identity:cache:...`, `rooxel:identity:session:...`, `rooxel:identity:rate-limit:...`
- Redis is not the authoritative store for accounts, credentials, or durable session records.

> **Note:** these operational identifiers (Docker project/container/volume/
> network names, Redis key namespaces) are **state-bearing** — renaming them
> requires an approved migration plan because existing volumes and cached
> data are keyed under them. Do not rename them merely for naming
> consistency.

### 14.7 Security Requirements

- No secrets baked into images.
- Production requires explicit secret values (no defaults).
- Non-root runtime user in production containers.
- Production images exclude development tooling and source maps.
- Healthchecks on all services.

### 14.8 Mandatory Rules for Future Applications

**This deployment convention is the default standard for all future Rooxel applications.**

Every Rooxel application MUST:

1. Own its deployment configuration under its own `deploy/` directory.
2. Provide separate `development/` and `production/` environment configurations.
3. Provide a unified root `deploy/compose.yaml` (or environment-specific compose files).
4. Organize deployment concerns into component directories (`app/`, `postgres/`, `redis/`, etc.) where applicable.
5. Keep application migrations in the application's `database/` directory — never move them into infrastructure.
6. Not create PostgreSQL initialization SQL scripts for application schema management.
7. Not share application-specific PostgreSQL or Redis instances across unrelated applications.
8. Preserve existing volumes and persistent data during deployments.
9. Never use destructive Docker or Git commands without explicit authorization.
10. Inspect existing configuration before modifying it.
11. Update README and ARCHITECTURE when deployment architecture changes.

Future applications should adapt component directories to their actual dependencies. For example, an application that does not need Redis must not create an empty Redis deployment merely to match the example structure.

### Standard Structure for Future Rooxel Applications

```text
<application-root>/
├── src/
│   ├── config/                 # MANDATORY: 20 configuration files
│   └── modules/
├── database/
│   ├── schema.prisma
│   ├── migrations/
│   └── seeders/
├── deploy/
│   ├── development/
│   │   ├── compose.yaml
│   │   ├── app/
│   │   ├── postgres/
│   │   └── redis/
│   └── production/
│       ├── compose.yaml
│       ├── app/
│       ├── postgres/
│       └── redis/
├── scripts/
├── package.json
├── README.md
├── ARCHITECTURE.md
└── AGENTS.md
```

---

## 15. Mandatory Configuration Architecture

**Rooxel Main API establishes the mandatory configuration architecture for ALL Rooxel NestJS backend applications.**

Configuration is owned by this project. There is no shared configuration
package; new backends copy and adapt this structure into their own
repository.

### 15.1 Required Configuration Files

Every Rooxel NestJS backend MUST contain the complete `src/config/` directory with these 21 files:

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
├── mailhog.config.ts
├── metrics.config.ts
├── minio.config.ts
├── pg-pool.util.ts
├── redis.config.ts
├── session.config.ts
├── swagger.config.ts
└── validation.schema.ts      # Joi validation schema used by load-env.ts
```

**All 21 files are mandatory. Do not rename, merge, or omit any.**

### 15.2 Configuration Rules for Agents

**Agents MUST:**

1. Create all 21 required files with meaningful implementations (not empty placeholders)
2. Use `configuration.ts` as the single aggregation point for all configuration
3. Validate environment variables at startup using Joi schema in `validation.schema.ts`
4. Keep optional integrations (MinIO, MailHog, Kafka, Backup, Metrics) disabled by default
5. Never log secrets, credentials, or sensitive values
6. Provide injectable config services (`*ConfigService`) for complex configuration
7. Integrate configuration with the actual application (Prisma, Redis, Logger, Swagger, Health)
8. Update documentation (README, ARCHITECTURE, AGENTS) when adding configuration concerns
9. Add Jest tests for configuration utilities and services

**Agents MUST NOT:**

- Replace the required files with a single `configuration.ts`
- Omit individual configuration files
- Create empty placeholder implementations
- Add configuration files without integrating them into the application
- Access `process.env` randomly throughout the application
- Create duplicate configuration systems
- Introduce hardcoded credentials
- Enable optional infrastructure without valid configuration
- Silently disable an explicitly enabled integration when its configuration is invalid
- Import configuration from another project or a shared configuration package

### 15.3 Configuration File Responsibilities

| File | Responsibility |
|------|----------------|
| `app.config.ts` | Application name, version, port, host, URLs, CORS, API prefix |
| `database.config.ts` | PostgreSQL URL, pool, schemas, SSL, connection limits |
| `database-config.service.ts` | Injectable typed access to database config |
| `database-url.util.ts` | Parse, build, redact, validate database URLs |
| `pg-pool.util.ts` | pg pool configs for workers, migrations, validation |
| `redis.config.ts` | Redis connection, namespaces, retry, TLS, key prefix |
| `cache.config.ts` | Cache TTL, backend, compression, namespaces |
| `cache-config.service.ts` | Injectable typed access to cache config |
| `session.config.ts` | Session expiration, cookies, Redis, remember-me |
| `kafka.config.ts` | Brokers, topics, producer/consumer, SASL/SSL, retry (optional, disabled by default) |
| `minio.config.ts` | Object storage endpoint, bucket, credentials, presigned URLs (optional) |
| `mailhog.config.ts` | MailHog SMTP/HTTP settings, email testing configuration (optional) |
| `logging.config.ts` | Log level, format, redaction, request logging, rotation |
| `metrics.config.ts` | Prometheus metrics, intervals, labels, buckets (optional) |
| `backup.config.ts` | Backup storage, schedule, retention, encryption (optional) |
| `backup-config.service.ts` | Injectable typed access to backup config |
| `swagger.config.ts` | OpenAPI title, tags, Bearer/OAuth2 auth, servers |
| `load-env.ts` | Centralized env loading, validation, safety |
| `configuration.ts` | Aggregates all configs, single source of truth |
| `config.module.ts` | Registers ConfigModule, exports config services |

### 15.4 Adding New Configuration Concerns

When adding a new configuration concern, agents MUST:

1. Create `<name>.config.ts` with `registerAs` and TypeScript interface
2. Create `<name>-config.service.ts` if injectable access needed
3. Add to `configuration.ts` aggregation with proper types
4. Add validation rules to `validation.schema.ts`
5. Register service in `config.module.ts` if needed
6. Update all relevant documentation (README, ARCHITECTURE, AGENTS)
7. Add Jest tests for the new configuration

### 15.5 Environment Variable Standards

- Use consistent naming: `SECTION_SUBSECTION_SETTING` (e.g., `DATABASE_MAX_CONNECTIONS`)
- No duplicate variables with different meanings
- Validate required variables at startup
- Validate optional integrations only when enabled
- Safe defaults for non-sensitive development settings
- No real secrets in `.env.example` files
- Production fails clearly if required secrets missing
- Error messages identify invalid variable names without revealing values

---

## 16. Postman Collection Versioning Rule

**Mandatory rule for all future coding agents working in this repository.**

Whenever creating, updating, or generating a Postman API collection for Rooxel Main API:

1. **First inspect the authoritative current application version.** The authoritative source is the `version` field in `package.json` (currently `1.3.1`). Do not rely on fallback defaults in configuration files, documentation, or memory.
2. **Create or use the exact matching directory under `postman/`.** For version `1.3.1`, the collection must be stored at:
   `postman/1.3.1/rooxel-main-api.postman_collection.json`
3. **Never use an arbitrary, generic, or guessed version directory.** Do not use `latest`, `current`, `v1`, `api-v1`, or any manually guessed version number. The directory name must match the actual application version exactly.
4. **Never overwrite historical version snapshots when the application version changes.** If the application version changes (for example from `1.3.1` to `1.3.2`), create a new directory (`postman/1.3.2/`) and leave the previous directory (`postman/1.3.1/`) and its collection intact as a version-specific snapshot.
5. **Document only real, implemented endpoints.** Inspect NestJS controllers, route prefixes, HTTP methods, guards, DTOs, and Swagger/OpenAPI configuration. Do not invent endpoints based on planned functionality, and do not assume every documented endpoint is implemented.
6. **Keep collection metadata consistent with the application version.** The collection `info.version` and description must identify the same application version as the directory.
7. **Follow the existing collection naming and organization conventions.** Collection name: `Rooxel Main API`. Use Postman Collection v2.1 schema. Configure collection-level Bearer auth using `{{accessToken}}`, with `noauth` for public endpoints. Use collection variables for `baseUrl`, tokens, and identifiers. Do not hardcode real credentials, secrets, or production tokens.

This rule applies to all Postman collections created or maintained for Rooxel Main API and is documented in both this `AGENTS.md` and `README.md`.
