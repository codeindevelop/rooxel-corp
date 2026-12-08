<div align="center">

# Rooxel

### Rooxel Main API

**The Central Backend of the Rooxel Ecosystem**

A core technology platform of Rooxel Global Technology Holding.

[Website](https://rooxel.com) · [Support](mailto:support@rooxel.com) · [Contact](mailto:hadi@rooxel.com)

<img src="https://skillicons.dev/icons?i=nestjs,ts,nodejs,postgres,prisma,redis,docker,prometheus,grafana,sentry&perline=6" alt="Rooxel Main API Technology Stack" />

</div>

---

## About Rooxel

**Rooxel** is a global technology holding company focused on designing, developing, owning, and operating software products, digital platforms, and technology services.

All products and software solutions developed within the Rooxel ecosystem are part of the Rooxel family and operate under the Rooxel brand architecture.

Official website: https://rooxel.com

## About Rooxel Main API

Rooxel Main API is the single central backend of the Rooxel ecosystem. It
provides a unified foundation for user accounts, authentication protocols,
authorization decisions, session management, asynchronous identity
processing, privileged administration, and security event processing.

It serves multiple independent Rooxel products and applications while
maintaining centralized standards and clearly separated domain ownership.

**Architecture**: Modular Monolith — a single NestJS application with clearly separated domain modules.

> **History:** this application was previously the standalone "Rooxel
> Identity Platform". Identity functionality is preserved as business
> modules inside Main API. See
> [`ADR-0001`](../../14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

## Domain Modules

| Module | Responsibility |
|---|---|
| **Identity** | Core identity records, profiles, and identity lifecycle |
| **Account** | User account management, profiles, status, and lifecycle operations |
| **Session** | Session creation, validation, renewal, expiration, revocation, device-associated sessions |
| **Authentication** | Authentication workflows, credentials, MFA, passkeys, OAuth 2.1/OIDC protocol |
| **Authorization** | Permission checks, role management, resource-level access control (currently a placeholder — see `ARCHITECTURE.md` §4.5) |
| **Administration** | Privileged administrative operations, audit logs, OAuth client management |
| **Security** | Risk assessment, device management, security events, threat detection |

## Architecture Principles

- Single NestJS application (Modular Monolith)
- Domain capabilities organized under `src/modules/`
- Modules have clear responsibilities and boundaries
- Modules must not directly access another module's internal implementation
- Cross-module communication uses explicit contracts, exported providers, or application-level abstractions
- Avoid circular dependencies
- Keep infrastructure concerns separate from business logic
- Keep database access behind appropriate module-owned repositories
- Use Dependency Injection
- Follow SOLID, high cohesion, and low coupling
- Preserve existing functionality
- Avoid unnecessary abstractions and premature microservice architecture
- Do not duplicate business logic
- Single Prisma client and canonical migration history
- Application startup does not depend on destructive database initialization

## Quick Start

### Development Environment

```bash
# From the main-api directory
cd 01-platform/main-api

# Copy environment template
cp deploy/development/.env.example deploy/development/.env

# Start development infrastructure (PostgreSQL + Redis + MailHog + MinIO)
npm run dev:run

# In a SEPARATE terminal, start Main API on host with hot reload
npm run start:dev
```

The `dev:run` script will:
1. Verify Docker CLI and daemon are available
2. Check Docker Compose v2+ is installed
3. Validate the `.env` file exists
4. Create the dedicated development Docker network
5. Start all infrastructure services via Docker Compose

> **Note:** Main API runs directly on the host (`npm run start:dev`) for optimal developer experience (hot reload, debugging). Infrastructure services run in Docker.

### Production Environment

```bash
# From the main-api directory
cd 01-platform/main-api

# Copy environment template
cp deploy/production/.env.example deploy/production/.env

# Edit .env with production secrets (REQUIRED - no defaults)
# Required: POSTGRES_PASSWORD, REDIS_PASSWORD, JWT_SECRET, JWT_REFRESH_SECRET, SESSION_SECRET, ADMIN_SECRET, OIDC_ISSUER_URL, KAFKA_BROKERS, APP_IMAGE_TAG

# Start production environment
docker compose -f deploy/production/compose.yaml --env-file deploy/production/.env up -d
```

## Deployment Architecture

Rooxel Main API owns its complete deployment configuration under the `deploy/` directory. This follows the application-wide principle: **every Rooxel application owns its deployment lifecycle and its required runtime dependencies.**

### Deployment Structure

```
deploy/
├── development/
│   ├── compose.yaml             # Development infrastructure orchestration (PostgreSQL, Redis, MailHog, MinIO + init)
│   ├── .env.example             # Development environment template
│   ├── .env                     # Development environment (copy from .env.example)
│   ├── app/
│   │   ├── Dockerfile           # Development multi-stage Dockerfile (for CI/reference only)
│   │   └── .dockerignore
│   ├── minio/
│   │   ├── buckets.json         # Bucket definitions
│   │   └── init-buckets.sh      # Bucket initialization script
│   └── README.md                # Development environment documentation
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

> **Note:** In development, the Main API runs directly on the host via `npm run start:dev` for optimal developer experience (hot reload, debugging). Only infrastructure services run in Docker. The `app/Dockerfile` is retained for CI and reference purposes.

### Services Started

**Development** (all ports bound to 127.0.0.1):
- `rooxel-main-api-postgres-dev` → 127.0.0.1:5432
- `rooxel-main-api-redis-dev` → 127.0.0.1:6379
- `rooxel-main-api-mailhog-dev` → SMTP: 127.0.0.1:1025, Web UI: http://localhost:8025
- `rooxel-main-api-minio-dev` → S3 API: 127.0.0.1:9000, Console: http://localhost:9001
- `rooxel-main-api-minio-init-dev` → Bucket initialization (runs once, exits)
- **Main API** → Runs on host via `npm run start:dev` → http://localhost:5001

**Production** (no host ports exposed - use reverse proxy):
- `rooxel-main-api-app-prod` (internal port 5001)
- `rooxel-main-api-postgres-prod` (internal port 5432)
- `rooxel-main-api-redis-prod` (internal port 6379)

> **Note:** Container, network, volume, and Redis key-namespace names now use
> the canonical `rooxel-main-api` naming.

### Environment Variables

**Development** (`deploy/development/.env.example`):
- Safe defaults for local development
- Copy to `.env` and modify as needed
- PostgreSQL and Redis exposed on loopback for host tools
- MailHog and MinIO configured with development defaults

**Production** (`deploy/production/.env.example`):
- **No defaults for secrets** — must be provided via secure secret management
- Required variables: `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `SESSION_SECRET`, `ADMIN_SECRET`, `OIDC_ISSUER_URL`, `KAFKA_BROKERS`, `APP_IMAGE_TAG`
- Production fails clearly if required secrets are missing
- No host port exposure for databases

### Infrastructure Components

#### PostgreSQL
- One instance per environment, shared by all modules via schemas:
  - `protocol` — OAuth clients, authorization codes, grants, tokens
  - `account` — User accounts, profiles, lifecycle
  - `session` — Session records
  - `admin` — Administrative workflow state
  - `worker` — Processing checkpoints, job state
  - `security` — Security events, devices
- Image: `postgres:16-alpine` (pinned)
- Persistent named volumes
- Healthcheck: `pg_isready`
- **No initialization SQL scripts** — schema managed by Prisma migrations in `database/`

#### Redis
- One instance per environment for the entire application
- Image: `redis:7-alpine` (pinned)
- ACL authentication with dedicated user
- Persistence: AOF + RDB snapshots
- Memory policy: `allkeys-lru`
- Key namespaces: `rooxel:identity:cache:*`, `rooxel:identity:session:*`, `rooxel:identity:rate-limit:*`
- **Not authoritative** for accounts, credentials, or durable sessions (PostgreSQL is)

#### MailHog (Development Only)
- **Purpose**: Local email testing — captures all outgoing SMTP emails for inspection
- Image: `mailhog/mailhog:v1.0.1`
- SMTP port: `1025` (for application to send emails)
- Web UI port: `8025` (for viewing captured emails)
- No persistent storage — emails stored in memory
- **No real email delivery** — all development emails captured locally
- **Integration**: Application connects via `MAILHOG_HOST=mailhog-dev`, `MAILHOG_SMTP_PORT=1025`

#### MinIO (Development Only)
- **Purpose**: S3-compatible object storage for local development
- Image: `minio/minio:RELEASE.2024-01-16T16-07-38Z`
- S3 API port: `9000`
- Console port: `9001` (Web UI for bucket management)
- Persistent named volume: `rooxel_main_api_development_minio_data`
- **Automatic bucket initialization**: Creates 7 buckets on startup via `minio-init-dev` service
- **Root credentials**: Configurable via `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`
- **Integration**: Application connects via `MINIO_ENDPOINT=minio-dev`, `MINIO_PORT=9000`

##### MinIO Bucket Definitions
Defined in `deploy/development/minio/buckets.json` (single source of truth):

| Bucket | Public Access | Purpose |
|--------|---------------|---------|
| `blog-bucket` | Private | Blog content assets |
| `training-bucket` | Private | Training materials |
| `auth-bucket` | Private | Authentication-related assets |
| `public-bucket` | **Public (download)** | Publicly accessible assets |
| `backup-bucket` | Private | Backup storage |
| `system-bucket` | Private | System-generated files |
| `support-bucket` | Private | Support attachments |

> **Only `public-bucket` allows anonymous download.** All other buckets require authenticated API access through the Main API.

##### MinIO Development Workflow
1. Start environment: `npm run dev:run` (automatically creates buckets)
2. Access Console: http://localhost:9001 (login with `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`)
3. Inspect buckets: Use Console or `mc` CLI
4. Application uses buckets via MinIO SDK with `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY`

#### Networks
- Development: `main-api-dev-network` (bridge)
- Production: `main-api-prod-network` (bridge)
- Service discovery via stable DNS names (`postgres-dev`, `redis-dev`, `mailhog-dev`, `minio-dev`, etc.)

#### Volumes
- Named persistent volumes per environment
- Development: `rooxel_main_api_development_postgres_data`, `rooxel_main_api_development_redis_data`, `rooxel_main_api_development_minio_data`
- Production: `rooxel_main_api_production_postgres_data`, `rooxel_main_api_production_redis_data`
- Application data volume for runtime data

### Common Operations

```bash
# Start development infrastructure (recommended)
npm run dev:run

# Or manually with Docker Compose
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development up -d

# Stop development infrastructure (preserves volumes)
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env stop

# Stop and remove development containers (preserves volumes)
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env down

# View logs for all infrastructure services
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development logs -f

# View logs for specific service
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development logs -f postgres-dev
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development logs -f redis-dev
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development logs -f mailhog-dev
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development logs -f minio-dev

# Restart a single infrastructure service
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development restart postgres-dev
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development restart redis-dev
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development restart mailhog-dev
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development restart minio-dev

# Check service health
docker compose -f deploy/development/compose.yaml --env-file deploy/development/.env --profile development ps

# Health check endpoint (after starting Main API)
curl http://localhost:5001/health

# Start Main API on host (separate terminal, after infrastructure is up)
npm run start:dev

# MailHog Web UI
open http://localhost:8025

# MinIO Console
open http://localhost:9001

# Production equivalents (replace development with production)
```

## Database Migrations

Migrations are owned by the application in `database/`:
```
database/
├── schema.prisma          # Canonical schema
├── migrations/            # THE ONE authoritative migration history
│   ├── migration_lock.toml
│   ├── 202612060001_create_schemas_and_extensions/
│   ├── 202612060002_create_identity_table/
│   ├── 202612060003_create_account_table/
│   ├── 202612060004_create_credential_table/
│   ├── 202612060005_create_mfa_secret_table/
│   ├── 202612060006_create_passkey_credential_table/
│   ├── 202612060007_create_passkey_challenge_table/
│   ├── 202612060008_create_password_reset_token_table/
│   ├── 202612060009_create_session_table/
│   ├── 202612060010_create_device_table/
│   ├── 202612060011_create_security_event_table/
│   ├── 202612060012_create_oauth_client_table/
│   ├── 202612060013_create_authorization_code_table/
│   ├── 202612060014_create_oauth_token_table/
│   ├── 202612060015_create_audit_log_table/
│   ├── 202612060016_create_processing_checkpoint_table/
│   ├── 202612060017_create_job_state_table/
│   └── 202612060018_create_outbox_event_table/
└── seeders/
```

**Per-table migration architecture is mandatory:** every application table — including tables that already existed before this architecture was established — must have its own dedicated, independently identifiable Prisma migration directory. See `database/MIGRATIONS.md` for complete migration rules, inventory, and reconciliation strategy.

Applications apply migrations at startup via `prisma migrate deploy` in their containers. Infrastructure never runs application migrations.

### Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Create a new migration (development only) - creates per-table migration
npm run prisma:migrate:dev

# Apply migrations (production)
npm run prisma:migrate:deploy

# Run seeders
npm run prisma:seed

# Open Prisma Studio
npm run prisma:studio
```

### Database Seeders

The application includes a comprehensive seeder system that creates default accounts from environment configuration:

- **Super Admin Seeder** (`database/seeders/super-admin/`): Creates the platform super administrator with `organization` account type (grants `platform_admin` role). Configured via `SUPER_ADMIN_*` environment variables.

- **Admin Seeder** (`database/seeders/admin/`): Creates an administrator account with `organization` account type (grants `admin` role). Enabled via `ADMIN_SEED_ENABLED` and configured via `ADMIN_*` environment variables.

- **Test User Seeder** (`database/seeders/test-user/`): Creates a regular test user with `personal` account type (standard user role). Enabled via `TEST_USER_SEED_ENABLED` and configured via `TEST_USER_*` environment variables. **Not created in production.**

- **Development Data Seeder** (`database/seeders/development/`): Creates additional test identities for development testing. Only runs in non-production environments.

All seeders read configuration from the centralized environment variables (`.env`), never hardcode credentials, use secure password hashing (bcrypt), and are idempotent (safe to run multiple times).

## Technology Stack

### Backend
- NestJS
- Fastify
- TypeScript
- Node.js ≥ 20

### Database and Data Access
- PostgreSQL
- Prisma ORM
- Redis

### Messaging
- In-process events (`@nestjs/event-emitter`) — implemented
- Apache Kafka — **optional, disabled by default** (not required to run)

### API and Identity Standards
- REST API
- OpenAPI
- OAuth 2.1
- OpenID Connect
- PKCE

### Infrastructure and Deployment
- Docker and Docker Compose — **implemented**
- Kubernetes, Traefik, Helm, Argo CD — **planned, not implemented**

### Observability
- Structured logging with ANSI-colored HTTP request logging — **implemented**
- OpenTelemetry instrumentation via `@nestjs/observe` — configured (requires external credentials)
- Prometheus metrics — configured, optional
- Grafana, Loki, Tempo, Sentry — **planned, not implemented**

### Testing
- Jest
- Integration Testing
- Contract Testing
- End-to-End Testing
- k6 Performance Testing

> The technologies listed above represent the approved architectural technology baseline. Individual modules may use only the subset required by their responsibilities. Actual implementation status must be verified against each module's dependencies and deployment configuration.

## Postman API Collection

A versioned Postman collection for Rooxel Main API is maintained in this repository:

```
postman/
└── 1.3.1/
    └── rooxel-main-api.postman_collection.json
```

### Where collections are stored

Postman collections are stored under `postman/<EXACT_CURRENT_APPLICATION_VERSION>/`, where the directory name matches the **exact current application version** declared in `package.json` (currently `1.3.1`).

### Version naming rule

- Inspect the authoritative current application version (`package.json` `version` field) before creating any collection.
- Create a directory under `postman/` using that exact version (for example `postman/1.3.1/`).
- Place the collection file inside that directory (`rooxel-main-api.postman_collection.json`).
- Each version directory is a version-specific API snapshot. Preserve all previous version directories and their collections.
- Never overwrite a historical version snapshot when the application version changes; create a new directory for the new version.
- Never use `latest`, `current`, `v1`, `api-v1`, or an arbitrary/guessed version number.

### Importing into Postman

1. Open Postman and select **Import**.
2. Choose **File** and select `postman/1.3.1/rooxel-main-api.postman_collection.json`.
3. Create (or select) a Postman environment and set the collection variables, in particular:
   - `baseUrl` — default `http://localhost:5001` (Main API development port).
   - `accessToken` / `refreshToken` — populated automatically after running **Sign In** or **Refresh Access Token**.
   - `identityId`, `accountId`, `sessionId`, `deviceId`, `credentialId`, `clientId`, `resetToken` — set as needed for path parameters.
4. Run **Sign In** first to obtain a Bearer JWT access token; most endpoints require `Authorization: Bearer <accessToken>`.

### What the collection covers

The collection for version `1.3.1` includes **65 implemented endpoints** organized into folders:

- **Health** — health, liveness, readiness (public)
- **Authentication** — sign-in, refresh, sign-out, password change/reset, MFA, passkeys/WebAuthn, OIDC discovery, JWKS
- **Identity** — create, get, update, delete, list identities
- **Accounts** — create, list, get, update, suspend, reactivate, close, delete
- **Sessions** — create, list, get, revoke, revoke-all, delete sessions
- **Authorization** — check permission, get permissions, get roles
- **Administration** — admin accounts, sessions, audit logs, OAuth clients
- **Security** — risk assessment, security events, devices, device sessions

Public endpoints require no authentication. All other endpoints use collection-level Bearer auth (`{{accessToken}}`). Destructive operations (delete, suspend, close, revoke, rotate secret) are marked in their descriptions.

### Permanent convention

Every new Postman collection must be created inside `postman/<EXACT_CURRENT_APPLICATION_VERSION>/`. Historical version collections remain preserved as version-specific snapshots. The authoritative version source is `package.json`; do not modify version numbers to simplify collection creation.

## Configuration Architecture

Rooxel Main API implements a comprehensive, standardized configuration architecture that is mandatory for all Rooxel NestJS backend applications. Configuration is owned by this project; there is no shared configuration package.

### Configuration Directory Structure

```text
src/config/
├── app.config.ts              # Application-level settings (name, version, port, URLs, CORS)
├── backup-config.service.ts   # Backup configuration service (injectable)
├── backup.config.ts           # Backup settings (storage, schedule, retention, encryption)
├── cache-config.service.ts    # Cache configuration service (injectable)
├── cache.config.ts            # Cache settings (store, prefix, serialization, file path)
├── config.module.ts           # NestJS configuration module (global, exports services)
├── configuration.ts           # Centralized configuration aggregation (single source of truth)
├── database-config.service.ts # Database configuration service (injectable)
├── database.config.ts         # PostgreSQL settings (URL, pool, schemas, SSL)
├── database-url.util.ts       # Reusable database URL utilities (parse, build, redact)
├── email-config.service.ts    # Email/SMTP configuration service (injectable)
├── email.config.ts            # Email/SMTP settings (host, port, auth, from address)
├── kafka.config.ts            # Kafka settings (brokers, topics, producer/consumer, SASL/SSL)
├── load-env.ts                # Centralized environment loading (priority, validation, safety)
├── logging-config.service.ts  # Logging configuration service (injectable)
├── logging.config.ts          # Logging settings (level, format, redaction, rotation, correlation IDs)
├── mailhog.config.ts          # MailHog settings (SMTP, HTTP, credentials)
├── metrics.config.ts          # Metrics settings (Prometheus, intervals, labels, buckets)
├── minio.config.ts            # MinIO/S3 settings (endpoint, buckets, credentials, presigned URLs)
├── pg-pool.util.ts            # PostgreSQL pool utilities (worker, migration, validation)
├── redis-config.service.ts    # Redis configuration service (injectable)
├── redis.config.ts            # Redis settings (connection, namespaces, retry, TLS, cache DB)
├── session.config.ts          # Session settings (expiration, cookies, Redis, remember-me)
├── swagger.config.ts          # Swagger/OpenAPI settings (title, tags, auth, servers)
└── validation.schema.ts       # Joi validation schema used by load-env.ts
```

### Configuration Principles

1. **Separation of Concerns**: Each configuration file has a single, clear responsibility
2. **Centralized Aggregation**: `configuration.ts` is the single source of truth
3. **Type Safety**: All configuration is strongly typed with TypeScript interfaces
4. **Environment Validation**: Joi schema validates all variables at startup
5. **Optional Integrations**: MinIO, Kafka, Backup, Metrics are safely disabled by default
6. **Secret Protection**: Credentials never logged; redacted in debug output
7. **Structured Access**: Configuration services provide injectable, typed access

### Environment Loading Priority

1. Process environment variables (highest priority)
2. `.env.local` (local overrides, not committed)
3. `.env` (environment-specific, committed to deploy/)
4. `.env.example` (template only, never loaded directly)

### Accessing Configuration

```typescript
// Via ConfigService (structured)
const appConfig = configService.get('app');
const dbConfig = configService.get('database');
const emailConfig = configService.get('email');
const redisConfig = configService.get('redis');
const loggingConfig = configService.get('logging');
const cacheConfig = configService.get('cache');

// Via injectable services (recommended for complex config)
constructor(
  private readonly databaseConfig: DatabaseConfigService,
  private readonly cacheConfig: CacheConfigService,
  private readonly backupConfig: BackupConfigService,
  private readonly emailConfig: EmailConfigService,
  private readonly redisConfig: RedisConfigService,
  private readonly loggingConfig: LoggingConfigService,
) {}
```

### Required Environment Variables

See `deploy/development/.env.example` and `deploy/production/.env.example` for complete lists.

**Critical Production Secrets (no defaults)**:
- `POSTGRES_PASSWORD`, `REDIS_PASSWORD`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`
- `SESSION_SECRET`, `ADMIN_SECRET`
- `OIDC_ISSUER_URL`, `KAFKA_BROKERS`

## Repository Structure

```text
main-api/
├── README.md
├── AGENTS.md            # Application-level instructions
├── ARCHITECTURE.md      # Application architecture and boundaries
├── CHANGELOG.md
├── .gitignore
├── package.json         # Canonical package manifest
├── tsconfig.json
├── nest-cli.json
├── eslint.config.mjs
├── prisma.config.ts     # Prisma configuration
├── src/
│   ├── main.ts                 # Application bootstrap
│   ├── app.module.ts           # Root application module
│   ├── config/                 # Configuration (21 files, incl. validation schema)
│   │   └── __tests__/          # Configuration unit tests
│   ├── health/                 # Health checks
│   ├── logger/                 # Logging
│   ├── infrastructure/         # Prisma, Redis, Kafka adapters
│   ├── common/                 # Shared utilities
│   └── modules/                # Domain modules
│       ├── identity/
│       ├── account/
│       ├── session/
│       ├── authentication/
│       ├── authorization/
│       ├── administration/
│       └── security/
├── database/
│   ├── schema.prisma     # Canonical schema
│   ├── migrations/       # Canonical migration history
│   └── seeders/
├── deploy/
│   ├── development/      # Development environment
│   │   ├── mailhog/      # MailHog email testing
│   │   └── minio/        # MinIO object storage
│   └── production/       # Production environment
├── scripts/
│   └── dev-run.mjs       # Development launcher
└── test/                 # Application-level tests
```

## Engineering Standards

All modules must comply with the Rooxel engineering standards.

Every developer and AI coding agent must read the applicable `AGENTS.md` files before modifying this repository.

The instruction hierarchy is:

1. Workspace-level instructions.
2. Repository-level instructions.
3. Application-level instructions (this application).
4. Feature/module-level instructions.

Lower-level instructions may add details but must not silently override higher-level architectural requirements.

## Security

Rooxel Main API follows established security standards, including:

- OAuth 2.1 and OpenID Connect.
- Secure authentication and token handling.
- Multi-factor authentication.
- WebAuthn and Passkeys support.
- Least-privilege authorization.
- Resource-level access control.
- Secure session lifecycle management.
- Secrets management.
- Auditability of sensitive operations.
- Encryption in transit and at rest where applicable.
- Dependency vulnerability management.

Custom cryptographic protocols are prohibited. Established, reviewed cryptographic libraries and standards must be used.

## Data Ownership

Each module is the authoritative owner of its own data within the shared database.

No module may directly query or modify another module's database tables.

Cross-module communication must use approved APIs or versioned events.

## Ownership and Intellectual Property

Rooxel Main API is a proprietary software application owned by Rooxel.

All associated source code, architecture, designs, documentation, technical specifications, and other intellectual property are reserved to Rooxel, unless a separate written agreement explicitly states otherwise.

## License

**Proprietary & Confidential — All Rights Reserved**

Copyright © 2026 Rooxel.

This software is exclusively owned by Rooxel.

No public license or unrestricted right to use, copy, modify, distribute, publish, sublicense, or commercially exploit this software is granted.

Unauthorized reproduction, redistribution, modification, publication, or use without prior written authorization from Rooxel is prohibited, subject to applicable law.

Access to this repository does not constitute a license or transfer of intellectual property rights.

For licensing and permissions:

support@rooxel.com

## Company Information

**Rooxel — Global Technology Holding**

Founder, CEO, Co-Founder & Senior Software Engineer:

**Hadi Mousavi**

Email: [hadi@rooxel.com](mailto:hadi@rooxel.com)

Website: [https://rooxel.com](https://rooxel.com)

Support: [support@rooxel.com](mailto:support@rooxel.com)

---

<div align="center">

**Designed, developed and owned by Rooxel**

https://rooxel.com

</div>