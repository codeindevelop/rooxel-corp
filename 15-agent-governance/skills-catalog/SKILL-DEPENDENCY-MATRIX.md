# ROOXEL Skill Dependency Matrix

Defines which registered skills work together for common task types.

- Skills referenced: **the 25 registered in [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md)**
- Last reconciled against the filesystem: 2026-12-07
- Validation: every skill named in this matrix existed with a non-empty
  `SKILL.md` as of 2026-12-04. **Status 2026-12-07: `.agents/skills/` is
  absent — 0 of these skills are currently installed.**

> **Rule:** only reference skills that exist in `.agents/skills/`. If a
> combination names a skill that is not registered, it is invalid.

---

## 1. Entry Point

**`rooxel-context-discovery` is the default first skill for any engineering
task.**

It inspects the actual workspace, repository, instructions, architecture,
standards, ADRs, Git state, and existing implementation before work begins.

> Earlier versions of this document mandated `rooxel-task-router` as
> "ALWAYS FIRST". **That skill does not exist** and has been removed.

---

## 2. Task Combinations

| Task type | Primary skills | Conditional skills |
|---|---|---|
| **New backend feature** | `rooxel-context-discovery`, `rooxel-create-nestjs-feature` | `rooxel-create-api-endpoint`, `rooxel-write-tests`, `rooxel-impact-analysis` |
| **New API endpoint** | `rooxel-context-discovery`, `rooxel-create-api-endpoint` | `rooxel-write-tests`, `rooxel-security-audit`, `rooxel-update-documentation` |
| **Database / schema change** | `rooxel-context-discovery`, `rooxel-create-prisma-migration` | `rooxel-impact-analysis`, `rooxel-write-tests`, `rooxel-update-documentation` |
| **Event-driven workflow** | `rooxel-context-discovery`, `rooxel-implement-event-driven-flow` | `rooxel-write-tests`, `rooxel-security-audit`, `rooxel-update-documentation` |
| **Frontend feature** | `rooxel-context-discovery`, `rooxel-frontend-implementation` | `rooxel-design-system`, `rooxel-responsive-accessibility`, `rooxel-write-tests` |
| **Design system change** | `rooxel-context-discovery`, `rooxel-design-system` | `rooxel-visual-quality-review`, `rooxel-responsive-accessibility`, `rooxel-frontend-implementation` |
| **New product / feature discovery** | `rooxel-context-discovery`, `rooxel-product-discovery` | `rooxel-ux-research`, `rooxel-ux-architecture`, `rooxel-task-planning` |
| **Marketing / public site** | `rooxel-context-discovery`, `rooxel-visual-direction`, `rooxel-awwwards-web-design` | `rooxel-responsive-accessibility`, `rooxel-motion-interaction`, `rooxel-visual-quality-review` |
| **SaaS dashboard / admin UI** | `rooxel-context-discovery`, `rooxel-saas-dashboard-design` | `rooxel-ux-architecture`, `rooxel-frontend-implementation`, `rooxel-responsive-accessibility` |
| **Code review** | `rooxel-code-review` | `rooxel-security-audit`, `rooxel-impact-analysis` |
| **Architecture review** | `rooxel-context-discovery`, `rooxel-review-architecture` | `rooxel-impact-analysis`, `rooxel-code-review`, `rooxel-security-audit` |
| **Security review** | `rooxel-security-audit` | `rooxel-context-discovery`, `rooxel-code-review` |
| **Write tests** | `rooxel-context-discovery`, `rooxel-write-tests` | `rooxel-code-review` |
| **Debug a defect** | `rooxel-context-discovery`, `rooxel-debug-issue` | `rooxel-write-tests` |
| **Refactor a module** | `rooxel-context-discovery`, `rooxel-refactor-module` | `rooxel-impact-analysis`, `rooxel-write-tests`, `rooxel-code-review` |
| **Documentation update** | `rooxel-context-discovery`, `rooxel-update-documentation` | `rooxel-impact-analysis` |
| **Task planning** | `rooxel-context-discovery`, `rooxel-task-planning` | `rooxel-impact-analysis`, `rooxel-product-discovery` |
| **UX / interaction design** | `rooxel-ux-research`, `rooxel-ux-architecture` | `rooxel-motion-interaction`, `rooxel-visual-direction`, `rooxel-responsive-accessibility` |
| **Motion / animation work** | `rooxel-motion-interaction` | `rooxel-frontend-implementation`, `rooxel-visual-quality-review` |
| **Accessibility pass** | `rooxel-responsive-accessibility` | `rooxel-visual-quality-review`, `rooxel-frontend-implementation` |

---

## 3. Dependency Graph

```text
rooxel-context-discovery            (default entry point)
        |
        +-- rooxel-task-planning -------- rooxel-impact-analysis
        |         |                              |
        |         v                              v
        +-- rooxel-product-discovery     rooxel-code-review
        |
        +-- BACKEND
        |     rooxel-create-nestjs-feature
        |     rooxel-create-api-endpoint
        |     rooxel-implement-event-driven-flow
        |     rooxel-create-prisma-migration
        |     rooxel-refactor-module
        |
        +-- FRONTEND / DESIGN
        |     rooxel-frontend-implementation
        |     rooxel-design-system
        |     rooxel-visual-direction
        |     rooxel-awwwards-web-design
        |     rooxel-saas-dashboard-design
        |     rooxel-ux-architecture
        |     rooxel-ux-research
        |     rooxel-motion-interaction
        |     rooxel-responsive-accessibility
        |
        +-- QUALITY
        |     rooxel-review-architecture
        |     rooxel-write-tests
        |     rooxel-debug-issue
        |     rooxel-security-audit
        |     rooxel-visual-quality-review
        |
        +-- DOCUMENTATION
              rooxel-update-documentation
```

---

## 4. Anti-Patterns

- **Loading every skill for every task.** Load only what the task needs.
- **Loading a skill that is not installed.** Check
  [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md) first.
- **Loading an empty or unregistered skill.** Confirm the skill exists in
  `.agents/skills/`, has a non-empty `SKILL.md`, and is registered in
  [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md) before loading it.
- **Using architecture review as a substitute for impact analysis or code
  review.** `rooxel-review-architecture` reviews the current architecture;
  it does not review a diff or predict the impact of a proposed change.
- **Treating a skill as authority over architecture.** Skills provide
  procedures; root [`AGENTS.md`](../../AGENTS.md) and
  [`ARCHITECTURE.md`](../../ARCHITECTURE.md) provide the rules.
- **Skipping `rooxel-context-discovery`** on an unfamiliar repository.

---

## 5. Pre-Execution Validation

Before loading a combination, confirm:

1. Every named skill exists in `.agents/skills/` with a non-empty
   `SKILL.md`.
2. Every named skill appears in
   [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md).
3. The combination matches a task type in §2, or the deviation is
   justified.
4. The root `AGENTS.md` instruction hierarchy has been read.
5. No skill in the combination is being used to bypass a mandatory rule.
