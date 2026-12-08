# Rooxel Main API — Application Architecture

Version: 3.0
Status: Baseline (Modular Monolith architecture implemented)
Scope: `01-platform/main-api/`

> **Note:** This application was previously the standalone "Rooxel Identity
> Platform". Identity is now a set of business modules inside Rooxel Main
> API, the single central backend of the ecosystem. The previous
> multi-application architecture (5 separate NestJS applications) was
> consolidated into a single NestJS application with domain modules. See
> [`ADR-0001`](../../14-documentation/rooxel-documentation/decisions/ADR-0001-modular-monolith-backend-architecture.md).

---

## 1. Overview

Rooxel Main API is the central backend of the Rooxel ecosystem. It provides
a unified foundation for user accounts, authentication protocols,
authorization decisions, session management, asynchronous identity
processing, privileged administration, and security event processing.

It serves multiple independent Rooxel products and applications while
maintaining centralized identity standards and clearly separated domain
ownership.

This document describes the **application architecture**. Module-specific designs are documented in each module's own documentation.

## 2. Responsibilities

The application owns:

- User accounts, profiles, status, and lifecycle.
- Authentication protocols: OAuth 2.1 and OpenID Connect.
- Authentication session lifecycle.
- Credentials and credential verification.
- Multi-factor authentication and passkeys.
- Device association and risk evaluation.
- Privileged identity administration.
- Asynchronous identity event processing.

### Explicitly out of scope

| Concern | Owner |
|---|---|
| Organization, department, branch, membership lifecycle | Their owning domain (not implemented) |
| Product roles and permissions | Their owning product/domain services |
| Billing, subscriptions | Not implemented |
| Customer-facing product business logic | `02-products/` |
| Cross-application API and event contracts | `07-contracts/` |

> **Note:** a separate `rooxel-access-control` platform and `rooxel-billing`
> platform were part of an abandoned microservices-first plan; neither
> exists in this workspace. Authorization decisions currently live in the
> `authorization` module of this application (placeholder implementation).

Identity represents the person/account. Organization membership, employment, product roles, and permissions are separate concepts; the same person may have multiple relationships with Rooxel and customer organizations.

**Authentication and authorization are separate responsibilities and must never be merged.**

## 3. Modular Monolith Architecture

Rooxel Main API is implemented as a **Modular Monolith** — a single NestJS application with clearly separated domain modules.

### Why Modular Monolith?

- **Operational simplicity**: One application to deploy, monitor, and scale.
- **Strong domain boundaries**: Modules enforce clear ownership and encapsulation.
- **Future extraction path**: Modules can be extracted into independent services when genuinely required (deployment independence, scaling isolation, team autonomy, security boundaries) — with an approved ADR.
- **No premature microservices**: Avoids distributed system complexity (network latency, eventual consistency, distributed tracing, deployment orchestration) when not needed.
- **Shared infrastructure**: Single PostgreSQL and Redis deployment for the entire application.

### Application Structure

```
src/
├── main.ts                    # Single bootstrap entry point
├── app.module.ts              # Root application module
├── config/                    # Configuration management
├── health/                    # Health checks (liveness/readiness)
├── logger/                    # Structured logging
├── infrastructure/            # Prisma, Redis, Kafka adapters
├── common/                    # Shared utilities, guards, interceptors
└── modules/                   # Domain modules
    ├── identity/              # Core identity records
    ├── account/               # Account lifecycle & profiles
    ├── session/               # Session management
    ├── authentication/        # Auth workflows, MFA, passkeys, OAuth/OIDC
    ├── authorization/         # Permission checks, RBAC integration
    ├── administration/        # Admin operations, audit, OAuth clients
    └── security/              # Risk, devices, threat detection
```

## 4. Domain Modules

### 4.1 Identity Module (`src/modules/identity/`)

**Responsibility**: Core identity records, profiles, and identity lifecycle.

- Identity CRUD operations
- Email/username uniqueness
- Identity status management (pending, active, suspended, closed)
- Email/phone verification tracking
- MFA enablement status

### 4.2 Account Module (`src/modules/account/`)

**Responsibility**: User account management, profiles, status, and lifecycle operations.

- Account CRUD operations
- Account lifecycle: create, activate, suspend, reactivate, close
- Profile attributes (given name, family name, avatar, bio, company, job title)
- Suspension/reactivation with reason tracking
- Account closure with data retention policy
- Audit integration for lifecycle events

### 4.3 Session Module (`src/modules/session/`)

**Responsibility**: Session creation, validation, renewal, expiration, revocation, device-associated sessions.

- Session CRUD operations
- Session lifecycle: create, validate, expire, revoke
- Device tracking (fingerprint, user agent, IP, location)
- Concurrent session policies
- Revocation by device, account, or admin action
- Redis-accelerated lookups with PostgreSQL durability

### 4.4 Authentication Module (`src/modules/authentication/`)

**Responsibility**: Authentication workflows, credentials, MFA, passkeys, OAuth 2.1/OIDC protocol.

- Credential management (password hashing, verification, rotation)
- Multi-factor authentication (TOTP, recovery codes)
- Passkeys / WebAuthn (registration, authentication, management)
- Password reset flows
- OAuth 2.1 / OIDC protocol endpoints
- Token issuance (access, ID, refresh)
- JWKS publication
- Discovery metadata

### 4.5 Authorization Module (`src/modules/authorization/`)

**Responsibility**: Permission checks, role management, resource-level access control.

- Permission verification
- Role assignment and validation
- Resource-level access decisions

> **Current state:** this module contains a **placeholder** implementation
> (admin accounts receive all permissions). Replacing it with a real policy
> implementation requires an approved design.

### 4.6 Administration Module (`src/modules/administration/`)

**Responsibility**: Privileged administrative operations, audit logs, OAuth client management.

- Administrative account operations (suspend, reactivate, close, password reset)
- Session revocation (single, all, by device)
- Audit log querying and export
- OAuth client lifecycle (create, update, rotate secret, delete)
- Security policy configuration

### 4.7 Security Module (`src/modules/security/`)

**Responsibility**: Risk assessment, device management, security events, threat detection.

- Risk scoring for authentication and sensitive actions
- Device registration, tracking, and revocation
- Security event logging (failed sign-ins, suspicious activity, admin actions)
- Threat detection (credential stuffing, impossible travel, etc.)

## 5. Module Boundaries

### Mandatory Rules

- Each module owns its data logically; no module may directly access another module's database tables.
- Modules communicate through:
  - **Exported providers** (services) for synchronous operations
  - **Explicit contracts** (DTOs, interfaces) for cross-module calls
  - **Application-level abstractions** for shared infrastructure
  - **Versioned events** for asynchronous communication
- Circular dependencies are prohibited.
- Dependency direction: **Presentation → Application → Domain**. Infrastructure implements interfaces defined by inner layers.

### Cross-Module Communication Examples

| From | To | Method |
|---|---|---|
| `authentication` | `account` | `AccountService` (verify account exists, get profile) |
| `authentication` | `session` | `SessionService` (create session on sign-in) |
| `administration` | `account` | `AdminAccountService` (suspend/reactivate/close) |
| `administration` | `session` | `AdminSessionService` (revoke sessions) |
| `security` | `session` | `SessionService` (revoke on risk detection) |
| `session` | `account` | `AccountService` (verify account status) |

## 6. Protocol and Token Rules

- Use standards-compliant OAuth 2.1 and OIDC behaviour.
- Use Authorization Code Flow with PKCE for applicable browser and mobile clients.
- Do **not** implement the implicit flow.
- Do **not** implement the resource-owner password credentials flow.
- Validate redirect URIs exactly according to client registration policy.
- Validate issuer, audience, nonce, state, PKCE, expiration, and required protocol parameters.
- Access tokens must be audience-restricted and short-lived according to approved policy.
- ID tokens are intended for OIDC clients, not general API access.
- Token signing algorithms must be explicitly allowlisted.
- Support key rotation and `kid` handling; never hardcode signing keys.

## 7. Communication and Event Processing

### Synchronous

Use synchronous APIs when protocol correctness requires an immediate result — for example token exchange and session validation. Define timeout, retry, and failure behaviour for every remote dependency.

### Asynchronous

Background processing is handled within the Modular Monolith:

- Event handlers live in the appropriate domain modules.
- Use the transactional Outbox Pattern where a transaction must reliably produce an event.
- Consumers must be idempotent, with retries and dead-letter handling.
- Propagate correlation and causation identifiers.
- Do not publish events for meaningless internal operations.
- Do not create a job when synchronous execution is sufficient.

### Contract ownership

Shared cross-application contracts belong in `07-contracts/` and must never introduce database coupling between applications. Application-scoped contracts belong in this repository's domain modules.

## 8. Data Ownership and Persistence

- This application owns its PostgreSQL database exclusively.
- Migrations and seeders are centralized at `database/`.
- The application points its `prisma.config.ts` at that directory.
- `prisma migrate dev` runs only from the `database/` context; the application applies migrations with `prisma migrate deploy`.
- **Migrations are immutable once applied.**
- **Per-table migration architecture is mandatory:** every application table — including tables that already existed before this architecture was established — must have its own dedicated, independently identifiable Prisma migration directory.
- Keep Prisma models separate from domain entities; use repository abstractions.
- Never expose Prisma records through APIs.
- Redis must not silently become the durable source of truth for accounts, credentials, or sessions.
- Cache invalidation and session consistency must be explicitly addressed.

### Database Schema Organization

Single PostgreSQL instance with per-module schemas:

| Schema | Owner Module | Contents |
|---|---|---|
| `protocol` | `authentication` | OAuth clients, auth codes, grants, tokens |
| `account` | `identity`, `account` | Identities, accounts, credentials, MFA, passkeys |
| `session` | `session` | Sessions |
| `admin` | `administration` | Admin workflow state, audit logs |
| `security` | `security` | Devices, security events, risk data |
| `worker` | (background) | Processing checkpoints, job state, outbox |

### Per-Table Migration Architecture

**MANDATORY:** Every application table must have its own dedicated Prisma migration directory under `database/migrations/`.

Current canonical migration set (18 migrations: 1 foundational + 17 per-table):

| # | Migration Directory | Table | Schema |
|---|---|---|---|
| 1 | `202612060001_create_schemas_and_extensions` | (foundational: schemas, extensions, trigger functions) | — |
| 2 | `202612060002_create_identity_table` | identity | account |
| 3 | `202612060003_create_account_table` | account | account |
| 4 | `202612060004_create_credential_table` | credential | account |
| 5 | `202612060005_create_mfa_secret_table` | mfa_secret | account |
| 6 | `202612060006_create_passkey_credential_table` | passkey_credential | account |
| 7 | `202612060007_create_passkey_challenge_table` | passkey_challenge | account |
| 8 | `202612060008_create_password_reset_token_table` | password_reset_token | account |
| 9 | `202612060009_create_session_table` | session | session |
| 10 | `202612060010_create_device_table` | device | security |
| 11 | `202612060011_create_security_event_table` | security_event | security |
| 12 | `202612060012_create_oauth_client_table` | oauth_client | protocol |
| 13 | `202612060013_create_authorization_code_table` | authorization_code | protocol |
| 14 | `202612060014_create_oauth_token_table` | oauth_token | protocol |
| 15 | `202612060015_create_audit_log_table` | audit_log | admin |
| 16 | `202612060016_create_processing_checkpoint_table` | processing_checkpoint | worker |
| 17 | `202612060017_create_job_state_table` | job_state | worker |
| 18 | `202612060018_create_outbox_event_table` | outbox_event | worker |

**Rules for Future Development:**
- When introducing a new Prisma model/table, create a dedicated migration directory for that table
- Never bundle unrelated table creation into one generic migration
- Migration naming: `YYYYMMDDNNNN_create_<table_name>_table`
- Foreign key dependencies must be satisfied by migration ordering
- See `database/MIGRATIONS.md` for complete migration rules, inventory, and reconciliation strategy

## 9. Implementation Status

| Area | Status |
|---|---|
| Modular Monolith application | Implemented |
| Domain modules (7) | Implemented with core CRUD |
| Prisma schema | Implemented at `database/schema.prisma` |
| Migrations | `database/migrations/` — **implemented** (18 directories: 1 foundational + 17 per-table) |
| Seeders | `database/seeders/` (implemented) |
| Development deployment | `deploy/development/` (implemented) |
| Production deployment | `deploy/production/` (implemented) |
| Development launcher | `scripts/dev-run.mjs` (implemented) |
| Health checks | Implemented (liveness/readiness) |
| Structured logging | Implemented (with HTTP request logging) |
| HTTP request logging | Implemented (ANSI-colored terminal output) |
| OpenTelemetry instrumentation | Via `@nestjs/observe` (requires external credentials) |
| HTTP Adapter | **Fastify** (mandatory, Express prohibited) |
| Testing Framework | **Jest** (mandatory, Vitest prohibited for backend) |
| Tooling configuration | **Project-owned** (`tsconfig.json`, `eslint.config.mjs`, `.prettierrc`, `jest` config in this repository) |
| Backend Port | **5001** (per Rooxel port allocation policy starting at 5000) |

## 10. Mandatory Engineering Standards

### 10.1 HTTP Adapter

**Fastify is the mandatory NestJS HTTP adapter.** Express must not be used.

```typescript
// src/main.ts
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';

const app = await NestFactory.create<NestFastifyApplication>(
  AppModule,
  new FastifyAdapter(),
);
```

### 10.2 Testing Framework

**Jest is the mandatory testing framework for all Rooxel NestJS backends.** Vitest must not be used for backend testing.

### 10.3 Backend Port Allocation

All Rooxel backend applications must use ports starting at 5000.
- React frontend development servers commonly use the 3000 range.
- Backend APIs must use ports starting at 5000.
- Identity Modular Monolith uses **port 5001**.

### 10.4 Project-Owned Tooling

TypeScript, ESLint, Prettier, and Jest configuration are **owned by this
project** and live in this repository (`tsconfig.json`,
`eslint.config.mjs`, `.prettierrc`, Jest configuration in `package.json`).

There is **no shared configuration package**. New backends copy and adapt
this configuration into their own repository; they never import it from
another project.

### 10.5 HTTP Request Logging

Every backend HTTP request must produce a visible terminal log:

```typescript
// src/logger/request-logger.middleware.ts
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const startTime = Date.now();
    const requestId = request.headers['x-request-id'] as string || this.generateRequestId();

    response.on('finish', () => {
      const responseTime = Date.now() - startTime;
      this.logger.logHttpRequest({
        method: request.method,
        url: this.sanitizeUrl(request.url),
        statusCode: response.statusCode,
        responseTime,
        ip: this.getClientIp(request),
        requestId,
      });
    });

    next();
  }
}
```

**Log Output Format:**
```
GET /api/v1/identity 200 45ms - 127.0.0.1 [req_1234567890_abc123]
POST /api/v1/identity 201 120ms - 127.0.0.1 [req_1234567890_def456]
```

**Method Colors:** GET=Green, POST=Blue, PUT/PATCH=Yellow, DELETE=Red
**Status Colors:** 2xx=Green, 3xx=Cyan, 4xx=Yellow, 5xx=Red

### 10.6 Security

Never log:
- Passwords
- Authorization headers
- Cookies
- Access/refresh tokens
- API keys
- Sensitive personal information

Query strings must be sanitized or excluded.

---

## 11. Open Decisions and Change Policy

### 11.1 Open Decisions

The following require an ADR before implementation:

1. Data ownership of OAuth clients, authorization codes, grants, and token-related records.
2. Password credential storage and verification design.
3. Signing-key storage, rotation, and `kid` strategy.
4. Session store topology and Redis durability boundary.
5. Database-per-module versus shared-schema isolation topology.

### 11.2 Change Policy

Changes to service boundaries, data ownership, event contracts, protocol behaviour, or the technology baseline require an ADR. See [`../../14-documentation/rooxel-documentation/decisions/template.md`](../../14-documentation/rooxel-documentation/decisions/template.md).

---

## 12. Canonical Backend Module Structure

All domain modules in Rooxel Main API must follow this canonical structure:

```
src/modules/<module-name>/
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
├── <module-name>.module.ts
└── README.md
```

**Key Requirements:**
- Every module MUST have all directories listed above (use `.gitkeep` for empty directories)
- One controller per endpoint or cohesive endpoint group
- One service per use case (not per entity)
- Repository contracts separate from Prisma implementation
- Read queries separated from write operations
- Request/Response contracts separate from database models
- Domain exceptions in dedicated directory
- Events, listeners, and jobs for async processing
- Tests organized by use case

---

## 13. How to Add a New Domain Module

This step-by-step guide demonstrates adding a new module following the canonical structure.

### Step 1: Create the Module Directory Structure

```bash
mkdir -p src/modules/<module-name>/{controllers,services,repositories/{contracts,prisma},queries,requests,resources,exceptions,routes,events,listeners,jobs,tests,interfaces,types,constants,mappers}
# Add .gitkeep to preserve empty directories
find src/modules/<module-name> -type d -empty -exec touch {}/.gitkeep \;
```

### Step 2: Define the Module Entity

Create the Prisma model in `database/schema.prisma` (if new tables needed).

### Step 3: Create Repository Contract

```typescript
// src/modules/<module-name>/repositories/contracts/<entity>.repository.ts
import { <Entity> } from '@prisma/client';

export interface <Entity>Repository {
  findById(id: string): Promise<<Entity> | null>;
  findAll(page: number, limit: number, filter?: FilterType): Promise<{ data: <Entity>[]; total: number }>;
  create(data: Create<Entity>Data): Promise<<Entity>>;
  update(id: string, data: Update<Entity>Data): Promise<<Entity>>;
  delete(id: string): Promise<void>;
}

export interface Create<Entity>Data { ... }
export interface Update<Entity>Data { ... }
```

### Step 4: Create Prisma Repository Adapter

```typescript
// src/modules/<module-name>/repositories/prisma/prisma-<entity>.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../infrastructure/prisma/prisma.service.js';
import { <Entity>Repository, Create<Entity>Data, Update<Entity>Data } from '../contracts/<entity>.repository.js';
import { <Entity> } from '@prisma/client';

@Injectable()
export class Prisma<Entity>Repository implements <Entity>Repository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<<Entity> | null> {
    return this.prisma.<entity>.findUnique({ where: { id } });
  }

  // ... implement all contract methods
}
```

### Step 5: Create Query Handlers (Read Operations)

```typescript
// src/modules/<module-name>/queries/get-<entity>/get-<entity>.query.ts
import { Injectable } from '@nestjs/common';
import { <Entity>Repository } from '../../repositories/contracts/<entity>.repository.js';
import { <Entity>NotFoundException } from '../../exceptions/<entity>-not-found.exception.js';

@Injectable()
export class Get<Entity>Query {
  constructor(private readonly <entity>Repository: <Entity>Repository) {}

  async execute(id: string) {
    const entity = await this.<entity>Repository.findById(id);
    if (!entity) {
      throw new <Entity>NotFoundException(id);
    }
    return entity;
  }
}
```

### Step 6: Create Request Contracts

```typescript
// src/modules/<module-name>/requests/create-<entity>/create-<entity>.request.ts
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class Create<Entity>Request {
  @ApiProperty({ description: 'Name', example: 'Example' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Description' })
  @IsOptional()
  @IsString()
  description?: string;
}
```

### Step 7: Create Resource Contracts

```typescript
// src/modules/<module-name>/resources/<entity>/<entity>.resource.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class <Entity>Resource {
  @ApiProperty({ description: 'Unique identifier' })
  @Expose()
  id: string;

  @ApiProperty({ description: 'Name' })
  @Expose()
  name: string;

  @ApiPropertyOptional({ description: 'Description' })
  @Expose()
  description?: string;

  @ApiProperty({ description: 'Creation timestamp' })
  @Expose()
  createdAt: Date;
}
```

```typescript
// src/modules/<module-name>/resources/<entity>/<entity>.resource.mapper.ts
import { <Entity>Resource } from './<entity>.resource.js';
import { <Entity> } from '@prisma/client';

export class <Entity>ResourceMapper {
  static toResource(entity: <Entity>): <Entity>Resource {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description ?? undefined,
      createdAt: entity.createdAt,
    };
  }

  static toResourceList(entities: <Entity>[]): <Entity>Resource[] {
    return entities.map((entity) => this.toResource(entity));
  }
}
```

### Step 8: Create Use-Case Services

```typescript
// src/modules/<module-name>/services/create-<entity>/create-<entity>.service.ts
import { Injectable, ConflictException, Logger } from '@nestjs/common';
import { <Entity>Repository, Create<Entity>Data } from '../../repositories/contracts/<entity>.repository.js';

@Injectable()
export class Create<Entity>Service {
  private readonly logger = new Logger(Create<Entity>Service.name);

  constructor(private readonly <entity>Repository: <Entity>Repository) {}

  async execute(data: Create<Entity>Data) {
    // Business logic here
    const entity = await this.<entity>Repository.create(data);
    this.logger.log(`<Entity> created: ${entity.id}`);
    return entity;
  }
}
```

### Step 9: Create Controllers

```typescript
// src/modules/<module-name>/controllers/create-<entity>/create-<entity>.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Create<Entity>Request } from '../../requests/create-<entity>/create-<entity>.request.js';
import { Create<Entity>Service } from '../../services/create-<entity>/create-<entity>.service.js';
import { <Entity>Resource } from '../../resources/<entity>/<entity>.resource.js';
import { <Entity>ResourceMapper } from '../../resources/<entity>/<entity>.resource.mapper.js';

@ApiTags('<Entity>')
@ApiBearerAuth()
@Controller('<entity>')
export class Create<Entity>Controller {
  constructor(
    private readonly create<Entity>Service: Create<Entity>Service,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new <entity>' })
  @ApiResponse({ status: HttpStatus.CREATED, description: '<Entity> created', type: <Entity>Resource })
  async create(@Body() request: Create<Entity>Request): Promise<<Entity>Resource> {
    const entity = await this.create<Entity>Service.execute(request);
    return <Entity>ResourceMapper.toResource(entity);
  }
}
```

### Step 10: Define Exceptions

```typescript
// src/modules/<module-name>/exceptions/<entity>-not-found.exception.ts
import { NotFoundException } from '@nestjs/common';

export class <Entity>NotFoundException extends NotFoundException {
  constructor(identifier: string) {
    super(`<Entity> not found: ${identifier}`);
  }
}
```

### Step 11: Define Events (if needed)

```typescript
// src/modules/<module-name>/events/<entity>-created.event.ts
export interface <Entity>CreatedEvent {
  eventType: '<entity>.created.v1';
  timestamp: string;
  payload: {
    <entity>Id: string;
    // ... relevant fields
  };
}

export const <Entity>CreatedEventType = '<entity>.created.v1';
```

### Step 12: Create Listeners (if needed)

```typescript
// src/modules/<module-name>/listeners/<entity>-created/<entity>-created.listener.ts
import { Injectable } from '@nestjs/common';
import { <Entity>CreatedEvent, <Entity>CreatedEventType } from '../../events/<entity>-created.event.js';

@Injectable()
export class <Entity>CreatedListener {
  async handle(event: <Entity>CreatedEvent): Promise<void> {
    // Handle the event (in-process consumer)
  }

  getEventType(): string {
    return <Entity>CreatedEventType;
  }
}
```

### Step 13: Create Jobs (if needed)

```typescript
// src/modules/<module-name>/jobs/send-<entity>-notification/send-<entity>-notification.job.ts
import { Injectable } from '@nestjs/common';

export interface Send<Entity>NotificationJobData {
  <entity>Id: string;
  // ... relevant fields
}

@Injectable()
export class Send<Entity>NotificationJob {
  async execute(data: Send<Entity>NotificationJobData): Promise<void> {
    // Publish a versioned messaging request event (never a delivery implementation)
  }
}
```

### Step 14: Write Tests

```typescript
// src/modules/<module-name>/tests/create-<entity>/create-<entity>.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { Create<Entity>Service } from '../../services/create-<entity>/create-<entity>.service.js';
import { <Entity>Repository } from '../../repositories/contracts/<entity>.repository.js';

describe('Create<Entity>Service', () => {
  let service: Create<Entity>Service;
  let repository: jest.Mocked<<Entity>Repository>;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        Create<Entity>Service,
        { provide: <Entity>Repository, useValue: mockRepository },
      ],
    }).compile();

    service = module.get<Create<Entity>Service>(Create<Entity>Service);
    repository = module.get(<Entity>Repository);
  });

  it('should create <entity> successfully', async () => {
    // Test implementation
  });
});
```

### Step 15: Register in Module Definition

```typescript
// src/modules/<module-name>/<module-name>.module.ts
import { Module } from '@nestjs/common';
import { <Entity>Repository } from './repositories/contracts/<entity>.repository.js';
import { Prisma<Entity>Repository } from './repositories/prisma/prisma-<entity>.repository.js';

// Controllers
import { Create<Entity>Controller } from './controllers/create-<entity>/create-<entity>.controller.js';
import { List<Entity>Controller } from './controllers/list-<entity>/list-<entity>.controller.js';
import { Get<Entity>Controller } from './controllers/get-<entity>/get-<entity>.controller.js';
import { Update<Entity>Controller } from './controllers/update-<entity>/update-<entity>.controller.js';
import { Delete<Entity>Controller } from './controllers/delete-<entity>/delete-<entity>.controller.js';

// Services
import { Create<Entity>Service } from './services/create-<entity>/create-<entity>.service.js';
import { List<Entity>Service } from './services/list-<entity>/list-<entity>.service.js';
import { Get<Entity>Service } from './services/get-<entity>/get-<entity>.service.js';
import { Update<Entity>Service } from './services/update-<entity>/update-<entity>.service.js';
import { Delete<Entity>Service } from './services/delete-<entity>/delete-<entity>.service.js';

// Queries
import { Get<Entity>Query } from './queries/get-<entity>/get-<entity>.query.js';
import { List<Entity>Query } from './queries/list-<entity>/list-<entity>.query.js';

// Listeners
import { <Entity>CreatedListener } from './listeners/<entity>-created/<entity>-created.listener.js';

// Jobs
import { Send<Entity>NotificationJob } from './jobs/send-<entity>-notification/send-<entity>-notification.job.js';

@Module({
  controllers: [
    Create<Entity>Controller,
    List<Entity>Controller,
    Get<Entity>Controller,
    Update<Entity>Controller,
    Delete<Entity>Controller,
  ],
  providers: [
    { provide: <Entity>Repository, useClass: Prisma<Entity>Repository },
    Create<Entity>Service,
    List<Entity>Service,
    Get<Entity>Service,
    Update<Entity>Service,
    Delete<Entity>Service,
    Get<Entity>Query,
    List<Entity>Query,
    <Entity>CreatedListener,
    Send<Entity>NotificationJob,
  ],
  exports: [
    <Entity>Repository,
    Create<Entity>Service,
    List<Entity>Service,
    Get<Entity>Service,
    Update<Entity>Service,
    Delete<Entity>Service,
    Get<Entity>Query,
    List<Entity>Query,
  ],
})
export class <Entity>Module {}
```

### Step 16: Register Module in AppModule

Add the module to `src/app.module.ts` imports array.

### Step 17: Run Tests and Validate

```bash
npm run test
npm run lint
npm run typecheck
npm run build
```

---

## 14. Deployment Architecture

### 14.1 Application-Owned Deployment Boundary

Rooxel Main API owns its entire runtime deployment configuration. This is a mandatory architectural principle:

> **Every Rooxel application owns its deployment lifecycle and its required runtime dependencies.**

Infrastructure services required by an application are defined and managed inside that application's own `deploy/` directory. Developers never need to navigate a global infrastructure repository to start the application's local development environment.

### 14.2 Deployment Directory Structure

```
deploy/
├── development/
│   ├── compose.yaml             # Development environment orchestration
│   ├── .env.example             # Development environment template
│   ├── app/
│   │   ├── Dockerfile           # Development multi-stage Dockerfile
│   │   └── .dockerignore
│   ├── postgres/
│   │   └── compose.yaml         # Development PostgreSQL
│   ├── redis/
│   │   └── compose.yaml         # Development Redis
│   ├── mailhog/
│   │   └── compose.yaml         # Development MailHog (email testing)
│   └── minio/
│       ├── compose.yaml         # Development MinIO (object storage)
│       ├── init-compose.yaml    # MinIO bucket initialization
│       ├── buckets.json         # Bucket definitions
│       └── init-buckets.sh      # Bucket initialization script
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

### 14.3 Development Workflow

The canonical development startup command is:

```bash
npm run dev:run
```

This script (`scripts/dev-run.mjs`) performs:

1. Resolves project root from script location
2. Verifies Docker CLI availability
3. Verifies Docker daemon is running
4. Verifies Docker Compose v2+ availability
5. Validates `.env` file exists
6. Creates/verifies dedicated `main-api-dev-network` network
7. Starts complete environment via `docker compose up -d --build`
8. Reports container status, volumes, network, and useful commands

### 14.4 Environment Isolation

| Aspect | Development | Production |
|--------|-------------|------------|
| Project name | `rooxel-main-api-dev` | `rooxel-main-api-prod` |
| Network | `main-api-dev-network` | `main-api-prod-network` |
| PostgreSQL volume | `rooxel_main_api_development_postgres_data` | `rooxel_main_api_production_postgres_data` |
| Redis volume | `rooxel_main_api_development_redis_data` | `rooxel_main_api_production_redis_data` |
| Host ports | Loopback (127.0.0.1) only | Not exposed |
| Secrets | Defaults for local dev | Required via secret management |

No shared containers, networks, or persistent volumes exist between environments.

> **Note:** the identifiers in this table (Docker project, container,
> network, and volume names) are **state-bearing** — existing volumes and
> networks are keyed under them. Renaming requires an approved migration
> plan; do not rename them merely for naming consistency.

### 14.5 Application Container Architecture

**Single NestJS Modular Monolith container:**

| Environment | Container | Port | Dependencies |
|-------------|-----------|------|--------------|
| Development | N/A (runs on host) | 5001 | PostgreSQL, Redis |
| Production | `rooxel-main-api-app-prod` | 5001 | PostgreSQL, Redis |

**Development:** Main API runs on host via `npm run start:dev` for hot reload. Infrastructure runs in Docker.

**Production:** Multi-stage build produces minimal images. No source bind mounts. Non-root `nestjs` user (UID 1001). Explicit image tags (no `latest`). Healthchecks on all services.

### 14.6 PostgreSQL Ownership

- **One PostgreSQL instance per environment** for the entire application.
- **One canonical database** (`identity_dev` / `identity_prod`) with **per-module schemas**.
- **Pinned image:** `postgres:16-alpine`
- **Persistent named volumes** with environment-specific names.
- **Healthcheck:** `pg_isready` with appropriate intervals.
- **No initialization SQL scripts** in `docker-entrypoint-initdb.d/`. Application schema management belongs to Prisma migrations in `database/`.
- **Internal networking only** in production. Development binds to loopback.

### 14.7 Redis Ownership

- **One Redis instance per environment** for the entire application.
- **Pinned image:** `redis:7-alpine`
- **ACL authentication** with dedicated application user (`identity_dev` / `identity_prod`).
- **Persistence:** AOF enabled (`appendonly yes`, `appendfsync everysec`) with RDB snapshots (`save 900 1`).
- **Memory policy:** `allkeys-lru` with configurable limits (256MB dev, 512MB prod).
- **Key namespace convention:**
  - `rooxel:identity:cache:...` — General caching
  - `rooxel:identity:session:...` — Session lookup and revocation acceleration
  - `rooxel:identity:rate-limit:...` — Rate limiting counters
- **Redis is not the authoritative store** for accounts, credentials, or durable session records. PostgreSQL remains the durable owner.
- **Single-node limitation documented:** Initial production deployment is a single Redis node. HA topology (Sentinel/Cluster) requires explicit approval.

### 14.8 Network Boundaries

- **Environment-specific internal Docker networks** (`main-api-dev-network`, `main-api-prod-network`).
- **Stable DNS service names** for service discovery (e.g., `postgres-dev`, `redis-dev`, `postgres-prod`, `redis-prod`).
- Applications connect via container service names and internal ports — never `localhost` or hardcoded IPs.
- Host-based developer tools may use loopback-bound ports in development only.

### 14.9 Volume Ownership

- **Named persistent volumes** for PostgreSQL and Redis data.
- **Volume names include environment** to prevent accidental cross-environment sharing.
- **Application data volume** for runtime data (not source code or dependencies).
- **No bind mounts in production.**

### 14.10 Secrets Management

- **Development:** `.env.example` provides safe defaults. Copy to `.env` for local overrides.
- **Production:** `.env.example` documents required variables with `${VAR}` placeholders. **No defaults for secrets.** Production deployment fails clearly when required secrets are missing.
- **Never commit real credentials.** `.gitignore` excludes `.env` files.
- **Docker Compose file-based secrets** or external secret management (HashiCorp Vault, AWS Secrets Manager, etc.) recommended for production.

### 14.11 Database Migration Ownership

- **Migrations remain in platform `database/` directory:**
  ```
  database/
  ├── schema.prisma          # Canonical schema
  ├── migrations/            # THE ONE authoritative migration history
  └── seeders/
  ```
- The application points its `prisma.config.ts` at the application `database/` directory.
- `prisma migrate dev` runs only from the application `database/` context.
- The application applies migrations with `prisma migrate deploy` in its container.
- **Infrastructure never runs application migrations.**

### 14.12 Future Extension Strategy

This deployment architecture is the **standard convention for all future Rooxel applications**. New applications must:

1. Create their own `deploy/` directory with this structure.
2. Adapt component directories to actual dependencies (e.g., omit `redis/` if not needed).
3. Follow the same environment-specific compose file pattern.
4. Maintain environment isolation.
5. Keep migration ownership in their application's `database/` directory.

### 14.13 Preserved Historical Identifiers

Some identifiers still carry the historical `identity` naming. They are
**deliberately preserved** because existing state is keyed under them.
Renaming requires an approved migration plan (root `AGENTS.md` §5).

| Identifier | Location | Why preserved |
|---|---|---|
| JWT issuer default (`rooxel-identity`) | `authentication.jwt.issuer` | Existing tokens carry this `iss` claim |
| Redis key namespaces (`rooxel:identity:*`) | `src/config/redis.config.ts` | Cached data would be orphaned |
| Kafka client/group IDs (`rooxel-identity-group`) | `kafka.config.ts`, `validation.schema.ts` | Consumer-group offsets are keyed by group ID |
| Postgres schema names (`account`, `session`, `security`, `protocol`, `admin`, `worker`) | `database/schema.prisma` | Applied migrations own them |

Identifiers that carry **no** state were aligned to `rooxel-main-api`
during the 1.1.0 realignment: the application name (`app.config.ts`),
PostgreSQL `application_name` labels, the metrics `service` label, and the
observability `serviceId`.

Identifiers aligned to `rooxel-main-api` during the Docker naming realignment:
- Docker project names (`rooxel-main-api-dev`, `rooxel-main-api-prod`)
- Container names (`rooxel-main-api-postgres-dev`, `rooxel-main-api-redis-dev`, `rooxel-main-api-app-prod`, etc.)
- Network names (`main-api-dev-network`, `main-api-prod-network`)
- Volume names (`rooxel_main_api_development_*`, `rooxel_main_api_production_*`)
- Backup paths (`/var/backups/rooxel-main-api`)
- Metrics prefix (`rooxel_main_api`)

---

## 15. Configuration Architecture

Rooxel Main API implements a **standardized, mandatory configuration architecture** that must be replicated in all Rooxel NestJS backend applications. Configuration is owned by each project; there is no shared configuration package.

### 15.1 Configuration Directory Structure

```
src/config/
├── app.config.ts              # Application-level settings
├── backup-config.service.ts   # Backup configuration service
├── backup.config.ts           # Backup settings
├── cache-config.service.ts    # Cache configuration service
├── cache.config.ts            # Cache settings
├── config.module.ts           # NestJS configuration module
├── configuration.ts           # Centralized configuration aggregation
├── database-config.service.ts # Database configuration service
├── database.config.ts         # PostgreSQL settings
├── database-url.util.ts       # Database URL utilities
├── kafka.config.ts            # Kafka settings
├── load-env.ts                # Environment loading utility
├── logging.config.ts          # Logging settings
├── mailhog.config.ts          # MailHog email testing settings
├── metrics.config.ts          # Metrics settings
├── minio.config.ts            # MinIO/S3 settings
├── pg-pool.util.ts            # PostgreSQL pool utilities
├── redis.config.ts            # Redis settings
├── session.config.ts          # Session settings
├── swagger.config.ts          # Swagger/OpenAPI settings
└── validation.schema.ts       # Joi validation schema used by load-env.ts
```

**All 21 files are mandatory.** Do not rename, merge, or omit any.

### 15.2 Configuration Responsibilities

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
| `kafka.config.ts` | Brokers, topics, producer/consumer, SASL/SSL, retry |
| `minio.config.ts` | Object storage endpoint, buckets, credentials, presigned URLs |
| `mailhog.config.ts` | MailHog SMTP/HTTP settings, email testing configuration |
| `logging.config.ts` | Log level, format, redaction, request logging, rotation |
| `metrics.config.ts` | Prometheus metrics, intervals, labels, buckets |
| `backup.config.ts` | Backup storage, schedule, retention, encryption |
| `backup-config.service.ts` | Injectable typed access to backup config |
| `swagger.config.ts` | OpenAPI title, tags, Bearer/OAuth2 auth, servers |
| `load-env.ts` | Centralized env loading, validation, safety |
| `validation.schema.ts` | Joi schema validating all environment variables at startup |
| `configuration.ts` | Aggregates all configs, single source of truth |
| `config.module.ts` | Registers ConfigModule, exports config services |

### 15.3 Configuration Principles

1. **Single Source of Truth**: `configuration.ts` aggregates all configuration
2. **Type Safety**: Every configuration section has a TypeScript interface
3. **Validation at Startup**: Joi schema validates all environment variables
4. **Optional Integrations Disabled by Default**: MinIO, Kafka, Backup, Metrics
5. **Secret Protection**: Credentials redacted in logs, never committed
6. **Structured Access**: Use injectable config services for complex config
7. **Environment Priority**: Process env > `.env.local` > `.env` > `.env.example`
8. **No Duplicate Parsing**: Config loaded once, accessed via ConfigService

### 15.4 Integration with Application

The configuration architecture integrates with:

- **NestJS Bootstrap** (`src/main.ts`): Uses `app` and `swagger` config
- **Prisma Service** (`src/infrastructure/prisma/`): Uses `database` config
- **Redis Service** (`src/infrastructure/redis/`): Uses `redis` config
- **Kafka Service** (`src/infrastructure/kafka/`): Uses `kafka` config
- **Health Indicators** (`src/health/indicators/`): Uses infrastructure services
- **Logger** (`src/logger/`): Uses `logging` config
- **Domain Modules**: Access via ConfigService or injectable config services

### 15.5 Adding New Configuration

To add a new configuration concern:

1. Create `<name>.config.ts` with `registerAs` and interface
2. Create `<name>-config.service.ts` if injectable access needed
3. Add to `configuration.ts` aggregation
4. Add validation rules to `validation.schema.ts`
5. Register service in `config.module.ts` if needed
6. Update documentation (README, ARCHITECTURE)
7. Add tests

### 15.6 Mandatory for All Rooxel NestJS Backends

**This configuration architecture is the mandatory standard for all Rooxel NestJS backend applications.**

Every Rooxel NestJS backend MUST:
- Contain the complete `src/config/` directory with all 21 files
- Use `configuration.ts` as the single aggregation point
- Validate environment variables at startup with Joi
- Keep optional integrations disabled by default
- Never log secrets or credentials
- Provide injectable config services for complex configuration
- Update documentation when adding configuration concerns

Agents MUST NOT:
- Replace required files with a single `configuration.ts`
- Omit individual configuration files
- Create empty placeholder implementations
- Add configuration without integrating it
- Access `process.env` randomly throughout the application
- Create duplicate configuration systems
- Introduce hardcoded credentials
- Enable optional infrastructure without valid configuration