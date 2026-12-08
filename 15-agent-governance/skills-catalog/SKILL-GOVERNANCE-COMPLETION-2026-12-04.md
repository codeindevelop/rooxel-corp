# Skills Governance Completion — 2026-12-04

**Scope:** Phase 1 — resolve the empty `rooxel-review-architecture` skill and
the 20 unresolved third-party entries in `skills-lock.json`; reconcile the
skill registry, dependency matrix, authoring standard, validation checklist,
and root discovery instructions.

**Status:** Complete for both assigned defects. The two-approval Architecture
Council review of the new skill remains an organizational approval step.

---

## 1. Method and Evidence

The filesystem was treated as the source of truth, as required by root
`AGENTS.md` §20.2 and `15-agent-governance/AGENTS.md`.

1. Enumerated every directory under `.agents/skills/`.
2. Parsed every `SKILL.md` frontmatter and file size.
3. Searched the workspace for references to `rooxel-review-architecture` and
   to each of the 20 third-party skill names.
4. Inspected the project skill-management mechanism:
   - `.agents/skills/` is the only discoverable workspace skill location.
   - `skills-lock.json` is a **version 2 project lock** produced by the
     [`skills` CLI](https://www.npmjs.com/package/skills) (`npx skills`).
   - The global installer state is a separate file at
     `~/.agents/.skill-lock.json` (version 3).
   - A project lock entry records provenance for a skill that the CLI
     installs into `.agents/skills/<name>/`; it is not itself an installed
     skill.
5. Compared the current workspace with the predecessor workspace
   `../Old-rooxel`, which contains the same 25 `rooxel-*` skill directories
   and all 20 third-party skill directories.
6. Verified the `computedHash` of every lock entry against the installed
   folder in `../Old-rooxel/.agents/skills/` using the algorithm documented
   by the `skills` CLI README.

### 1.1 Verified facts

| Fact | Evidence |
|---|---|
| Current workspace skill directories | 25, all named `rooxel-*` |
| Non-empty `SKILL.md` files before this phase | 24 of 25 |
| Empty `SKILL.md` | `.agents/skills/rooxel-review-architecture/SKILL.md` (0 bytes) |
| References to `rooxel-review-architecture` | Registry, dependency matrix, catalog README, domain README, and implementation report — all described it as broken; no skill depends on it |
| Third-party skills installed in this workspace | 0 |
| Third-party skills installed in `../Old-rooxel` | 20 of 20 |
| Lock hashes matching predecessor folders | 20 of 20 (`computedHash` exact match) |
| Active ROOXEL skills referencing the 20 third-party names | 0 |
| Manifest entries declaring the 20 third-party skills | 0 |

> `../Old-rooxel` is outside this workspace and is not a dependency. It was
> inspected only as provenance evidence for the copied lockfile.

---

## 2. `rooxel-review-architecture` Decision

### 2.1 Decision

**Authored.** The skill directory and file were preserved and the `SKILL.md`
was written to the authoring standard on 2026-12-04. The skill is registered
as active.

### 2.2 Why authoring was justified

The responsibility is distinct from every existing local skill:

| Existing skill | Responsibility | Why it does not cover architecture review |
|---|---|---|
| `rooxel-impact-analysis` | Impact of a **proposed change** before implementation | Prospective and change-specific; it does not assess the current system-wide architecture. |
| `rooxel-code-review` | Review of an **implementation diff** | Focused on correctness, scope, and code quality in a change; not a boundary and ownership review of the current system. |
| `rooxel-security-audit` | Security weaknesses in an approved scope | Security-specific; it does not evaluate dependency direction, cohesion, contracts, or standards conformance as a whole. |
| `rooxel-task-planning` | Produce an implementation plan | Planning, not independent review. |
| `rooxel-context-discovery` | Evidence gathering | Input to review, not the review procedure or report. |

The root `AGENTS.md` §20.3 assigns the Architect agent architecture analysis
and design proposals, and §20.4 keeps that role read-only by default. A
read-only architecture-review procedure therefore fills a real workflow gap.
It also gives the existing "Architecture review" row in the dependency matrix
a real primary skill instead of an improvised combination.

### 2.3 Scope of the authored skill

The skill defines:

- Explicit activation and exclusion conditions.
- A read-only, evidence-based review workflow.
- Boundary, dependency-direction, ownership, contract, data, frontend,
  security, reliability, scalability, observability, maintainability, and
  standards-conformance checks.
- An implementation-status vocabulary that distinguishes **implemented**,
  **partial**, **planned**, **absent**, and **unknown**.
- A severity model and a finding record with evidence, impact, recommendation,
  confidence, and approval requirement.
- Prohibitions against modifying code or architecture, overriding
  `AGENTS.md`, or duplicating impact analysis, code review, and security
  audit.
- Validation requirements, security considerations, documentation rules,
  definition of done, related skills, and canonical references.

### 2.4 Files changed

| File | Change |
|---|---|
| `.agents/skills/rooxel-review-architecture/SKILL.md` | Authored (was 0 bytes) |
| `15-agent-governance/skills-catalog/SKILL-REGISTRY.md` | Registered as active; summary and gaps updated |
| `15-agent-governance/skills-catalog/SKILL-DEPENDENCY-MATRIX.md` | Added as primary architecture-review skill; removed obsolete "do not load" rule |
| `15-agent-governance/skills-catalog/README.md` | Updated inventory and task selection |
| `15-agent-governance/README.md` | Updated status and open items |
| `15-agent-governance/SKILL-IMPLEMENTATION-REPORT.md` | Marked the defect resolved; preserved historical claims |
| `AGENTS.md` | Added the empty-skill and lockfile discovery rules to §20.2 |

### 2.5 Validation result

The authored skill was checked against the authoring standard:

- Frontmatter has only `name` and `description`; `name` matches the directory.
- All 14 required sections are present.
- The file is non-empty and resolves all 16 relative canonical references
  (root `AGENTS.md`, `ARCHITECTURE.md`, `README.md`, the standards register,
  the ADR template, and the skill-governance documents).
- It contains executable review steps, a boundary matrix, a finding record,
  a severity model, a report template, read-only evidence commands, and 18
  validation checks.
- It does not modify code, does not approve architecture changes, and does
  not duplicate the responsibilities of neighbouring skills.

**Architecture Council approval:** not claimed. The authoring standard §5
requires two Council approvals. This record documents authoring and
self-validation only; the approval is a governance follow-up.

---

## 3. `skills-lock.json` Audit

### 3.1 What the lockfile is

`skills-lock.json` version 2 is a project lock used by the `skills` CLI. Each
entry records the source repository, source commit, skill path, and a
`computedHash` over the installed skill folder. The CLI can restore entries
into `.agents/skills/`; the lock entry alone does not make a skill
discoverable.

The current global installer state is `~/.agents/.skill-lock.json`
(version 3). The project lock is therefore not the mechanism that discovers
the 159 globally installed skills, and it is not the mechanism that
discovers the 25 `rooxel-*` skills either.

### 3.2 Evidence for every entry

For all 20 entries:

- The skill directory is **absent** from `/Users/hadi/projects/rooxel/.agents/skills/`.
- The skill directory is **present** at
  `/Users/hadi/projects/Old-rooxel/.agents/skills/<name>/`.
- The lock `computedHash` matches the predecessor folder exactly (20/20).
- No file under `.agents/skills/rooxel-*` references the skill.
- No active workflow, registry entry, dependency matrix row, package
  manifest, or configuration requires the skill.
- The source is the same third-party pack (`emilkowalski/skills`) at commit
  `64eb3deb9a5fbfa041faf783e0bc3fd635872e9c`.

The lockfile in this workspace is therefore a copied artifact from the
predecessor workspace. The 20 skills were not installed here, and nothing in
the current workspace depends on them.

### 3.3 Classification table

All entries are classified `UNUSED` in this workspace: valid source data, no
current installation, and no dependency. They are not classified
`DUPLICATE` because functional equivalence with the local ROOXEL skills was
not established; they are not classified `INVALID` because their source,
commit, and hashes are verifiable. They are not `REQUIRED_BUT_MISSING`
because no active ROOXEL workflow requires them.

| # | Skill | Classification | Evidence | Final decision |
|---|---|---|---|---|
| 1 | `animate` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 2 | `animate-expo` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 3 | `animation-performance` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 4 | `animation-vocabulary` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 5 | `apple-design` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 6 | `ask-emil` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 7 | `ask-sonner` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 8 | `break-ui` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 9 | `choreograph` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 10 | `emil-design-eng` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 11 | `find-animation-opportunities` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 12 | `gestures` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 13 | `improve-animations` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 14 | `learn-taste` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 15 | `mobile-native` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 16 | `pick-ui-library` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 17 | `prototype` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 18 | `remove-animations` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 19 | `review-animations` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |
| 20 | `write-swift` | `UNUSED` | Absent here; hash matches `../Old-rooxel`; no reference | Retire from project lock |

### 3.4 Final lockfile state

`skills-lock.json` now records zero project-installed third-party skills:

```json
{
  "version": 2,
  "skills": {}
}
```

No third-party skill was installed, downloaded, executed, or added to
`.agents/skills/`. No local skill was changed to accommodate a third-party
dependency.

### 3.5 How to restore a skill if it is later needed

This is a future, approved action, not part of this phase. A maintainer can
re-add an entry from the recovery data below with the `skills` CLI, for
example:

```bash
npx skills add emilkowalski/skills --skill animate
```

The command must be reviewed and approved before it is run. Do not restore
all 20 entries speculatively.

### 3.6 Recovery data — retired entries (verbatim)

```json
{
  "animate": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/animate/SKILL.md",
    "computedHash": "c622e29fa956aea703dc4e2b8726d9a017d438beb284a60bc3fdb2540c602102"
  },
  "animate-expo": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/animate-expo/SKILL.md",
    "computedHash": "f221c9cfe03d9255ac3e2383bfb8b1481036142fe2fe9567403eb071d21092bb"
  },
  "animation-performance": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/animation-performance/SKILL.md",
    "computedHash": "1ff92f577fc2b7781ed622fd4eb5e514c252cf5cb95c3661743cd127ee01290a"
  },
  "animation-vocabulary": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/animation-vocabulary/SKILL.md",
    "computedHash": "e1d19134dc63dfb09379f7b42557b63b6123becdd36d15bae991d0b6ca5b2110"
  },
  "apple-design": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/apple-design/SKILL.md",
    "computedHash": "163ba8b42c7d9d5ccb08674266d4727c9ec610b9d876c906b1f29ce5e0d933da"
  },
  "ask-emil": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/ask-emil/SKILL.md",
    "computedHash": "e7a92fe034a4151a27fbe2fad8813ffd18a9c98d6db8689930a1fdb3a7d536f5"
  },
  "ask-sonner": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/ask-sonner/SKILL.md",
    "computedHash": "9e82788679f5f71c9e0686b66200565c3f4e47037a06b9d1e94567ed42361bbc"
  },
  "break-ui": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/break-ui/SKILL.md",
    "computedHash": "f089f3663e197fb4e106249df70e815a96e3236520a2e1c0919d1694816baca8"
  },
  "choreograph": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/choreograph/SKILL.md",
    "computedHash": "a33a7cf57eacff502f833778eed62244fb5a890bb25124dacde73bcf8716218c"
  },
  "emil-design-eng": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/emil-design-eng/SKILL.md",
    "computedHash": "e1b377ccde1d32743d1d3f7d8626629deb8055c9114d180c184697928cc66cc6"
  },
  "find-animation-opportunities": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/find-animation-opportunities/SKILL.md",
    "computedHash": "9ec1c8c622b2c3caf9bda1712440e25dd4f9bc6da1207db4fa80b784aa319186"
  },
  "gestures": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/gestures/SKILL.md",
    "computedHash": "f17aa90d244bed37d09a608f9b8f58cd7a8dd6b9ff1a06fe2217f6f242c624f7"
  },
  "improve-animations": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/improve-animations/SKILL.md",
    "computedHash": "5c33add82a79754bec0d7ee3376525e24e77b34575d5ae29d0c204f730356eab"
  },
  "learn-taste": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/learn-taste/SKILL.md",
    "computedHash": "edaec540d02abdad48727b7d769574d0ee42e79304826c899a7aba90ef0197c1"
  },
  "mobile-native": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/mobile-native/SKILL.md",
    "computedHash": "2f55a258f185314d585cb6a3514a66c15e9cfc8cd45c936284c4fb7374603d7e"
  },
  "pick-ui-library": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/pick-ui-library/SKILL.md",
    "computedHash": "3bc44e7faccb949583f4af6c8a15b5a50acc04a5e656f5168a96e5aa43e9f3cd"
  },
  "prototype": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/prototype/SKILL.md",
    "computedHash": "00fb13a91dbb746e2be91ae4dd67c4cc1f9907351f2d404a0cc6c849be1ebd95"
  },
  "remove-animations": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/remove-animations/SKILL.md",
    "computedHash": "22491898575c9eed57fc1add66a072bfb5ed2cc946289c54f41c3d10b6be4204"
  },
  "review-animations": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/review-animations/SKILL.md",
    "computedHash": "50f1de2394b88bb3433eca1e30da6866a4e310963d872a66af20ca77fd77f07d"
  },
  "write-swift": {
    "source": "emilkowalski/skills",
    "commit": "64eb3deb9a5fbfa041faf783e0bc3fd635872e9c",
    "sourceType": "github",
    "skillPath": "skills/write-swift/SKILL.md",
    "computedHash": "8e4baab8638930f60e44545f9cc2ec61b0ee18b1b9b18aafe29ebc0bdd6972b8"
  }
}
```

---

## 4. Governance Consistency Changes

| Document | Change |
|---|---|
| `AGENTS.md` §20.2 | States that an empty `SKILL.md` is invalid and a lockfile entry is not an installed skill. |
| `15-agent-governance/AGENTS.md` | Added the lockfile rule and linked this record. |
| `15-agent-governance/README.md` | Updated status, governance-file table, and open items. |
| `15-agent-governance/SKILL-IMPLEMENTATION-REPORT.md` | Marked both defects resolved; preserved original claims in §6 and added §8. |
| `skills-catalog/README.md` | Updated inventory, task selection, governance-file table, and non-negotiable rules. |
| `skills-catalog/SKILL-REGISTRY.md` | Registered `rooxel-review-architecture` as active; 25 active / 0 broken; recorded lockfile resolution and Council follow-up. |
| `skills-catalog/SKILL-DEPENDENCY-MATRIX.md` | Added the architecture-review combination and removed the obsolete "do not load" rule. |
| `skills-catalog/SKILL-AUTHORING-STANDARD.md` | Reconciled frontmatter, section, registry, and deprecation rules with the validation checklist. |
| `skills-catalog/VALIDATION-CHECKLIST.md` | Added non-empty `SKILL.md`; removed the undefined "Task Router" and version-field requirements; clarified lifecycle and registry fields. |

Historical correction records were preserved. No deprecated or fictional
skill name was reintroduced as an active skill.

---

## 5. Validation Commands and Results

Executed on 2026-12-04:

| Check | Command (summary) | Result |
|---|---|---|
| Skill count and emptiness | Enumerated `.agents/skills/*/SKILL.md` and checked size | 25 directories; 25 non-empty after authoring |
| Frontmatter name match | Parsed `name` from each `SKILL.md` and compared with directory | 25/25 match |
| Registry coverage | Compared registry skill IDs with directories | 25/25 registered; 0 unregistered |
| Dependency references | Extracted every `rooxel-*` name from the matrix and checked disk | All resolve |
| Markdown links | Resolved relative links in changed governance docs | All resolve |
| Lockfile JSON | Parsed `skills-lock.json` | Valid JSON, version 2, zero entries |
| Retired entry hashes | Recomputed folder hashes in `../Old-rooxel` | 20/20 exact match |
| No accidental skill edits | Compared SHA-256 of all skill files before/after | Only `rooxel-review-architecture/SKILL.md` changed |
| Scope safety | Checked changed paths against source/manifests/database/infrastructure | No such file changed |

The exact command output is recorded in the final phase report. This document
records the checks and their outcomes; it does not claim a check that was not
run.

---

## 6. Remaining Decisions

1. **Architecture Council approval** for `rooxel-review-architecture` — two
   approvals are required by the authoring standard. The skill is authored
   and self-validated but the organizational approval has not been claimed.
2. **Optional third-party adoption** — if a team wants any of the 20 retired
   skills, add it through the `skills` CLI after review. Do not restore all
   entries by default.

No other decision is required to close the two defects assigned to this
phase.
