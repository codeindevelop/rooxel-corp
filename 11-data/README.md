# ROOXEL Data Governance Domain (`11-data`)

## Overview
This domain defines enterprise data governance, polyglot persistence standards, service data isolation, and lifecycle policies.

## Structure
- `data-governance/`: Enterprise data policies, data classification, and ownership.
- `data-architecture/`: Polyglot persistence guidelines and storage selection matrices.
- `database-strategy/`: Standards for PostgreSQL, Redis/Valkey, Kafka, ClickHouse, MinIO.
- `service-data-ownership/`: Strict Database-per-Service boundary definitions.
- `data-contracts/`: Analytical and streaming schema contracts.
- `data-integration/`: Change Data Capture (CDC via Debezium) and outbox integration.
- `analytics/`: Analytical pipelines, OLAP queries, and data marts.
- `data-warehousing/`: ClickHouse schemas and dimensional models.
- `data-quality/`: Schema validation, data integrity checks, reconciliation.
- `data-lifecycle/`: Retention, archival, and purging policies.
- `backup-and-recovery/`: RPO/RTO targets, automated backup testing, disaster recovery.
- `data-security/`: Field-level encryption, masking, and PII anonymization.

## Current Status

**This domain is a directory skeleton.** `README.md` is the only file; all subdirectories are empty. No standard, pipeline, policy, or test asset has been created here yet. Treat the structure above as the intended layout, not as implemented capability.
