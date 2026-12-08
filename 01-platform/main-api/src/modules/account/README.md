# Account Module

## Overview

The Account module manages user account profiles, status, and lifecycle operations. It handles the personal/organizational profile data associated with an Identity.

## Responsibilities

- Account profile management (names, avatar, bio, website, company, job title)
- Account lifecycle (create, read, update, suspend, reactivate, close, delete)
- Account status management (pending, active, suspended, closed)
- Account search and pagination

## Architecture

This module follows the ROOXEL canonical backend module structure:

```
account/
├── controllers/          # HTTP presentation layer
│   ├── create-account/
│   ├── list-accounts/
│   ├── get-account/
│   ├── update-account/
│   ├── suspend-account/
│   ├── reactivate-account/
│   ├── close-account/
│   └── delete-account/
├── services/             # Application use cases
│   ├── create-account/
│   ├── list-accounts/
│   ├── get-account/
│   ├── update-account/
│   ├── update-account-status/
│   ├── suspend-account/
│   ├── reactivate-account/
│   ├── close-account/
│   └── delete-account/
├── repositories/         # Database abstraction
│   ├── contracts/
│   │   └── account.repository.ts
│   └── prisma/
│       └── prisma-account.repository.ts
├── queries/              # Read operations (CQRS)
│   ├── get-account/
│   ├── list-accounts/
│   └── find-account-by-identity/
├── requests/             # Input validation contracts
│   ├── create-account/
│   ├── update-account/
│   ├── suspend-account/
│   ├── reactivate-account/
│   └── close-account/
├── resources/            # Output response contracts
│   ├── account/
│   │   ├── account.resource.ts
│   │   └── account.resource.mapper.ts
│   └── account-list/
│       └── account-list.resource.ts
├── exceptions/           # Domain-specific exceptions
│   ├── account-not-found.exception.ts
│   └── account-already-exists.exception.ts
├── routes/               # Route metadata
│   └── account.routes.ts
├── events/               # Domain events
│   ├── account-created.event.ts
│   ├── account-updated.event.ts
│   ├── account-suspended.event.ts
│   ├── account-reactivated.event.ts
│   ├── account-closed.event.ts
│   └── account-deleted.event.ts
├── listeners/            # Event listeners
│   └── account-created/
├── jobs/                 # Background jobs
│   └── send-account-suspension-notification/
├── tests/                # Unit and integration tests
├── interfaces/           # Shared interfaces
├── types/                # Shared types
├── constants/            # Module constants
├── mappers/              # Data mappers
├── account.module.ts     # NestJS module definition
└── README.md             # This file
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/accounts` | Create a new account |
| GET | `/api/v1/accounts` | List accounts with pagination |
| GET | `/api/v1/accounts/:id` | Get account by ID |
| PUT | `/api/v1/accounts/:id` | Update account profile |
| PATCH | `/api/v1/accounts/:id/suspend` | Suspend account |
| PATCH | `/api/v1/accounts/:id/reactivate` | Reactivate suspended account |
| PATCH | `/api/v1/accounts/:id/close` | Close account |
| DELETE | `/api/v1/accounts/:id` | Delete account (admin only) |

## Events Published

| Event | Type | Description |
|-------|------|-------------|
| Account Created | `account.created.v1` | Published when a new account is created |
| Account Updated | `account.updated.v1` | Published when an account profile is updated |
| Account Suspended | `account.suspended.v1` | Published when an account is suspended |
| Account Reactivated | `account.reactivated.v1` | Published when an account is reactivated |
| Account Closed | `account.closed.v1` | Published when an account is closed |
| Account Deleted | `account.deleted.v1` | Published when an account is deleted |

## Database

The Account module uses the `account` schema in PostgreSQL. The canonical Prisma schema is at `database/schema.prisma`.

### Models

- `Account` - User account profile

## Repository Pattern

The module uses the Repository pattern with:
- **Contract**: `AccountRepository` interface in `repositories/contracts/`
- **Implementation**: `PrismaAccountRepository` in `repositories/prisma/`

Application services depend on the contract, not the Prisma implementation.

## Testing

Run tests for this module:

```bash
npm run test -- src/modules/account
```

Or run specific test files:

```bash
npx jest src/modules/account/tests/create-account/create-account.service.spec.ts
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
13. Register all providers in `account.module.ts`
14. Update this README