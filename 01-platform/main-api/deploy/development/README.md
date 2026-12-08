# ROOXEL Main API — Development Environment

This directory contains the complete development infrastructure configuration for ROOXEL Main API.

## Architecture

**Main API runs on host** via `npm run start:dev` for optimal developer experience (hot reload, debugging, native Node.js tooling).

**Infrastructure services run in Docker** via a single unified `compose.yaml`:

| Service | Host Port | Internal Port | Purpose |
|---------|-----------|---------------|---------|
| `rooxel-main-api-postgres-dev` | 5432 | 5432 | Primary relational database |
| `rooxel-main-api-redis-dev` | 6379 | 6379 | Caching, sessions, rate limiting |
| `rooxel-main-api-mailhog-dev` | 1025 (SMTP), 8025 (UI) | 1025, 8025 | Email testing (captures all SMTP) |
| `rooxel-main-api-minio-dev` | 9000 (S3), 9001 (Console) | 9000, 9001 | S3-compatible object storage |
| `rooxel-main-api-minio-init-dev` | — | — | Bucket initialization (runs once) |

All ports are bound to `127.0.0.1` (loopback only) for security.

## Quick Start

```bash
# From main-api directory
cd 01-platform/main-api

# 1. Copy environment template
cp deploy/development/.env.example deploy/development/.env

# 2. Start infrastructure (in this terminal)
npm run dev:run

# 3. Start Main API on host (in a SEPARATE terminal)
npm run start:dev
```

## Environment Variables

- **Template**: `.env.example` — Safe defaults for local development
- **Active**: `.env` — Copy from `.env.example` and modify as needed
- **Validation**: Required secrets validated at startup by `scripts/dev-run.mjs`

Required variables (must be set in `.env`):
- `POSTGRES_PASSWORD`
- `REDIS_PASSWORD`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `SESSION_SECRET`
- `ADMIN_SECRET`

Optional integrations (disabled by default):
- `MINIO_ENABLED` — S3 object storage
- `KAFKA_BROKERS` — Event streaming

## Docker Compose Usage

```bash
# Start all infrastructure services
docker compose --env-file .env --profile development up -d

# Stop (preserves volumes)
docker compose --env-file .env stop

# Stop and remove containers (preserves volumes)
docker compose --env-file .env down

# View logs
docker compose --env-file .env --profile development logs -f

# View specific service logs
docker compose --env-file .env --profile development logs -f postgres-dev
docker compose --env-file .env --profile development logs -f redis-dev
docker compose --env-file .env --profile development logs -f mailhog-dev
docker compose --env-file .env --profile development logs -f minio-dev

# Restart a service
docker compose --env-file .env --profile development restart postgres-dev

# Check status
docker compose --env-file .env --profile development ps
```

## Network & Volumes

| Resource | Name | Type |
|----------|------|------|
| Network | `main-api-dev-network` | Bridge (external) |
| PostgreSQL Data | `rooxel_main_api_development_postgres_data` | Named volume |
| Redis Data | `rooxel_main_api_development_redis_data` | Named volume |
| MinIO Data | `rooxel_main_api_development_minio_data` | Named volume |

> **Note:** Network and volume names are **state-bearing** operational identifiers. They must not be renamed without an approved migration plan.

## MinIO Buckets

Buckets are defined in `minio/buckets.json` and created automatically by `minio-init-dev` service after MinIO becomes healthy.

| Bucket | Public | Purpose |
|--------|--------|---------|
| `blog-bucket` | No | Blog content assets |
| `training-bucket` | No | Training materials |
| `auth-bucket` | No | Authentication-related assets |
| `public-bucket` | **Yes** (download) | Publicly accessible assets |
| `backup-bucket` | No | Backup storage |
| `system-bucket` | No | System-generated files |
| `support-bucket` | No | Support attachments |

Only `public-bucket` allows anonymous download. All others require authenticated API access.

MinIO Console: http://localhost:9001 (login with `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`)

## MailHog

Captures all outgoing SMTP emails for local inspection.

- SMTP: `127.0.0.1:1025` (application connects here)
- Web UI: http://localhost:8025

No persistent storage — emails stored in memory.

## Application Configuration

When Main API runs on host (`npm run start:dev`), it connects to Docker infrastructure via these hostnames (resolve via Docker network DNS):

```
DATABASE_URL=postgresql://user:pass@postgres-dev:5432/db
REDIS_HOST=redis-dev
MAILHOG_HOST=mailhog-dev
MINIO_ENDPOINT=minio-dev
```

These are pre-configured in `.env.example` with the correct service names.

## Troubleshooting

**Port conflicts**: Ensure ports 5432, 6379, 1025, 8025, 9000, 9001 are free on 127.0.0.1

**Network issues**: Run `docker network inspect main-api-dev-network`

**Volume issues**: Volumes persist across `down` — use `docker volume rm` to reset

**MinIO init fails**: Check `docker compose logs minio-init-dev` — waits for MinIO healthcheck

**App can't connect**: Ensure infrastructure is healthy (`docker compose ps`) and `.env` has correct service hostnames