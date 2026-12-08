# ROOXEL Internal Systems (`03-internal`)

## Overview

This domain contains internal ROOXEL business and engineering systems
that are not public-facing commercial products.

## Subdirectories

All six subdirectories are **empty — planned, not implemented.**

- `internal-platforms/`: Internal developer and engineering platforms.
- `engineering-systems/`: Tooling supporting software delivery and infrastructure.
- `business-operations/`: Systems supporting internal enterprise operations.
- `internal-automation/`: Workflows and automation jobs.
- `internal-services/`: Internal backend services and APIs.
- `internal-tools/`: Command-line tools and utilities.

## Rules

Internal applications must adhere to the same strict standards as
customer-facing systems: **NestJS and TypeScript backends, React
frontends**, independent service data boundaries, and strict security
controls.

Internal systems are held to the same security and quality bar as
customer-facing products, because they frequently handle company and
employee data.

Internal systems consume platforms from [`01-platform/`](../01-platform/README.md)
through approved APIs — never by reading another service's database.

## Applicable Standards

- [Root AGENTS.md](../AGENTS.md) — global engineering rules
- [Root ARCHITECTURE.md](../ARCHITECTURE.md) — architecture baseline
- [Standards index](../14-documentation/rooxel-documentation/standards/README.md)

## Current Status

**This domain is a directory skeleton.** `README.md` is the only file;
all six subdirectories are empty. No internal system has been implemented
yet.
