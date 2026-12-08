# ROOXEL Skills Catalog

Governance documentation for the agent skills installed in this workspace.

- Skills live in: `.agents/skills/`
- Authoritative inventory: [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md)
- Last reconciled against the filesystem: 2026-12-07

> **Correction:** earlier revisions of this catalog described a 16-skill
> system (`rooxel-task-router`, `go-microservice-engineering`,
> `database-ownership-migrations`, and others) and instructed agents to load
> `rooxel-task-router` first. **None of those skills exist in this
> workspace.** The catalog now reflects the 25 governance-registered
> skills.
>
> **Current state (2026-12-07):** `.agents/skills/` **does not exist** in
> this workspace, so **0 skills are installed or discoverable**. The 25
> entries in the registry become live only when their directories are
> (re)created under `.agents/skills/`.

---

## 1. Directory Layout

```text
15-agent-governance/
├── AGENTS.md                          # Domain instructions
├── README.md                          # Domain overview
├── SKILL-IMPLEMENTATION-REPORT.md     # Correction record
└── skills-catalog/
    ├── README.md                      # This document
    ├── SKILL-REGISTRY.md              # Authoritative skill inventory
    ├── SKILL-AUTHORING-STANDARD.md    # Standard for creating skills
    ├── SKILL-DEPENDENCY-MATRIX.md     # Which skills work together
    ├── VALIDATION-CHECKLIST.md        # Skill validation requirements
    └── SKILL-GOVERNANCE-COMPLETION-2026-12-04.md  # Authoring and lockfile audit record
```

Registered skills (intended layout — `.agents/skills/` is **absent** in the
current workspace, so none is installed):

```text
.agents/skills/
├── rooxel-context-discovery/SKILL.md
├── rooxel-product-discovery/SKILL.md
├── rooxel-task-planning/SKILL.md
├── rooxel-impact-analysis/SKILL.md
├── rooxel-create-nestjs-feature/SKILL.md
├── rooxel-create-api-endpoint/SKILL.md
├── rooxel-implement-event-driven-flow/SKILL.md
├── rooxel-create-prisma-migration/SKILL.md
├── rooxel-refactor-module/SKILL.md
├── rooxel-frontend-implementation/SKILL.md
├── rooxel-design-system/SKILL.md
├── rooxel-visual-direction/SKILL.md
├── rooxel-awwwards-web-design/SKILL.md
├── rooxel-saas-dashboard-design/SKILL.md
├── rooxel-ux-architecture/SKILL.md
├── rooxel-ux-research/SKILL.md
├── rooxel-motion-interaction/SKILL.md
├── rooxel-responsive-accessibility/SKILL.md
├── rooxel-code-review/SKILL.md
├── rooxel-review-architecture/SKILL.md
├── rooxel-write-tests/SKILL.md
├── rooxel-debug-issue/SKILL.md
├── rooxel-security-audit/SKILL.md
├── rooxel-visual-quality-review/SKILL.md
└── rooxel-update-documentation/SKILL.md
```

All 25 registered skills are single-file skills with non-empty `SKILL.md`
files. None has `references/`, `templates/`, or `scripts/` subdirectories.

> **Status (2026-12-07):** the `.agents/skills/` directory is **absent**
> from the current workspace, so none of these skills is installed or
> discoverable today. See [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md).

---

## 2. Discovery Protocol

1. Scan `.agents/skills/` for directories.
2. Read each `SKILL.md` frontmatter (`name`, `description`).
3. Match the task against the descriptions.
4. Load only the skills relevant to the task.
5. Confirm the skill appears in [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md).

**The filesystem is the source of truth.** If the registry and the
directory disagree, report the discrepancy — do not load a skill that is
not on disk.

---

## 3. Loading Protocol

```text
START
  │
  ▼
Read root AGENTS.md (instruction hierarchy)
  │
  ▼
rooxel-context-discovery          ← default entry point
  │
  ▼
Select task-specific skills from SKILL-DEPENDENCY-MATRIX.md
  │
  ▼
Confirm each skill exists and its SKILL.md is non-empty
  │
  ▼
Load only the selected skills
  │
  ▼
EXECUTE — skills provide procedures, never override standards
  │
  ▼
Report per root AGENTS.md §19
```

Never load every available skill without a reason.

---

## 4. Skill Selection by Task Type

| Task type | Skills |
|---|---|
| Understand an unfamiliar repository | `rooxel-context-discovery` |
| Plan a change | `rooxel-task-planning`, `rooxel-impact-analysis` |
| New backend feature | `rooxel-create-nestjs-feature`, `rooxel-create-api-endpoint` |
| Database schema change | `rooxel-create-prisma-migration` |
| Event-driven workflow | `rooxel-implement-event-driven-flow` |
| Frontend feature | `rooxel-frontend-implementation`, `rooxel-design-system` |
| Design system work | `rooxel-design-system`, `rooxel-visual-quality-review` |
| Public/marketing site | `rooxel-visual-direction`, `rooxel-awwwards-web-design` |
| SaaS dashboard | `rooxel-saas-dashboard-design`, `rooxel-ux-architecture` |
| Accessibility | `rooxel-responsive-accessibility` |
| Code review | `rooxel-code-review` |
| Architecture review | `rooxel-review-architecture`, `rooxel-context-discovery` |
| Security review | `rooxel-security-audit` |
| Write tests | `rooxel-write-tests` |
| Debug a defect | `rooxel-debug-issue` |
| Refactor | `rooxel-refactor-module` |
| Documentation update | `rooxel-update-documentation` |

Full combinations: [`SKILL-DEPENDENCY-MATRIX.md`](./SKILL-DEPENDENCY-MATRIX.md).

---

## 5. Adding, Updating, or Deprecating a Skill

### Add

1. Check [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md) for duplicates.
2. Follow [`SKILL-AUTHORING-STANDARD.md`](./SKILL-AUTHORING-STANDARD.md).
3. Create `.agents/skills/<skill-name>/SKILL.md`.
4. Run [`VALIDATION-CHECKLIST.md`](./VALIDATION-CHECKLIST.md).
5. Architecture Council review.
6. Add the entry to [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md).
7. Update [`SKILL-DEPENDENCY-MATRIX.md`](./SKILL-DEPENDENCY-MATRIX.md).

### Update

Edit the `SKILL.md`, re-run the validation checklist, and confirm the
registry description still matches.

### Deprecate

Add `deprecated` and `replacement` frontmatter, move the registry entry to
a deprecated section, and remove it from the dependency matrix. **Do not
delete the directory** without explicit approval.

---

## 6. Governance Files

| File | Purpose |
|---|---|
| [`SKILL-REGISTRY.md`](./SKILL-REGISTRY.md) | Which skills exist |
| [`SKILL-AUTHORING-STANDARD.md`](./SKILL-AUTHORING-STANDARD.md) | How to write one |
| [`SKILL-DEPENDENCY-MATRIX.md`](./SKILL-DEPENDENCY-MATRIX.md) | Which skills combine |
| [`VALIDATION-CHECKLIST.md`](./VALIDATION-CHECKLIST.md) | Acceptance criteria |
| [`SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./SKILL-GOVERNANCE-COMPLETION-2026-12-04.md) | Architecture-review authoring decision, lockfile audit, and validation evidence |
| [`../../SKILL-IMPLEMENTATION-REPORT.md`](../SKILL-IMPLEMENTATION-REPORT.md) | Correction record |

---

## 7. Non-Negotiable Rules

1. **No skill without a registry entry** — every skill in
   `.agents/skills/` must be registered.
2. **No registry entry without a skill** — never register a skill that
   does not exist on disk.
3. **No skill without validation** — all skills must pass
   [`VALIDATION-CHECKLIST.md`](./VALIDATION-CHECKLIST.md).
4. **No skill without authoring compliance** — follow
   [`SKILL-AUTHORING-STANDARD.md`](./SKILL-AUTHORING-STANDARD.md).
5. **Dependency matrix current** — it must reflect actual skill
   relationships.
6. **Skills never override standards** — root [`AGENTS.md`](../../AGENTS.md)
   and [`ARCHITECTURE.md`](../../ARCHITECTURE.md) take precedence.
7. **An empty `SKILL.md` is invalid** — never load or register it as active.
8. **A lockfile entry is not an installed skill** — only directories under
   `.agents/skills/` are discoverable. See
   [`SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./SKILL-GOVERNANCE-COMPLETION-2026-12-04.md)
   for the retired third-party entries.
