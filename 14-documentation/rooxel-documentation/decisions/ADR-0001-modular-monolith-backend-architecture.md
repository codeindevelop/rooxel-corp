# ADR-0001: Modular Monolith Backend Architecture and Consolidation into ROOXEL Main API

## Status
Accepted — 2026-12-07

## Context

ROOXEL was originally planned as a microservices-first ecosystem: a
standalone ROOXEL Identity platform (`01-platform/rooxel-identity/`), a
separate ROOXEL Access Control platform (`rooxel-access-control`), a ROOXEL
AI Platform (`rooxel-ai-platform`), and twelve further platform skeletons,
each containing independently deployable services communicating over the
network (service discovery, gRPC/inter-service HTTP, Kafka for
interservice messaging).

Since then the workspace has been restructured:

- `01-platform/` now contains only `main-api/`. The Identity, Access
  Control, and AI Platform directories no longer exist on disk.
- The former Identity project has been restructured into **ROOXEL Main
  API** (`01-platform/main-api/`), a single NestJS application that already
  implements a Modular Monolith with seven domain modules (`identity`,
  `account`, `session`, `authentication`, `authorization`, `administration`,
  `security`), one canonical Prisma schema, one authoritative migration
  history, and per-application Docker Compose environments.
- No microservice, no service discovery, no gRPC, and no interservice
  Kafka topology exists anywhere in the workspace.
- Shared build/lint/format configuration packages
  (`@rooxel/config-*` under `06-shared/configuration/`) had no consumers;
  each project already owned its own TypeScript, ESLint, Prettier, and
  Jest configuration.

## Problem Statement

Documentation, agent instructions, and residual code comments still
described an architecture that no longer exists: multiple platforms,
microservices-first defaults, Identity as a standalone application, and a
shared configuration package. This made the workspace instructions
contradict the filesystem, caused agents and contributors to reference
non-existent paths and applications, and left no authoritative decision
record explaining the transition.

## Decision Drivers

- Operational simplicity over premature distribution.
- Team size and current scale support a single deployable unit.
- Existing working implementation is already a Modular Monolith; preserving
  it is safer than reintroducing distribution.
- Strong domain boundaries are enforceable at module level without network
  boundaries.
- Configuration ownership belongs to the project that runs it.
- Documentation and agent instructions must describe the actual filesystem.

## Considered Options

1. **Continue the microservices-first plan** — restore separate Identity,
   Access Control, and AI platform repositories with networked
   communication.
2. **Full consolidation into a Modular Monolith** — keep one NestJS
   application (`rooxel-main-api`) with clearly separated domain modules,
   project-local configuration, and a documented extraction path.
3. **Hybrid** — Modular Monolith for identity/account/session now, with an
   immediately separate authorization service.

## Decision

ROOXEL adopts the **Modular Monolith** as the mandatory backend
architecture:

1. **One central backend:** `01-platform/main-api/` — **ROOXEL Main API** —
   is the single central backend of the ecosystem. Identity is a set of
   business modules inside it, not a standalone application. All existing
   identity, authentication, session, account, administration, and security
   functionality is preserved.
2. **No microservices by default.** Independent microservices, service
   discovery, gRPC, inter-service HTTP, Kafka-for-interservice messaging,
   and distributed deployment are not part of the current architecture.
   Extracting a module into an independent service requires a future ADR
   that demonstrates genuine deployment independence, scaling isolation,
   team autonomy, security boundaries, or technology heterogeneity.
3. **Modules stay extraction-ready:** clear ownership, explicit public
   surfaces (exported providers, request/resource contracts, events), no
   cross-module database access, no circular dependencies.
4. **In-process events** (`@nestjs/event-emitter`) replace network
   communication between modules of the same application. Kafka remains an
   optional, disabled-by-default integration for future cross-application
   integration.
5. **Project-local configuration.** Each project owns its TypeScript,
   ESLint, Prettier, Jest, and build configuration. The shared
   configuration packages under `06-shared/configuration/` are obsolete and
   are removed; shared *business* packages under `06-shared/backend` and
   `06-shared/frontend` remain sanctioned and are unaffected.
6. **Authentication and authorization remain separate responsibilities**
   inside Main API (`authentication`/`session`/`identity`/`account` vs.
   `authorization` module) and must never be merged into one module.

## Consequences

### Positive
- One application to build, deploy, monitor, and scale.
- No distributed-system complexity (network latency, eventual consistency,
  distributed tracing, deployment orchestration).
- Existing working code, migrations, and deployment configuration are
  preserved rather than rewritten.
- Documentation and agent instructions now match the filesystem.

### Negative
- Scaling and deployment are coupled across all domain modules.
- A future extraction will require data-boundary work that network
  boundaries would have provided for free.
- The `authorization` module's placeholder permission checks remain a
  known gap until a real policy design is approved.

### Risks & Mitigations
- **Module boundaries erode over time** — enforced by the canonical module
  structure, repository contracts, and review rules in root `AGENTS.md`
  §7.3.
- **Premature reintroduction of microservices** — prohibited without an
  ADR (root `AGENTS.md` §4.3, §18).
- **Renaming state-bearing operational identifiers** (Docker project,
  container, volume, network names; Redis key namespaces; JWT issuer;
  database names) would orphan existing data — these are explicitly
  preserved and may only be renamed under an approved migration plan.

## Security Impact

No security control is weakened. OAuth 2.1/OIDC, PKCE/state/nonce
validation, token audience restriction, algorithm allowlists, key rotation
with `kid`, CSRF/secure-cookie policy, brute-force protection, rate
limiting, least privilege, and deny-by-default behaviour are unchanged.
Cross-module authorization decisions remain in the `authorization` module
and must not be bypassed by direct data access from other modules.

## Operational Impact

- Single deployment unit: one Docker Compose project per environment
  (`deploy/development/`, `deploy/production/`), one application container,
  one PostgreSQL, one Redis.
- Existing Docker/Redis identifiers keep their historical names to protect
  volumes and cached data.
- Observability, health checks, and ANSI-colored HTTP request logging are
  unchanged.

## Data Ownership Impact

- One PostgreSQL database with per-module schemas (`account`, `session`,
  `security`, `protocol`, `admin`, `worker`).
- One authoritative migration history at
  `01-platform/main-api/database/migrations/` (18 directories: 1
  foundational + 17 per-table), immutable once applied.
- Each module owns its data logically; no module may access another
  module's tables directly.
- `07-contracts/` remains the home for future cross-application contracts
  and must never introduce database coupling.

## Migration Strategy

1. Restructure the former Identity application into `01-platform/main-api/`
   (already done: package name `rooxel-main-api`, seven domain modules,
   project-local configuration).
2. Rewrite workspace and application documentation (`AGENTS.md`,
   `ARCHITECTURE.md`, `README.md`, `CHANGELOG.md`) to describe the Modular
   Monolith and the actual filesystem (this ADR's accompanying change).
3. Remove obsolete shared configuration packages with no consumers; verify
   no references remain.
4. Reclassify residual `rooxel-identity`/microservices references: preserve
   state-bearing operational identifiers; correct documentation, comments,
   and defaults that carry no operational state.
5. Keep every module extraction-ready so a future ADR can move a module
   into an independent service without redesigning its contracts.

## References

- Root [`ARCHITECTURE.md`](../../../ARCHITECTURE.md) §4 — Architectural Style
- Root [`AGENTS.md`](../../../AGENTS.md) §4.3, §7, §12
- [`01-platform/main-api/ARCHITECTURE.md`](../../../01-platform/main-api/ARCHITECTURE.md)
- [`01-platform/main-api/CHANGELOG.md`](../../../01-platform/main-api/CHANGELOG.md) — 1.1.0
- ADR template: [`template.md`](./template.md)
