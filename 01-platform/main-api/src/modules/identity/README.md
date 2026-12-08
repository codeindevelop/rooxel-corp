# Identity Module

## Overview

The Identity module manages core identity records, profiles, and identity lifecycle operations. It is the foundational module of ROOXEL Main API.

## Responsibilities

- Core identity records (email, username, display name, phone, locale, timezone)
- Identity lifecycle (create, read, update, delete)
- Identity verification status (email, phone, MFA)
- Identity search and pagination

## Architecture

This module follows the ROOXEL canonical backend module structure:

```
identity/
├── controllers/          # HTTP presentation layer
│   ├── create-identity/
│   ├── list-identities/
│   ├── get-identity/
│   ├── update-identity/
│   └── delete-identity/
├── services/             # Application use cases
│   ├── create-identity/
│   ├── list-identities/
│   ├── get-identity/
│   ├── update-identity/
│   └── delete-identity/
├── repositories/         # Database abstraction
│   ├── contracts/
│   │   └── identity.repository.ts
│   └── prisma/
│       └── prisma-identity.repository.ts
├── queries/              # Read operations (CQRS)
│   ├── get-identity/
│   ├── list-identities/
│   └── find-identity-by-email/
├── requests/             # Input validation contracts
│   ├── create-identity/
│   └── update-identity/
├── resources/            # Output response contracts
│   ├── identity/
│   │   ├── identity.resource.ts
│   │   └── identity.resource.mapper.ts
│   └── identity-list/
│       └── identity-list.resource.ts
├── exceptions/           # Domain-specific exceptions
│   ├── identity-not-found.exception.ts
│   └── identity-already-exists.exception.ts
├── routes/               # Route metadata
│   └── identity.routes.ts
├── events/               # Domain events
│   ├── identity-created.event.ts
│   ├── identity-updated.event.ts
│   └── identity-deleted.event.ts
├── listeners/            # Event listeners
│   └── identity-created/
├── jobs/                 # Background jobs
│   └── send-identity-welcome-message/
├── tests/                # Unit and integration tests
├── interfaces/           # Shared interfaces
├── types/                # Shared types
├── constants/            # Module constants
├── mappers/              # Data mappers
├── identity.module.ts    # NestJS module definition
└── README.md             # This file
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/identity` | Create a new identity |
| GET | `/api/v1/identity` | List identities with pagination |
| GET | `/api/v1/identity/:id` | Get identity by ID |
| PUT | `/api/v1/identity/:id` | Update identity |
| DELETE | `/api/v1/identity/:id` | Delete identity |

## Events Published

| Event | Type | Description |
|-------|------|-------------|
| Identity Created | `identity.created.v1` | Published when a new identity is created |
| Identity Updated | `identity.updated.v1` | Published when an identity is updated |
| Identity Deleted | `identity.deleted.v1` | Published when an identity is deleted |

## Database

The Identity module uses the `account` schema in PostgreSQL. The canonical Prisma schema is at `database/schema.prisma`.

### Models

- `Identity` - Core identity record

## Repository Pattern

The module uses the Repository pattern with:
- **Contract**: `IdentityRepository` interface in `repositories/contracts/`
- **Implementation**: `PrismaIdentityRepository` in `repositories/prisma/`

Application services depend on the contract, not the Prisma implementation.

## Testing

Run tests for this module:

```bash
npm run test -- src/modules/identity
```

Or run specific test files:

```bash
npx jest src/modules/identity/tests/create-identity/create-identity.service.spec.ts
```

## Adding New Features

To add a new feature to this module:

1. Create the directory structure under the appropriate category
2. Define request/response contracts in `requests/` and `resources/`
3. Create repository contract methods if new database operations are needed
4. Implement repository adapter in `repositories/prisma/`
5. Create query handlers in `queries/` for read operations
6. Create use-case services in `services/`
7. Create controllers in `controllers/`
8. Define exceptions in `exceptions/`
9. Define events in `events/` if state changes need to be communicated
10. Create listeners in `listeners/` for event handling
11. Create jobs in `jobs/` for async processing
12. Write tests in `tests/`
13. Register all providers in `identity.module.ts`
14. Update this README