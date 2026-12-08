# ROOXEL Skill Registry

**Authoritative inventory of agent skills registered for this workspace.**

> **⚠ Reconciliation status (2026-12-07):** `.agents/skills/` **does not
> exist** in the current workspace, and no `SKILL.md` file exists anywhere
> in it. Therefore **zero skills are currently installed or discoverable.**
> The 25 entries below record the skills defined by governance; they become
> discoverable only when their directory exists under `.agents/skills/`.
> Per the registry rule below, the filesystem is correct — this discrepancy
> is reported rather than hidden.

- Canonical location: `.agents/skills/` (**absent in this workspace**)
- Skills registered: **25** (installed: **0**)
- Last reconciled against the filesystem: 2026-12-07 (discrepancy found)
- Previous validation: 2026-12-04

> **Registry rule:** this registry must always match `.agents/skills/`. If
> they disagree, **the filesystem is correct** — report the discrepancy and
> fix this file. Never register a skill that does not exist.

---

## 1. How Skills Are Discovered

1. Scan `.agents/skills/` for directories.
2. Read each non-empty `SKILL.md` frontmatter (`name`, `description`).
3. Load only the skills relevant to the current task.

An empty `SKILL.md` is invalid and must not be loaded. A `skills-lock.json`
entry is not an installed skill; only directories under `.agents/skills/` are
discoverable.

Discovery is driven by the filesystem, not by this document. This document
is the curated view used for governance, dependency planning, and review.

---

## 2. Registered Skills (0 installed in this workspace)

> **Status:** none of the skills below is installed — `.agents/skills/` is
> absent. They are the governance-defined inventory to be (re)created.

All 25 registered skills are single-file skills: each directory contains only
`SKILL.md`. None currently has `references/`, `templates/`, or `scripts/`
subdirectories.

### 2.1 Discovery and Planning

| Skill | Status | Description |
|---|---|---|
| `rooxel-context-discovery` | ✅ Active | Discover and inspect the actual ROOXEL workspace, repository, application, module, instructions, architecture, standards, ADRs, Git state, and existing implementation before any engineering task. |
| `rooxel-product-discovery` | ✅ Active | Use when starting a new product feature, application capability, user workflow, SaaS module, or major product improvement. Discover business goals, target users, requirements, user roles, constraints, expected outcomes, and acceptance criteria before design or implementation. |
| `rooxel-task-planning` | ✅ Active | Convert a ROOXEL engineering request into a scoped, testable implementation plan with requirements, affected components, responsible agents, dependencies, risks, and approval conditions. |
| `rooxel-impact-analysis` | ✅ Active | Analyze the architectural, data, API, event, security, operational, and compatibility impact of a proposed ROOXEL change before implementation. |

### 2.2 Backend Engineering

| Skill | Status | Description |
|---|---|---|
| `rooxel-create-nestjs-feature` | ✅ Active | Design and implement a new feature inside an existing ROOXEL NestJS application while preserving its established module structure, Clean Architecture boundaries, and engineering rules. |
| `rooxel-create-api-endpoint` | ✅ Active | Design, implement, test, and document an API endpoint in a ROOXEL application using its established API conventions, contracts, validation, authorization, and versioning rules. |
| `rooxel-implement-event-driven-flow` | ✅ Active | Design and implement reliable ROOXEL event-driven workflows with explicit versioned contracts, transactional outbox where required, idempotent consumers, retries, dead-letter handling, and observability. |
| `rooxel-create-prisma-migration` | ✅ Active | Safely design and create incremental Prisma schema changes and database migrations for the owning ROOXEL service while preserving existing migration history and data. |
| `rooxel-refactor-module` | ✅ Active | Perform controlled, incremental refactoring of an existing ROOXEL module while preserving observable behavior, public contracts, existing functionality, and user changes. |

### 2.3 Frontend, Design and UX

| Skill | Status | Description |
|---|---|---|
| `rooxel-frontend-implementation` | ✅ Active | Use when implementing approved frontend designs, building React components, creating pages, integrating APIs, developing dashboards, forms, navigation, shared UI components, and responsive interfaces. Enforces existing project architecture and centralized ROOXEL Design System usage. |
| `rooxel-design-system` | ✅ Active | Use when creating, extending, reviewing, or maintaining the shared ROOXEL Design System, design tokens, typography, themes, components, reusable UI patterns, component variants, or shared frontend styling. Ensures all applications consume one centralized source of truth. |
| `rooxel-visual-direction` | ✅ Active | Use when establishing a distinctive visual identity for a product, website, landing page, application interface, or major feature. Defines art direction, typography, color application, composition, imagery, visual hierarchy, and brand-specific design decisions. Prevents generic AI-generated interface aesthetics. |
| `rooxel-awwwards-web-design` | ✅ Active | Use when designing distinctive public-facing websites, brand experiences, marketing websites, creative landing pages, product launch pages, and immersive storytelling experiences. Applies high-end digital art direction while preserving usability, accessibility, responsive behavior, performance, and brand consistency. |
| `rooxel-saas-dashboard-design` | ✅ Active | Use when designing SaaS dashboards, user portals, account panels, administrative interfaces, business management applications, analytics screens, data tables, settings pages, and enterprise workflows. Focuses on usability, information density, operational efficiency, permissions, and responsive behavior. |
| `rooxel-ux-architecture` | ✅ Active | Use when designing information architecture, navigation structures, user journeys, multi-step workflows, page hierarchies, application navigation, onboarding, account management, and complex SaaS interactions. |
| `rooxel-ux-research` | ✅ Active | Use when understanding user needs, analyzing usability problems, evaluating existing workflows, designing complex user experiences, or identifying friction in product interactions. |
| `rooxel-motion-interaction` | ✅ Active | Use when designing or implementing animations, page transitions, micro-interactions, hover feedback, scroll-based storytelling, interactive UI states, and advanced motion experiences, with reduced-motion accessibility support. |
| `rooxel-responsive-accessibility` | ✅ Active | Use when designing, implementing, or reviewing responsive layouts, mobile experiences, RTL/LTR interfaces, keyboard interactions, semantic HTML, screen reader support, focus behavior, and WCAG accessibility requirements. Targets WCAG 2.2 AA. |

### 2.4 Quality, Review and Security

| Skill | Status | Description |
|---|---|---|
| `rooxel-code-review` | ✅ Active | Independently review ROOXEL code changes for correctness, architecture violations, regressions, security issues, scope violations, compatibility problems, and missing tests without modifying implementation files. |
| `rooxel-review-architecture` | ✅ Active | Review the implemented ROOXEL architecture against the approved baseline, ownership boundaries, dependency rules, and non-functional requirements, producing evidence-based findings without modifying code or architecture. Authored 2026-12-04; self-validated. Architecture Council sign-off is recorded as a governance follow-up in [`SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./SKILL-GOVERNANCE-COMPLETION-2026-12-04.md). |
| `rooxel-write-tests` | ✅ Active | Design and implement meaningful unit, integration, contract, and end-to-end tests for ROOXEL applications using existing test frameworks and repository conventions. |
| `rooxel-debug-issue` | ✅ Active | Investigate ROOXEL defects using reproducible evidence, logs, source inspection, Git history, and targeted tests to identify root causes and implement minimal safe fixes. |
| `rooxel-security-audit` | ✅ Active | Assess ROOXEL application changes for security weaknesses involving identity, authorization, tenant isolation, input handling, secrets, data exposure, dependencies, APIs, and event processing. |
| `rooxel-visual-quality-review` | ✅ Active | Use after implementing or modifying frontend interfaces, design system components, themes, responsive layouts, and interactive experiences. Reviews visual consistency, typography, spacing, colors, responsive behavior, accessibility, and component states. |

### 2.5 Documentation

| Skill | Status | Description |
|---|---|---|
| `rooxel-update-documentation` | ✅ Active | Update ROOXEL repository, application, API, event, database, configuration, and architecture documentation to reflect verified and approved implementation changes. |

---

## 3. Summary

| Status | Count |
|---|---|
| Active and valid | 25 |
| Broken (empty `SKILL.md`) | 0 |
| **Total directories** | **25** |

---

## 4. Known Gaps

| Gap | Detail |
|---|---|
| No supporting files | Every skill is a single `SKILL.md`. No `references/`, `templates/`, or `scripts/` directories exist. |
| No `rooxel-task-router` | Earlier governance documents instructed agents to load `rooxel-task-router` first. **That skill does not exist.** Use `rooxel-context-discovery` as the entry point instead. |
| `skills-lock.json` | **Resolved 2026-12-04.** The 20 orphaned `emilkowalski/skills` entries were retired from the project lock. They were installed in the predecessor workspace, not in this workspace, and no active ROOXEL skill or workflow depends on them. Evidence and recovery data are in [`SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./SKILL-GOVERNANCE-COMPLETION-2026-12-04.md). |
| Architecture Council sign-off | `rooxel-review-architecture` was authored and self-validated on 2026-12-04. The two-approval Council review required by [`SKILL-AUTHORING-STANDARD.md`](./SKILL-AUTHORING-STANDARD.md) §5 remains an organizational approval step; it is not a claim of this registry. |
| Unregistered skills | None — all 25 registered skills are listed here. **Installed skills: 0** (`.agents/skills/` absent, 2026-12-07) |

---

## 5. Deprecated Registry Content

Earlier revisions of this file registered **16 skills that do not exist**,
including `rooxel-task-router`, `rooxel-workspace-governance`,
`go-microservice-engineering`, `database-ownership-migrations`,
`api-event-contracts`, `kafka-event-driven`, `react-frontend-engineering`,
`shared-package-governance`, `mother-control-plane`,
`kubernetes-infrastructure`, `security-engineering`,
`testing-performance`, `observability-sre`, `documentation-adr`, and
`safe-repository-changes`.

**None of those skills were ever present in `.agents/skills/`.** All have
been removed from this registry. They must not be referenced by active
instructions.

`rooxel-review-architecture` was listed as broken in earlier revisions. It
was **authored, not retired**, on 2026-12-04 and is now registered as active.
The decision record is
[`SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./SKILL-GOVERNANCE-COMPLETION-2026-12-04.md).

See [`../../SKILL-IMPLEMENTATION-REPORT.md`](../SKILL-IMPLEMENTATION-REPORT.md)
for the correction record.

---

## 6. Maintaining This Registry

1. Check [`SKILL-AUTHORING-STANDARD.md`](./SKILL-AUTHORING-STANDARD.md)
   before creating a skill.
2. Create the skill under `.agents/skills/<skill-name>/SKILL.md`.
3. Validate against [`VALIDATION-CHECKLIST.md`](./VALIDATION-CHECKLIST.md).
4. Add the entry to this registry in the correct category.
5. Record relationships in
   [`SKILL-DEPENDENCY-MATRIX.md`](./SKILL-DEPENDENCY-MATRIX.md).
6. Never add an entry for a skill that has not been created.
7. Record authoring, validation, retirement, and lockfile decisions in
   [`SKILL-GOVERNANCE-COMPLETION-2026-12-04.md`](./SKILL-GOVERNANCE-COMPLETION-2026-12-04.md)
   or a later dated governance record.
