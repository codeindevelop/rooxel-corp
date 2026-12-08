# ROOXEL Infrastructure Domain (`08-infrastructure`)

## Overview

This domain contains the central Infrastructure as Code (IaC) repository
for the ROOXEL enterprise.

## Repositories

- [`rooxel-infrastructure/`](./rooxel-infrastructure/README.md):
  Centralized Kubernetes manifests, Kustomize bases/overlays, Helm charts,
  ArgoCD configurations, and cluster bootstrapping scripts.

## Rules

- All Kubernetes infrastructure manifests belong in `rooxel-infrastructure`.
- Development (`clusters/development`, `environments/development`) and
  Production (`clusters/production`, `environments/production`) are
  strictly separated.
- Never commit real credentials, certificates, or secrets.
- Use declarative Kustomize and GitOps (ArgoCD) for cluster state
  management.

## Ownership Boundaries

| Rule | Detail |
|---|---|
| Infrastructure vs DevOps | This domain owns **manifests and IaC**. CI/CD process definitions belong in [`09-devops/`](../09-devops/README.md). |
| Secrets | Never store real credentials here. Use the approved secret-management system. |
| Control plane | [`04-control-plane/`](../04-control-plane/README.md) (Mother) coordinates infrastructure; it does not replace these manifests. |

## Dependencies

- **Governed by:** root [`AGENTS.md`](../AGENTS.md) and
  [`ARCHITECTURE.md`](../ARCHITECTURE.md) §5.4 (Infrastructure).
- **Consumed by:** `09-devops/`, `04-control-plane/`.

## Current Status

`rooxel-infrastructure/` is a Git repository (branches `main` and
`develop`) containing only four tracked files: `.gitignore`, `AGENTS.md`,
`README.md`, and `adr/template.md`. Approximately 47 subdirectories exist
and are all **empty**. The `.gitignore` in that repository does not match
its stated Kubernetes purpose (it is a Next.js template ignore file) —
this is recorded as a known issue, not corrected here.

**No cluster manifest, Helm chart, Kustomize overlay, or ArgoCD
application has been implemented.**
