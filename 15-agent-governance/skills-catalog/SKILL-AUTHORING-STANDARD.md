# ROOXEL Skill Authoring Standard

This document defines the mandatory process and standards for creating new ROOXEL Agent Skills.

---

## 1. Skill Creation Process

### When to Create a New Skill

Create a new skill when:
- A distinct engineering domain lacks skill coverage
- Multiple agents need the same specialized guidance
- The domain has reusable workflows, standards, and validation criteria
- The skill would be invoked independently (not just as part of another skill)

### Do NOT Create a Skill When:
- The guidance is already covered by existing skills
- The domain is too narrow (single task, not a capability)
- The content would be generic advice without actionable workflows
- It would duplicate or conflict with existing skills

---

## 2. Skill Structure Requirements

### Directory Structure

```
.agents/skills/<skill-name>/
├── SKILL.md                    # Main skill document (REQUIRED)
├── references/                 # Detailed standards, patterns (OPTIONAL)
│   ├── <topic>-standard.md
│   └── ...
├── templates/                  # Reusable templates (OPTIONAL)
│   ├── <template-name>.md
│   └── ...
└── scripts/                    # Automation scripts (OPTIONAL)
    └── <script-name>.sh
```

**Rules**:
- Skill directory name = skill ID (kebab-case)
- `SKILL.md` is mandatory and must be non-empty
- Subdirectories only when needed (no empty directories)
- No duplicate content across skills

### Frontmatter (MANDATORY)

```yaml
---
name: <skill-name>              # Must match directory name, kebab-case
description: <description>      # When to activate, specific & actionable
---
```

**Requirements**:
- `name` unique across all skills
- `description` explains exact activation conditions
- No additional frontmatter fields, except the optional lifecycle fields
  `deprecated: true` and `replacement: <skill-id>` during deprecation

---

## 3. SKILL.md Content Standard

### Required Sections (Where Applicable)

Every `SKILL.md` MUST contain all fourteen sections:

1. **Purpose** — What the skill does, its scope
2. **Activation Conditions** — When to load this skill (specific triggers)
3. **When Not to Use** — Explicit exclusions
4. **Required Context** — Documents/skills to read first
5. **Mandatory Architecture Rules** — Non-negotiable ROOXEL rules
6. **Execution Workflow** — Step-by-step process
7. **Implementation Guidelines** — Detailed patterns, code examples
8. **Validation Requirements** — Checklist for completion
9. **Security Considerations** — Security implications
10. **Documentation Requirements** — What docs to update
11. **Prohibited Actions** — Explicit NEVER rules
12. **Definition of Done** — Completion criteria
13. **Related Skills** — Dependencies and complementary skills
14. **Canonical ROOXEL References** — Links to architecture docs

### Section Guidelines

- **Mark non-applicable sections explicitly** — Write "Not applicable" with
  a reason. Do not omit the heading or leave it empty
- **Be specific** — Replace "follow best practices" with concrete procedures
- **Reference actual ROOXEL docs** — Link to `ARCHITECTURE.md` and root `AGENTS.md`
- **Include code examples** — Show actual patterns from ROOXEL codebase
- **Define validation** — Measurable completion criteria

### Writing Style

- **Direct and actionable** — "Do X" not "Consider doing X"
- **Imperative mood** — "Validate input" not "Input should be validated"
- **ROOXEL-specific** — Reference actual services, paths, conventions
- **No generic advice** — Every statement must be ROOXEL-contextualized

---

## 4. Content Quality Standards

### Mandatory Content Elements

| Element | Requirement |
|---------|-------------|
| **Workflow Steps** | Numbered, sequential, with decision points |
| **Code Examples** | Real ROOXEL patterns, not hypothetical |
| **Validation Checklist** | Checkboxes with specific criteria |
| **Architecture References** | Links to actual ROOXEL docs |
| **Prohibited Patterns** | Explicit NEVER rules with alternatives |
| **Done Criteria** | Measurable, verifiable |

### Prohibited Content

| Content | Reason |
|---------|--------|
| "Follow best practices" | Too vague |
| "Write clean code" | Not actionable |
| "Make it scalable" | Not measurable |
| Generic framework advice | Not ROOXEL-specific |
| Hypothetical examples | Must use real ROOXEL patterns |
| Placeholder content | No stubs or TODOs |

### Minimum Viable Skill

A skill is NOT complete without:
- [ ] Valid frontmatter
- [ ] All 14 sections (or explicit N/A)
- [ ] At least 3 code/configuration examples
- [ ] Validation checklist with 10+ items
- [ ] 5+ canonical ROOXEL references
- [ ] Related skills listed
- [ ] No empty directories

---

## 5. Review & Approval Process

### Self-Review (Author)

Before submitting:
- [ ] All 14 sections complete
- [ ] Frontmatter valid
- [ ] No generic advice
- [ ] All references resolve
- [ ] Code examples tested
- [ ] Validation checklist actionable
- [ ] Related skills accurate

### Architecture Council Review

Required for:
- New skill creation
- Skill deprecation
- Major skill restructuring

Review criteria:
1. **Architectural Alignment** — Supports canonical architecture
2. **Completeness** — All sections, no gaps
3. **Actionability** — Agents can execute without ambiguity
4. **Non-Duplication** — No overlap with existing skills
5. **Standards Compliance** — Meets authoring standard

### Approval Threshold

- Minimum 2 Architecture Council approvals
- No unresolved blocking concerns
- Security review if security-related

---

## 6. Skill Lifecycle

### States

| State | Description |
|-------|-------------|
| **Draft** | Under development, not in catalog |
| **Active** | Approved, in `.agents/skills/`, in registry |
| **Deprecated** | Replaced, sunset period active |
| **Archived** | Removed, historical reference only |

### Transitions

```
Draft → Active → Deprecated → Archived
         ↘ Rejected (if not approved)
```

### Deprecation Process

1. Mark `deprecated: true` in frontmatter
2. Add `replacement: <skill-id>` in frontmatter
3. Update `SKILL-REGISTRY.md` status
4. 6-month sunset period
5. Archive after sunset

---

## 7. Skill Registration

### Registry Entry

Add to `SKILL-REGISTRY.md`:

The registry uses a compact row per skill. Do not invent fields the
registry does not track.

| Field | Source |
|-------|--------|
| Skill ID | Frontmatter `name` |
| Status | Active / Deprecated / Retired (with a link to the decision record) |
| Description | Frontmatter `description`, or a concise Purpose summary |
| Canonical Path | `.agents/skills/<skill-id>/` (implied by the registry rule) |

Group rows by category. Record authoring, validation, deprecation, and
lockfile decisions in the dated governance completion record rather than
expanding every registry row.

### Dependency Matrix Update

Add entry to `SKILL-DEPENDENCY-MATRIX.md` for:
- Core governance combinations
- Backend combinations
- Frontend combinations
- Platform combinations
- Quality combinations

---

## 8. Validation Checklist

Before skill activation:

- [ ] Directory structure correct
- [ ] Frontmatter valid YAML
- [ ] `name` matches directory
- [ ] `description` specific and actionable
- [ ] All 14 sections present (or N/A noted)
- [ ] No empty sections
- [ ] No generic advice
- [ ] 3+ code/config examples
- [ ] 10+ validation checklist items
- [ ] 5+ canonical ROOXEL references (all of which exist on disk)
- [ ] Related skills listed
- [ ] No empty subdirectories
- [ ] Supporting files in correct locations
- [ ] Registry entry added
- [ ] Dependency matrix updated
- [ ] Architecture Council approved
- [ ] No Go-as-backend-default claims
- [ ] No references to nonexistent documents

---

## 9. Example: Minimal Skill Template

```markdown
---
name: example-skill
description: Brief description of when to activate this skill for ROOXEL engineering tasks.
---

# Example Skill

## Purpose

What this skill enables agents to do in ROOXEL context.

## Activation Conditions

- Specific trigger 1
- Specific trigger 2

## When Not to Use

- Explicit exclusion 1
- Explicit exclusion 2

## Required Context

- `ARCHITECTURE.md` — relevant section
- `AGENTS.md` (root) — relevant section

## Mandatory Architecture Rules

- Rule 1 (from root `AGENTS.md`)
- Rule 2 (from root `ARCHITECTURE.md`)

## Execution Workflow

### Step 1: <Action>
Details...

### Step 2: <Action>
Details...

## Implementation Guidelines

### Implementation Guidelines

#### Pattern 1

```typescript
// Real ROOXEL code example (NestJS / TypeScript)
```

#### Pattern 2

```typescript
// Real ROOXEL code example (React / TypeScript)
```

> **Note:** the backend standard is Node.js + NestJS + TypeScript. Go is
> not a ROOXEL backend standard and must not be used as an example
> pattern.

## Validation Requirements

- [ ] Checklist item 1
- [ ] Checklist item 2
- [ ] Checklist item 3

## Security Considerations

Security implications...

## Documentation Requirements

Docs to update...

## Prohibited Actions

- Never do X
- Never do Y

## Definition of Done

- [ ] Measurable criterion 1
- [ ] Measurable criterion 2

## Related Skills

- `related-skill-1` — Why related
- `related-skill-2` — Why related

## Canonical ROOXEL References

- `ARCHITECTURE.md` — relevant section
- `AGENTS.md` (root) — relevant section
```

---

## 10. Maintenance

### Regular Reviews

- **Quarterly** — Review skill relevance, accuracy
- **Post-Incident** — Update skills based on lessons learned
- **Architecture Change** — Update affected skills

### Metrics

Track per skill:
- Invocation frequency
- Agent success rate
- Feedback score
- Outdated references count