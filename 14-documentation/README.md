# ROOXEL Central Documentation Domain (`14-documentation`)

## Overview

This domain holds the centralized technical documentation for the ROOXEL
ecosystem: architecture standards, engineering guides, decision records,
templates, and references.

## Repositories

- [`rooxel-documentation/`](./rooxel-documentation/README.md): the central
  repository for enterprise architecture standards, guides, diagrams, and
  the cross-repository ADR catalog.

## Directory Organization

```text
14-documentation/
├── README.md                    # This document
└── rooxel-documentation/
    ├── README.md
    ├── AGENTS.md
    ├── standards/               # Engineering standards index
    ├── architecture/            # Enterprise/platform/control-plane designs
    ├── guides/                  # Developer guides
    ├── reference/               # Technical reference material
    ├── decisions/               # Master ADR catalog + template
    ├── glossary/                # Shared terminology
    ├── templates/               # Documentation templates
    └── tutorials/               # Tutorials
```

## Ownership Boundaries

| Rule | Detail |
|---|---|
| Cross-cutting only | This domain documents standards and architecture that span the ecosystem. |
| No duplication | Application-specific documentation stays with the application (`README.md`, `ARCHITECTURE.md`). |
| Single source | Do not create a second document for a topic already covered. |
| Standards index | [`standards/README.md`](./rooxel-documentation/standards/README.md) is the register of which standards exist. |

## Dependencies

- **Documents:** every other domain in the workspace.
- **Governed by:** root [`AGENTS.md`](../AGENTS.md) §16 and
  [`ARCHITECTURE.md`](../ARCHITECTURE.md) §21.

## Current Status

`rooxel-documentation/` contains five files: `README.md`, `AGENTS.md`,
`decisions/template.md`,
`decisions/ADR-0001-modular-monolith-backend-architecture.md`, and
`standards/README.md`. All other directories (`architecture/`, `guides/`,
`reference/`, `glossary/`, `templates/`, `tutorials/`, and the `standards/`
sub-directories) are empty. No standards documents have been authored
beyond the index.
