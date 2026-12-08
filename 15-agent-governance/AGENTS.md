# ROOXEL Agent Governance Domain — Agent Guidelines (Level 2)

This document provides repository-level agent instructions for the `15-agent-governance` domain.

## Scope

This AGENTS.md applies to all work within `15-agent-governance/`.

## Domain-Specific Rules

1. **Purpose**: This domain defines enterprise policies, agent behaviors, code generation rules, and validation mechanisms for all autonomous AI coding agents operating across ROOXEL.

2. **Structure** (planned unless noted):
   - `standards/` — Mandatory behavioral and architectural compliance standards — **empty, planned**
   - `instructions/` — Specialized system prompts and persona guides — **empty, planned**
   - `workflows/` — Multi-agent handoff protocols and orchestrated workflows — **empty, planned**
   - `prompts/` — Canonical developer prompt templates — **empty, planned**
   - `templates/` — Templates for agent-authored issues, PRs, and ADRs — **empty, planned**
   - `validation/` — Automated validation linters — **empty, planned**
   - `policies/` — Non-negotiable architectural constraints and escalation protocols — **empty, planned**
   - `evaluations/` — Benchmarks and evaluation results — **empty, planned**
   - `skills-catalog/` — ✅ **Implemented**: centralized Agent Skills governance (registry, authoring standard, dependency matrix, validation checklist)

3. **Skill Governance**: All agent skills are governed through `skills-catalog/`:
   - `SKILL-REGISTRY.md` — Authoritative skill inventory
   - `SKILL-AUTHORING-STANDARD.md` — Standard for creating new skills
   - `SKILL-DEPENDENCY-MATRIX.md` — Which skills work together
   - `VALIDATION-CHECKLIST.md` — Skill validation requirements

## Agent Instructions for This Domain

### When Working in 15-agent-governance:

1. **Read Root AGENTS.md First** — Follow workspace-level laws and skill discovery protocol
2. **Consult Skill Catalog** — For any agent capability work, check `skills-catalog/`
3. **Follow Authoring Standard** — New skills must comply with `SKILL-AUTHORING-STANDARD.md`
4. **Register Skills** — All skills must be registered in `SKILL-REGISTRY.md`
5. **Validate Skills** — Use `VALIDATION-CHECKLIST.md` before activating skills
6. **Maintain Dependencies** — Update `SKILL-DEPENDENCY-MATRIX.md` for skill relationships

### Skill Development Workflow

```
NEW SKILL PROPOSAL
       │
       ▼
Check SKILL-REGISTRY.md for duplicates
       │
       ▼
Follow SKILL-AUTHORING-STANDARD.md
       │
       ▼
Create skill in .agents/skills/<skill-name>/
       │
       ▼
Run VALIDATION-CHECKLIST.md
       │
       ▼
Architecture Council Review
       │
       ▼
Add to SKILL-REGISTRY.md
       │
       ▼
Update SKILL-DEPENDENCY-MATRIX.md
       │
       ▼
Announce to agent users
```

## Integration with Root Skill System

This domain's `skills-catalog/` is the **source of truth** for all ROOXEL Agent Skills. The root AGENTS.md references:

- **Skill Registry**: `15-agent-governance/skills-catalog/SKILL-REGISTRY.md`
- **Dependency Matrix**: `15-agent-governance/skills-catalog/SKILL-DEPENDENCY-MATRIX.md`
- **Authoring Standard**: `15-agent-governance/skills-catalog/SKILL-AUTHORING-STANDARD.md`
- **Validation Checklist**: `15-agent-governance/skills-catalog/VALIDATION-CHECKLIST.md`

Agents operating anywhere in ROOXEL should consult these files for skill governance.

## Non-Negotiable Rules

1. **No skill without registry entry** — Every skill in `.agents/skills/` must be registered
2. **No registry entry without a skill** — Never register a skill that does not exist on disk
3. **No skill without validation** — All skills must pass `VALIDATION-CHECKLIST.md`
4. **No skill without authoring compliance** — Must follow `SKILL-AUTHORING-STANDARD.md`
5. **Dependency matrix current** — `SKILL-DEPENDENCY-MATRIX.md` must reflect actual skill relationships
6. **Catalog changes require review** — Changes to skill governance require Architecture Council approval
7. **Filesystem wins** — If the registry and `.agents/skills/` disagree, the filesystem is correct; report and fix the registry
8. **Lockfile entries are not installed skills** — A `skills-lock.json` entry records provenance for an optional third-party skill. Only a non-empty `.agents/skills/<name>/SKILL.md` makes a skill discoverable; never register or load a lock entry that is absent from disk.

## Related Documents

- Root AGENTS.md — Workspace laws & skill discovery protocol
- `skills-catalog/README.md` — Skills catalog overview
- `skills-catalog/SKILL-REGISTRY.md` — All 25 registered skills (0 installed — `.agents/skills/` is absent, 2026-12-07)
- `skills-catalog/SKILL-DEPENDENCY-MATRIX.md` — Skill combinations
- `skills-catalog/SKILL-AUTHORING-STANDARD.md` — Creation standard
- `skills-catalog/VALIDATION-CHECKLIST.md` — Validation requirements
- `skills-catalog/SKILL-GOVERNANCE-COMPLETION-2026-12-04.md` — Architecture-review
  authoring decision, lockfile audit, and validation evidence
- `SKILL-IMPLEMENTATION-REPORT.md` — Correction record (the original
  report's 16-skill claims were false)