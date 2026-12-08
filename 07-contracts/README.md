# ROOXEL Contracts Domain (`07-contracts`)

## Overview

This domain establishes the shared **API contracts, event schemas,
messaging contracts, and cross-application communication specifications**
for the ROOXEL ecosystem.

Contracts are the interface boundary between applications. They let
applications evolve independently without creating hidden coupling.

## Directory Organization

```text
07-contracts/
├── api/                  # versioned REST/OpenAPI contracts
├── events/               # versioned integration event schemas
├── messaging/            # messaging topic/queue contracts
└── README.md
```

> **Current state:** only this README exists; the subdirectories above are
> planned. Inside the Modular Monolith, module-to-module contracts live in
> each module's own `requests/`, `resources/`, and `events/` directories —
> this domain is for **cross-application** contracts.

## Rules

| Rule | Detail |
|---|---|
| No database coupling | Contracts must **never** create direct database coupling between applications. |
| No private types | A contract must not expose application-private persistence models or Prisma types. |
| Versioned | Every contract carries an explicit version. Breaking changes require approval and a migration plan. |
| Explicit ownership | Every contract declares which application owns it. |
| Generated types | Consumers should consume contracts through approved clients or generated types where applicable. |
| Application-scoped contracts | Contracts used by only one application belong in that application, not here. |

## Where Contracts Live

| Scope | Location |
|---|---|
| Cross-application, used by multiple applications | `07-contracts/` |
| Module-scoped (inside Main API) | `01-platform/main-api/src/modules/<module>/{requests,resources,events}/` |
| Shared response shapes / error envelopes | `06-shared/backend/` |

## Dependencies

- **Produced and consumed by:** `01-platform/`, `02-products/`,
  `03-internal/`, `04-control-plane/`.
- **Governed by:** root [`AGENTS.md`](../AGENTS.md) §11 and
  [`ARCHITECTURE.md`](../ARCHITECTURE.md) §14.

## Current Status

**This domain is empty.** No contract, schema, or README beyond this
document exists. No cross-application contract has been published yet.
