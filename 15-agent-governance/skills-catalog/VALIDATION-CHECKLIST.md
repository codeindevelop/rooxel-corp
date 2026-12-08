# ROOXEL Skill Validation Checklist

This checklist must be completed before any skill is accepted into the ROOXEL Agent Skills Catalog.

---

## 1. Structural Validation

### Directory & Files
- [ ] Skill directory exists at `.agents/skills/<skill-name>/`
- [ ] Directory name matches frontmatter `name` (kebab-case)
- [ ] `SKILL.md` exists in skill directory and is non-empty
- [ ] No empty subdirectories (`references/`, `templates/`, `scripts/` only if needed)
- [ ] All referenced supporting files exist

### Frontmatter
- [ ] Valid YAML frontmatter at top of `SKILL.md`
- [ ] `name` field present and matches directory name
- [ ] `description` field present, specific, actionable
- [ ] No extra frontmatter fields beyond the optional lifecycle fields
      `deprecated` and `replacement`
- [ ] `name` is unique across all skills

---

## 2. Content Completeness

### Required Sections (All 14 Present or Explicitly N/A)

| Section | Present | Notes |
|---------|---------|-------|
| 1. Purpose | ☐ | Clear scope statement |
| 2. Activation Conditions | ☐ | Specific triggers listed |
| 3. When Not to Use | ☐ | Explicit exclusions |
| 4. Required Context | ☐ | Links to actual ROOXEL docs |
| 5. Mandatory Architecture Rules | ☐ | Non-negotiable ROOXEL laws |
| 6. Execution Workflow | ☐ | Numbered steps with decisions |
| 7. Implementation Guidelines | ☐ | Patterns, code examples |
| 8. Validation Requirements | ☐ | Checklist with measurable items |
| 9. Security Considerations | ☐ | Security implications covered |
| 10. Documentation Requirements | ☐ | What docs to update |
| 11. Prohibited Actions | ☐ | Explicit NEVER rules |
| 12. Definition of Done | ☐ | Measurable criteria |
| 13. Related Skills | ☐ | Dependencies listed |
| 14. Canonical ROOXEL References | ☐ | Links to architecture docs |

### Section Quality

- [ ] No empty sections (all have substantive content)
- [ ] No generic advice ("follow best practices", "write clean code")
- [ ] All ROOXEL references resolve to actual documents
- [ ] Code examples use real ROOXEL patterns (not hypothetical)
- [ ] Activation conditions are specific enough for automatic detection
- [ ] "When Not to Use" prevents misapplication
- [ ] Mandatory rules reference actual ROOXEL laws from `AGENTS.md`

---

## 3. Actionability Validation

### Workflow Executability
- [ ] Steps are sequential and unambiguous
- [ ] Decision points have clear criteria
- [ ] Agent can execute without human clarification
- [ ] No steps require "judgment" without criteria

### Implementation Guidelines
- [ ] At least 3 concrete code/configuration examples
- [ ] Examples use ROOXEL conventions (paths, naming, patterns)
- [ ] Examples are copy-pasteable starting points
- [ ] Anti-patterns shown with corrections

### Validation Checklist
- [ ] At least 10 validation items
- [ ] Items are measurable (not subjective)
- [ ] Items cover: code quality, testing, security, docs, architecture
- [ ] Checkboxes are actionable (agent can verify each)

---

## 4. Architecture Compliance

### ROOXEL Laws Enforcement
- [ ] NestJS/TypeScript backend enforced (if backend skill) — Go is not a ROOXEL backend standard
- [ ] React+TypeScript frontend enforced (if frontend skill)
- [ ] Database-per-service enforced (if data skill)
- [ ] Control-plane isolation enforced (if control-plane work) — Mother must not depend on application business logic
- [ ] Centralized platform-level migrations enforced (if migration skill)
- [ ] Contract-driven communication enforced (if API/event skill)
- [ ] Non-destructive execution enforced (if modification skill)

### Cross-References
- [ ] References `ARCHITECTURE.md` with section numbers
- [ ] References `AGENTS.md` (root) with section numbers
- [ ] References repository-specific docs where applicable
- [ ] References `14-documentation/rooxel-documentation/decisions/template.md` for ADR skills
- [ ] No references to non-existent documents

---

## 5. Skill Integration

### Related Skills Accuracy
- [ ] All listed related skills exist in registry
- [ ] Dependencies are accurate (not missing, not excessive)
- [ ] Complementary skills identified
- [ ] No circular dependencies

### Dependency Matrix Entry
- [ ] Entry added to `SKILL-DEPENDENCY-MATRIX.md`
- [ ] Primary/conditional classification correct
- [ ] Task type combinations include this skill

### Registry Entry
- [ ] Entry added to `SKILL-REGISTRY.md`
- [ ] Registry row includes Skill ID, Status, and Description
- [ ] Status set to "Active"
- [ ] Authoring and validation are recorded in the dated governance
      completion record
- [ ] A `skills-lock.json` entry is not treated as an installed skill

---

## 6. Security & Safety

### Security Considerations Section
- [ ] Identifies security implications of skill domain
- [ ] References `rooxel-security-audit` skill if applicable
- [ ] Specifies secure defaults
- [ ] Identifies common vulnerabilities in domain

### Safe Changes Integration
- [ ] References root `AGENTS.md` §12 Repository Safety
- [ ] Includes non-destructive workflow steps
- [ ] Prohibits destructive actions explicitly

---

## 7. Documentation Quality

### Writing Standards
- [ ] Active voice throughout
- [ ] Present tense
- [ ] Concise sentences (one idea each)
- [ ] Specific metrics over vague descriptions
- [ ] Runnable examples (tested)

### Formatting
- [ ] Consistent heading hierarchy (H1→H2→H3)
- [ ] Code blocks with language tags
- [ ] Tables for structured data
- [ ] Mermaid diagrams where helpful
- [ ] No markdown linting errors

---

## 8. Review & Approval

### Self-Review (Author)
- [ ] All above checks passed
- [ ] Skill tested by author (simulated task execution)
- [ ] No known gaps or TODOs

### Architecture Council Review
- [ ] Minimum 2 approvals from Architecture Council
- [ ] No unresolved blocking concerns
- [ ] Security review completed (if security-related)
- [ ] Discovery test: the skill's `description` selects it for a
      representative task

### Final Sign-Off
- [ ] All checklist items ✅
- [ ] Skill added to catalog
- [ ] Registry updated
- [ ] Dependency matrix updated
- [ ] Announcement to agent users

---

## 9. Post-Activation Monitoring

### 30-Day Review
- [ ] Skill invoked correctly by agents
- [ ] No misapplication detected
- [ ] Feedback collected from agent runs
- [ ] Updates made if needed

### Quarterly Review
- [ ] Skill still relevant to ROOXEL architecture
- [ ] References still valid
- [ ] Examples still current
- [ ] Validation criteria still appropriate

---

## 10. Rejection Criteria

A skill will be REJECTED if:

| Criterion | Details |
|-----------|---------|
| **Generic Content** | Contains "best practices", "clean code", "make it scalable" without ROOXEL specifics |
| **Missing Sections** | Any of 14 required sections absent without N/A justification |
| **No Actionable Workflow** | Steps require human judgment without criteria |
| **Architecture Violation** | Contradicts ROOXEL laws in `AGENTS.md` |
| **Duplicate Coverage** | Overlaps significantly with existing skill |
| **Invalid References** | Links to non-existent ROOXEL docs |
| **No Validation** | Definition of Done not measurable |
| **Unsafe Patterns** | Allows destructive operations without safeguards |
| **Incomplete Examples** | < 3 code examples or examples untested |
| **Registry Failure** | Not registered in catalog properly |

---

## Validation Record Template

```
## Skill Validation Record

**Skill**: <skill-name>
**Version**: <version>
**Author**: @<author>
**Date**: YYYY-MM-DD

### Structural
- [ ] Directory structure
- [ ] Frontmatter valid
- [ ] No empty dirs

### Content
- [ ] All 14 sections
- [ ] No generic advice
- [ ] 3+ code examples
- [ ] 10+ validation items
- [ ] 5+ ROOXEL refs

### Actionability
- [ ] Executable workflow
- [ ] Measurable done criteria
- [ ] Decision criteria clear

### Compliance
- [ ] ROOXEL laws enforced
- [ ] Cross-refs valid
- [ ] Security covered
- [ ] Safe changes integrated

### Integration
- [ ] Related skills accurate
- [ ] Dependency matrix entry
- [ ] Registry entry

### Review
- [ ] Author self-review
- [ ] Council approval 1: @<reviewer1>
- [ ] Council approval 2: @<reviewer2>
- [ ] Security review (if needed): @<sec-reviewer>

### Decision
☐ APPROVED — Added to catalog
☐ REJECTED — Reason: _______________

**Approved By**: @<council-member>
**Date**: YYYY-MM-DD
```