# ROOXEL Security Domain (`10-security`)

## Overview
This domain defines security architecture, zero-trust policies, secrets governance, threat models, and compliance.

## Structure
- `security-policies/`: Enterprise security standards and zero-trust guidelines.
- `threat-models/`: Architecture threat models for identity, control planes, and data.
- `identity-and-access/`: RBAC/ABAC models, token standards, service account policies.
- `secrets-management/`: HashiCorp Vault / Kubernetes secrets injection guidelines.
- `encryption/`: TLS 1.3 in-transit standards and at-rest envelope encryption.
- `vulnerability-management/`: Dependency scanning, SAST/DAST, and CVE triage.
- `supply-chain-security/`: SLSA provenance, image signing with Cosign, SBOMs.
- `compliance/`: GDPR, SOC2, and data protection compliance policies.
- `audit/`: Enterprise audit logging standards.
- `incident-response/`: Security runbooks and incident escalation paths.
- `security-guidelines/`: Practical secure coding guides for NestJS/TypeScript and React.

## Current Status

**This domain is a directory skeleton.** `README.md` is the only file; all subdirectories are empty. No standard, pipeline, policy, or test asset has been created here yet. Treat the structure above as the intended layout, not as implemented capability.
