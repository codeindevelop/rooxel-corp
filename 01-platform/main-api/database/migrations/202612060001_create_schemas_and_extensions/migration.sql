-- ROOXEL Identity — Foundational Schemas and Extensions
-- Creates all PostgreSQL schemas and enables required extensions.
-- This migration must run first as all subsequent migrations depend on these schemas.

-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Create all application schemas
CREATE SCHEMA IF NOT EXISTS account;
CREATE SCHEMA IF NOT EXISTS session;
CREATE SCHEMA IF NOT EXISTS security;
CREATE SCHEMA IF NOT EXISTS protocol;
CREATE SCHEMA IF NOT EXISTS admin;
CREATE SCHEMA IF NOT EXISTS worker;

-- Grant usage on schemas to the application role (adjust role name as needed)
-- GRANT USAGE ON SCHEMA account, session, security, protocol, admin, worker TO rooxel_identity_app;

-- Comment on schemas for documentation
COMMENT ON SCHEMA account IS 'Core identity and account domain tables';
COMMENT ON SCHEMA session IS 'Authentication session management tables';
COMMENT ON SCHEMA security IS 'Security, device, and threat detection tables';
COMMENT ON SCHEMA protocol IS 'OAuth 2.1 / OpenID Connect protocol tables';
COMMENT ON SCHEMA admin IS 'Administration and audit logging tables';
COMMENT ON SCHEMA worker IS 'Background job processing and outbox tables';