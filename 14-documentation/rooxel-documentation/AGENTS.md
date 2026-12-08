# ROOXEL Documentation (`rooxel-documentation`) — Repository AGENTS.md (Level 2)

**Domain:** `14-documentation/rooxel-documentation`
**Purpose:** Central enterprise architecture standards, cross-repository
guidelines, engineering RFCs, diagrams, and the master Architecture
Decision Record (ADR) catalog.

---

## 1. Engineering Rules

1. **Enterprise Scope:**
   - Defines cross-cutting standards (NestJS/TypeScript backend, React
     frontend, database isolation, security rules).
   - Does NOT duplicate application-specific READMEs or ARCHITECTURE files.
2. **Professional English:**
   - All documentation must be written in clear, concise, professional
     technical English.
3. **ADR Alignment:**
   - Architecture documents must remain aligned with accepted ADRs.
   - Architecture-affecting changes require an ADR under `decisions/`.
4. **Truthfulness:**
   - Never reference a document that does not exist.
   - Never describe a planned document as published.
   - Keep [`standards/README.md`](./standards/README.md) accurate: it is
     the register of which standards exist and where their content lives.
5. **Single Source of Truth:**
   - Do not create a second document for a topic already covered
     elsewhere. Prefer updating the existing authoritative document.

## 2. Instruction Hierarchy

1. Workspace [`AGENTS.md`](../../AGENTS.md).
2. Workspace [`ARCHITECTURE.md`](../../ARCHITECTURE.md).
3. This repository's `AGENTS.md`.
4. Feature-level instructions, if present.

Lower-level instructions may add constraints but must not silently
override global architectural rules. Report conflicts rather than resolving
them silently.

## 3. Verification

Before claiming documentation is complete:

1. Confirm every referenced path exists.
2. Confirm every referenced standard exists.
3. Confirm no obsolete technology claim remains (Go is **not** a ROOXEL
   backend standard).
4. Confirm no application is described using another application's
   identity.
