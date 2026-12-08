# ROOXEL Main API — Database Migration Architecture

This document defines the mandatory per-table migration architecture for ROOXEL Main API (`01-platform/main-api/`).

---

## A. Migration Rules

### A.1 Core Principle

**Every application table — including tables that already existed before this architecture was established — must have its own dedicated, independently identifiable Prisma migration directory.**

This is a mandatory ROOXEL database architecture standard. It applies to:
- Tables already existing in PostgreSQL
- Tables created by previous Prisma migrations
- Tables created before Prisma migration history was introduced
- Tables created through manual SQL or other historical mechanisms
- Join tables and explicitly mapped tables
- Tables in every PostgreSQL schema belonging to this application database

### A.2 Migration Directory Structure

```
database/
├── schema.prisma
├── migrations/
│   ├── migration_lock.toml
│   ├── 202612060001_create_schemas_and_extensions/
│   │   └── migration.sql
│   ├── 202612060002_create_identity_table/
│   │   └── migration.sql
│   ├── 202612060003_create_account_table/
│   │   └── migration.sql
│   └── ... (one directory per table)
└── seeders/
    └── index.ts
```

### A.3 Naming Conventions

- **Format**: `YYYYMMDDNNNN_descriptive_table_name`
- **Timestamp**: UTC date when migration was created (not necessarily execution date)
- **Sequence**: 4-digit sequence number within the day
- **Description**: `create_<table_name>_table` for table creation migrations
- **Supporting migrations**: `create_<object_type>_<name>` (e.g., `create_enum_user_status`)

### A.4 SQL Structure Requirements

Each migration file MUST:
1. Contain valid Prisma-compatible PostgreSQL SQL
2. Create the complete table definition when executed on a fresh database
3. Include all columns with appropriate database types
4. Include the primary key definition
5. Include appropriate defaults and constraints
6. Include indexes that belong to the table
7. Include foreign key constraints where dependencies are satisfied
8. Respect the actual PostgreSQL schema (`@@schema` in Prisma)
9. Avoid creating objects already created by another migration
10. Include comments on tables and columns

### A.5 Foreign Key Ordering

Migrations MUST be ordered to satisfy foreign key dependencies:
1. **Foundational**: Schemas, extensions, enum types, shared functions
2. **Root tables**: Tables with no foreign key dependencies (Identity, OAuthClient, ProcessingCheckpoint, JobState, OutboxEvent)
3. **Dependent tables**: Tables referencing root tables (Account, Credential, MfaSecret, PasskeyCredential, PasskeyChallenge, PasswordResetToken, Device, AuditLog)
4. **Multi-dependent tables**: Tables referencing multiple tables (Session, AuthorizationCode, OAuthToken, SecurityEvent)

### A.6 Shared Database Objects

Shared objects are handled in the foundational migration (`202612060001_create_schemas_and_extensions`):
- PostgreSQL extensions (`uuid-ossp`, `pgcrypto`, `btree_gin`)
- Schema creation (`account`, `session`, `security`, `protocol`, `admin`, `worker`)
- Shared trigger functions (e.g., `update_updated_at_column`)

When foreign key dependencies require a later migration, a clearly named relationship migration is created. Document why it exists.

### A.7 Adding a New Table

When introducing a new Prisma model/table:

1. Update the canonical `database/schema.prisma`
2. Create a dedicated migration directory for that table
3. Include the table's full creation SQL
4. Respect foreign key and shared-object dependencies
5. Update the table-to-migration inventory (Section B)
6. Update architecture documentation
7. Include the migration in version history (CHANGELOG.md)
8. Verify fresh database compatibility
9. Define how existing environments will apply or recognize it

**Never bundle unrelated table creation into one generic migration.**

### A.8 Changing an Existing Table

For schema changes to existing tables:
1. Create a new migration directory: `YYYYMMDDNNNN_alter_<table_name>_<change_description>`
2. Include only the ALTER TABLE statements
3. Never modify existing migration files
4. Update the table-to-migration inventory
5. Update CHANGELOG.md

### A.9 Handling Existing Environments

For databases that already contain tables:
1. New migrations should be marked as "already applied" using `prisma migrate resolve --applied`
2. Each table must be verified to match the migration SQL before marking applied
3. Do not use `IF NOT EXISTS` as a shortcut for hiding schema mismatches
4. Document the reconciliation status per environment

---

## B. Complete Table-to-Migration Mapping

| # | Prisma Model | Database Table | PostgreSQL Schema | Canonical Migration Directory | Historical Migration Coverage | Fresh DB Status | Existing DB Status |
|---|-------------|----------------|-------------------|------------------------------|------------------------------|-----------------|-------------------|
| 0 | — | (schemas, extensions) | — | `202612060001_create_schemas_and_extensions` | None | ✅ Ready | 🔄 Pending |
| 1 | Identity | identity | account | `202612060002_create_identity_table` | None | ✅ Ready | 🔄 Pending |
| 2 | Account | account | account | `202612060003_create_account_table` | None | ✅ Ready | 🔄 Pending |
| 3 | Credential | credential | account | `202612060004_create_credential_table` | None | ✅ Ready | 🔄 Pending |
| 4 | MfaSecret | mfa_secret | account | `202612060005_create_mfa_secret_table` | None | ✅ Ready | 🔄 Pending |
| 5 | PasskeyCredential | passkey_credential | account | `202612060006_create_passkey_credential_table` | None | ✅ Ready | 🔄 Pending |
| 6 | PasskeyChallenge | passkey_challenge | account | `202612060007_create_passkey_challenge_table` | None | ✅ Ready | 🔄 Pending |
| 7 | PasswordResetToken | password_reset_token | account | `202612060008_create_password_reset_token_table` | None | ✅ Ready | 🔄 Pending |
| 8 | Session | session | session | `202612060009_create_session_table` | None | ✅ Ready | 🔄 Pending |
| 9 | Device | device | security | `202612060010_create_device_table` | None | ✅ Ready | 🔄 Pending |
| 10 | SecurityEvent | security_event | security | `202612060011_create_security_event_table` | None | ✅ Ready | 🔄 Pending |
| 11 | OAuthClient | oauth_client | protocol | `202612060012_create_oauth_client_table` | None | ✅ Ready | 🔄 Pending |
| 12 | AuthorizationCode | authorization_code | protocol | `202612060013_create_authorization_code_table` | None | ✅ Ready | 🔄 Pending |
| 13 | OAuthToken | oauth_token | protocol | `202612060014_create_oauth_token_table` | None | ✅ Ready | 🔄 Pending |
| 14 | AuditLog | audit_log | admin | `202612060015_create_audit_log_table` | None | ✅ Ready | 🔄 Pending |
| 15 | ProcessingCheckpoint | processing_checkpoint | worker | `202612060016_create_processing_checkpoint_table` | None | ✅ Ready | 🔄 Pending |
| 16 | JobState | job_state | worker | `202612060017_create_job_state_table` | None | ✅ Ready | 🔄 Pending |
| 17 | OutboxEvent | outbox_event | worker | `202612060018_create_outbox_event_table` | None | ✅ Ready | 🔄 Pending |

**Legend:**
- ✅ Ready = Migration file created and validated
- 🔄 Pending = Requires database-side reconciliation
- ❌ Missing = Not yet created
- ⚠️ Conflict = Schema mismatch detected

---

## C. Migration History Transition

### C.1 Previous Migration Architecture

**State before this work:** No migrations existed. The `database/migrations/` directory was empty. The Prisma schema existed but had never been migrated to any database.

### C.2 New Canonical Migration Architecture

**State after this work:** 18 dedicated per-table migration directories plus 1 foundational migration, all under `database/migrations/`. Each table has its own independently identifiable migration.

### C.3 Historical Migration Artifacts

- **Previous**: None (empty migrations directory)
- **Preserved**: N/A (no historical migrations to preserve)
- **New canonical set**: 18 migration directories (1 foundational + 17 table migrations)

### C.4 Required Re-baselining Steps

Since no previous migrations exist, re-baselining is straightforward:

1. **Fresh databases**: Execute all 18 migrations in sequence via `prisma migrate deploy`
2. **Existing databases** (if any): 
   - Verify each table matches the canonical migration SQL
   - For each verified table, run `prisma migrate resolve --applied <migration-name>`
   - For mismatched tables, create a diff migration or manually reconcile

### C.5 Existing Database Reconciliation Requirements

For each existing database environment:

| Environment | Tables Exist? | Reconciliation Required | Method |
|-------------|---------------|------------------------|--------|
| Development | Unknown | 🔄 Pending verification | Schema diff + `migrate resolve --applied` |
| Staging | Unknown | 🔄 Pending verification | Schema diff + `migrate resolve --applied` |
| Production | Unknown | 🔄 Pending verification | Schema diff + `migrate resolve --applied` |

**Critical**: A table must NEVER be marked applied solely because a table with a matching name exists. Its columns, types, constraints, indexes, defaults, and relationships MUST be compared first.

### C.6 Fresh Database Creation Process

```bash
# From the application root (01-platform/main-api/)
prisma migrate deploy
```

This executes all 18 migrations in dependency order, creating the complete application schema.

### C.7 Remaining Manual Operations

- [ ] Verify existing development database schema matches migrations
- [ ] Verify existing staging database schema matches migrations (if configured)
- [ ] Verify existing production database schema matches migrations
- [ ] Execute `prisma migrate resolve --applied` for each verified table in each environment
- [ ] Document any schema mismatches requiring manual reconciliation

---

## D. Environment Compatibility

### D.1 Development

- Uses `deploy/development/compose.yaml` with dedicated PostgreSQL
- Database: `identity_dev`
- Migrations applied via `prisma migrate dev` during development, `prisma migrate deploy` in CI
- Fresh databases created from canonical migration sequence

### D.2 Staging

- Not yet configured in this repository
- When configured: same process as production

### D.3 Production

- Uses `deploy/production/compose.yaml` with dedicated PostgreSQL
- Database: `identity_prod`
- Migrations applied via `prisma migrate deploy` only
- No `prisma migrate dev` in production
- Fresh databases created from canonical migration sequence

### D.4 Fresh Installations

New environments (developer machines, CI, new clusters):
1. Start PostgreSQL and Redis via Docker Compose
2. Configure `DATABASE_URL` environment variable
3. Run `prisma migrate deploy`
4. Run `prisma db seed` (optional, for development)

---

## E. Validation Checklist

Static validation (without database connection):

- [x] 18 migration directories created (1 foundational + 17 tables)
- [x] Each migration contains valid PostgreSQL SQL
- [x] Each table has exactly one dedicated creation migration
- [x] No duplicate `CREATE TABLE` statements across migrations
- [x] Foreign keys reference tables created in earlier migrations
- [x] All Prisma models mapped to a migration
- [x] All 6 PostgreSQL schemas created in foundational migration
- [x] Shared trigger function created in foundational migration
- [x] Required extensions enabled in foundational migration
- [x] Indexes and constraints match Prisma schema declarations
- [x] Migration naming follows convention
- [x] `migration_lock.toml` present
- [x] Table-to-migration inventory complete (Section B)
- [x] `MIGRATIONS.md` documentation created

---

## F. Enforcement for Future Development

**All future development MUST follow these rules:**

1. **One migration per table** — Never create one migration for several unrelated tables
2. **No skipped migrations** — Every new table gets a migration; existing tables already have theirs
3. **No assumptions** — Never assume an existing table doesn't need migration coverage
4. **No duplicates** — Never generate duplicate table-creation migrations
5. **Controlled re-baselining** — Never change applied historical migrations without a controlled procedure
6. **No unauthorized execution** — Never execute migrations against databases without authorization
7. **Verification required** — Never claim existing databases are synchronized without verification

### Required Updates When Adding Tables

When adding a new table, update:
- `database/schema.prisma` (canonical schema)
- New migration directory under `database/migrations/`
- This `MIGRATIONS.md` (Section B table)
- `CHANGELOG.md`
- `package.json` version (per semantic versioning)

---

## G. Safety Confirmation

This migration architecture was created **without**:
- ❌ Resetting any database
- ❌ Executing any migration
- ❌ Running any seeders
- ❌ Deleting any persistent database data
- ❌ Using production connections
- ❌ Modifying any live database state

All work is file-system only. Database-side reconciliation requires separate explicit authorization.