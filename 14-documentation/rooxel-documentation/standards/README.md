# ROOXEL Engineering Standards

This directory is the home of the authoritative ROOXEL engineering
standards. It is an **index and status register**: each standard below
names the document that currently carries its authoritative content.

---

## 1. Purpose

The standards exist so that every engineering agent and developer produces
consistent work across the ROOXEL ecosystem without re-deriving decisions.

Standards are **binding**. Where a standard and an implementation disagree,
the standard defines the target and the difference is recorded as a
follow-up item — the implementation is not silently rewritten to match, and
the standard is not silently relaxed to match the implementation.

---

## 2. Standard Register

| # | Standard | Authoritative document | Status |
|---|---|---|---|
| 1 | ROOXEL Architecture Overview | [`../../../ARCHITECTURE.md`](../../../ARCHITECTURE.md) | ✅ Authored |
| 2 | Directory and Domain Ownership Standard | [`../../../README.md` §3](../../../README.md#3-directory-ownership-standard) and [`../../../AGENTS.md` §3](../../../AGENTS.md#3-workspace-structure-and-domain-ownership) | ✅ Authored |
| 3 | Backend Engineering Standard | [`../../../AGENTS.md` §7](../../../AGENTS.md#7-backend-engineering-rules-nestjs) and [`../../../ARCHITECTURE.md` §10](../../../ARCHITECTURE.md#10-backend-application-architecture) | ✅ Authored |
| 4 | Frontend Engineering Standard | [`../../../AGENTS.md` §8](../../../AGENTS.md#8-frontend-engineering-rules) and [`../../../ARCHITECTURE.md` §11](../../../ARCHITECTURE.md#11-frontend-architecture) | ✅ Authored |
| 5 | Shared Package Governance Standard | [`../../../AGENTS.md` §9](../../../AGENTS.md#9-shared-resource-rules) and [`../../../ARCHITECTURE.md` §12](../../../ARCHITECTURE.md#12-shared-architecture) | ✅ Authored |
| 6 | Database and Prisma Standard | [`../../../AGENTS.md` §10](../../../AGENTS.md#10-database-and-prisma-rules) and [`../../../ARCHITECTURE.md` §13](../../../ARCHITECTURE.md#13-database-ownership-and-prisma-strategy) | ✅ Authored (Prisma implemented in `01-platform/main-api/`) |
| 7 | API, Contract and Event Standard | [`../../../AGENTS.md` §11](../../../AGENTS.md#11-api-contract-and-event-rules) and [`../../../ARCHITECTURE.md` §14](../../../ARCHITECTURE.md#14-communication-patterns) | ✅ Authored (`07-contracts/` empty; in-process events implemented) |
| 8 | Security Engineering Standard | [`../../../AGENTS.md` §15](../../../AGENTS.md#15-security) and [`../../../ARCHITECTURE.md` §16](../../../ARCHITECTURE.md#16-security-architecture) | ✅ Authored (policy detail deferred) |
| 9 | Testing and Quality Standard | [`../../../AGENTS.md` §14](../../../AGENTS.md#14-testing) and [`../../../ARCHITECTURE.md` §19](../../../ARCHITECTURE.md#19-testing-architecture) | ✅ Authored (`13-quality/` empty) |
| 10 | Agent Governance Standard | [`../../../AGENTS.md` §20](../../../AGENTS.md#20-ai-agent-and-skill-governance) and [`../../../15-agent-governance/AGENTS.md`](../../../15-agent-governance/AGENTS.md) | ✅ Authored |
| 11 | Documentation and ADR Standard | [`../../../AGENTS.md` §16](../../../AGENTS.md#16-documentation) and [`decisions/template.md`](../decisions/template.md) | ✅ Authored (template only) |
| 12 | Repository Safety Standard | [`../../../AGENTS.md` §12](../../../AGENTS.md#12-repository-safety) | ✅ Authored |
| 13 | Backend Architecture Style Standard (Modular Monolith) | [`../../../ARCHITECTURE.md` §4](../../../ARCHITECTURE.md#4-architectural-style) and [`ADR-0001`](../decisions/ADR-0001-modular-monolith-backend-architecture.md) | ✅ Authored |

---

## 3. Supporting Documents

| Document | Purpose |
|---|---|
| [`../../../ARCHITECTURE.md`](../../../ARCHITECTURE.md) | Authoritative architecture baseline |
| [`../../../README.md`](../../../README.md) | Workspace map, ownership standard, workflow |
| [`../../../AGENTS.md`](../../../AGENTS.md) | Global mandatory agent rules |
| [`../decisions/template.md`](../decisions/template.md) | ADR template |
| [`../decisions/ADR-0001-modular-monolith-backend-architecture.md`](../decisions/ADR-0001-modular-monolith-backend-architecture.md) | Modular Monolith / Main API consolidation decision |
| [`../../../15-agent-governance/skills-catalog/SKILL-REGISTRY.md`](../../../15-agent-governance/skills-catalog/SKILL-REGISTRY.md) | Registered skill inventory (0 installed — `.agents/skills/` absent) |

---

## 4. Planned Sub-Standards

These detailed documents are **planned and not yet written**. Do not
reference them as if they exist.

| Planned document | Intended location | Notes |
|---|---|---|
| Backend coding standard (detailed) | `application-standards/` | Currently covered by root `AGENTS.md` §7 |
| Database standards (detailed) | `database-standards/` | Currently covered by root `AGENTS.md` §10 |
| Frontend standards (detailed) | `frontend-standards/` | Currently covered by root `AGENTS.md` §8 |
| Repository standards | `repository-standards/` | Currently covered by root `AGENTS.md` §12 |
| Security standards (detailed) | `security-standards/` | Currently covered by root `AGENTS.md` §15 |
| Documentation standards | `documentation-standards/` | Currently covered by root `AGENTS.md` §16 |
| Workspace standards | `workspace-standards/` | Currently covered by `README.md` |

> `standards/go-standards/` was removed from the register: Go is not a
> ROOXEL backend standard. See [`../../../ARCHITECTURE.md` §5.1](../../../ARCHITECTURE.md#51-backend-standard).

---

## 5. Creating or Changing a Standard

1. Check whether an existing standard already covers the topic.
2. Prefer updating and consolidating over creating a duplicate document.
3. Record architecture-affecting changes in an ADR under `../decisions/`.
4. Update this register so it always matches reality.
5. Never add a register entry for a document that has not been written.
