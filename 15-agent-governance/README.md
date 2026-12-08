# ROOXEL AI Agent Governance Domain (`15-agent-governance`)

## Overview

This domain defines the enterprise policies, prompt standards, agent
behaviors, code generation rules, and validation mechanisms for all
autonomous AI coding agents operating across ROOXEL.

Governing documents live here; **skills themselves live in
`.agents/skills/`** at the workspace root. That directory **does not exist
yet** — no skill is currently installed (see
[`skills-catalog/SKILL-REGISTRY.md`](./skills-catalog/SKILL-REGISTRY.md)).

## Structure

Only `skills-catalog/` contains files today. Everything else is the
**intended layout, not implemented capability.**

| Directory | Purpose | State |
|---|---|---|
| `standards/` | Mandatory behavioral and architectural compliance standards | Empty — planned |
| `standards/agent-behavior/` | Behavioral rules, error-handling transparency, refusal of unsafe commands | Empty — planned |
| `standards/architecture-compliance/` | Verification checklists for NestJS/TypeScript backend, React frontend, and DB isolation | Empty — planned |
| `standards/code-generation/` | Clean code guidelines, TypeScript patterns, avoidance of speculative stubs | Empty — planned |
| `standards/testing/` | Agent testing standards (every generated feature must include tests) | Empty — planned |
| `standards/security/` | Secrets prevention, credential safety, zero-trust constraints | Empty — planned |
| `standards/documentation/` | Documentation generation requirements | Empty — planned |
| `instructions/` | Specialized system prompts and persona guides | Empty — planned |
| `workflows/` | Multi-agent handoff protocols and orchestrated workflows | Empty — planned |
| `prompts/` | Canonical developer prompt templates | Empty — planned |
| `templates/` | Templates for agent-authored issues, PRs, and ADRs | Empty — planned |
| `validation/` | Automated validation linters ensuring agent work complies with architecture | Empty — planned |
| `policies/` | Non-negotiable architectural constraints and escalation protocols | Empty — planned |
| `evaluations/` | Benchmarks and evaluation results for agent-assisted engineering tasks | Empty — planned |
| `skills-catalog/` | Centralized Agent Skills governance (registry, authoring, validation) | ✅ **Implemented** |

> Earlier revisions described a "Go-only backend" verification checklist.
> **Go is not a ROOXEL backend standard.** The standard is
> NestJS/TypeScript. See
> [`ARCHITECTURE.md §5.1`](../ARCHITECTURE.md#51-backend-standard).

## Skills Catalog

`skills-catalog/` is the source of truth for agent skill governance:

| File | Purpose |
|---|---|
| [`skills-catalog/README.md`](./skills-catalog/README.md) | Catalog overview and discovery protocol |
| [`skills-catalog/SKILL-REGISTRY.md`](./skills-catalog/SKILL-REGISTRY.md) | Authoritative inventory of the **25 registered skills** (0 installed — `.agents/skills/` is absent) |
| [`skills-catalog/SKILL-AUTHORING-STANDARD.md`](./skills-catalog/SKILL-AUTHORING-STANDARD.md) | Standard for creating new skills |
| [`skills-catalog/SKILL-DEPENDENCY-MATRIX.md`](./skills-catalog/SKILL-DEPENDENCY-MATRIX.md) | Which skills work together |
| [`skills-catalog/VALIDATION-CHECKLIST.md`](./skills-catalog/VALIDATION-CHECKLIST.md) | Skill validation requirements |
| [`skills-catalog/SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./skills-catalog/SKILL-GOVERNANCE-COMPLETION-2026-12-04.md) | Architecture-review authoring decision, third-party lockfile audit, and validation evidence |
| [`SKILL-IMPLEMENTATION-REPORT.md`](./SKILL-IMPLEMENTATION-REPORT.md) | Correction record for the original (false) report |

**The filesystem is the source of truth.** If the registry and
`.agents/skills/` disagree, the filesystem is correct — report the
discrepancy and fix the registry.

## Rules

1. Read the root [`AGENTS.md`](../AGENTS.md) first — it defines the
   instruction hierarchy and skill discovery protocol.
2. Never register a skill that does not exist on disk.
3. Never reference a governance document that has not been written.
4. Skills provide procedures; they never override architecture,
   engineering, security, or repository standards.
5. Do not create empty directories or placeholder files.

## Applicable Standards

- [Root AGENTS.md §20 — AI Agent and Skill Governance](../AGENTS.md#20-ai-agent-and-skill-governance)
- [Root ARCHITECTURE.md §20 — SOLID Requirements](../ARCHITECTURE.md#20-solid-requirements)
- [Standards index](../14-documentation/rooxel-documentation/standards/README.md)

## Current Status

**Skills governance complete; operational governance still partial.**
`skills-catalog/` contains six governance files that match the filesystem.
`SKILL-IMPLEMENTATION-REPORT.md` records the correction of the original
report's false 16-skill claims. The architecture-review skill is authored,
and the orphaned third-party lock entries have been retired with an audit
trail. All other subdirectories are empty.

Known open items:

- `rooxel-review-architecture` was authored and self-validated on
  2026-12-04. The two-approval Architecture Council review required by
  `SKILL-AUTHORING-STANDARD.md` §5 is still an organizational approval step;
  see the completion record.
- No skill has `references/`, `templates/`, or `scripts/` files. Adding them
  is optional and must not be done speculatively.
- Skill invocation telemetry and automated skill validation in CI are not
  implemented.
