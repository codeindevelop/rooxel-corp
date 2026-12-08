# ROOXEL Documentation (`rooxel-documentation`)

The central repository for enterprise-wide architectural documentation,
engineering standards, and technical governance.

---

## 1. Responsibility

`rooxel-documentation` is the single source of truth for **cross-cutting**
ROOXEL documentation:

- Engineering standards.
- Enterprise, platform, and control-plane architecture descriptions.
- Developer guides and onboarding walkthroughs.
- The master cross-repository ADR catalog and its template.
- Glossary, reference material, and documentation templates.

It must **not** duplicate application-specific READMEs or ARCHITECTURE
files — those live with the applications they describe.

---

## 2. Directory Structure

```text
rooxel-documentation/
├── README.md             # This document
├── AGENTS.md             # Mandatory repository instructions
├── standards/            # Engineering standards index and register
│   └── README.md         # Authoritative standard register
├── architecture/         # High-level enterprise, platform, and control plane designs
│   ├── control-plane/
│   ├── data/
│   ├── diagrams/
│   ├── enterprise/
│   ├── infrastructure/
│   ├── platform/
│   └── products/
├── guides/               # Developer guides and onboarding walkthroughs
├── reference/            # Technical reference material and protocol specifications
├── decisions/            # Master cross-repository ADR catalog
│   ├── template.md       # ADR template
│   └── ADR-0001-modular-monolith-backend-architecture.md
├── glossary/             # Shared terminology
├── templates/            # Documentation and architecture templates
└── tutorials/            # Step-by-step tutorials
```

> **Current state:** only `README.md`, `AGENTS.md`,
> `decisions/template.md`, `decisions/ADR-0001-…md`, and
> `standards/README.md` contain files. Every other directory — including
> all of `architecture/`, `guides/`, `reference/`, `glossary/`,
> `templates/`, `tutorials/`, and the `standards/` sub-directories — is
> empty. Do not reference a document in this repository without confirming
> it exists.

---

## 3. Standards

The authoritative engineering standards are indexed in
[`standards/README.md`](./standards/README.md). That register states, for
each standard, which document currently carries its content and whether it
has been written.

---

## 4. Architecture Decision Records

ADRs are recorded in [`decisions/`](./decisions/) using
[`decisions/template.md`](./decisions/template.md).

An ADR is required for changes to service boundaries, repository
boundaries, technology choices, database ownership, event contracts,
authentication and authorization architecture, deployment topology,
cross-service communication, or security-critical design.

---

## 5. Applicable Standards

- [Root AGENTS.md §16 — Documentation](../../AGENTS.md#16-documentation)
- [Root ARCHITECTURE.md §21 — Architecture Governance](../../ARCHITECTURE.md#21-architecture-governance)
- [Standards index](./standards/README.md)
