-- ROOXEL Identity — Create Account Table
-- Creates the account table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table

CREATE TABLE account.account (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity_id UUID NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    type VARCHAR(50) NOT NULL DEFAULT 'personal',
    given_name VARCHAR(100),
    family_name VARCHAR(100),
    middle_name VARCHAR(100),
    preferred_name VARCHAR(100),
    avatar_url TEXT,
    bio TEXT,
    website VARCHAR(500),
    company VARCHAR(255),
    job_title VARCHAR(255),
    suspension_reason TEXT,
    suspended_until TIMESTAMPTZ,
    closure_reason TEXT,
    closed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_activity_at TIMESTAMPTZ
);

-- Foreign key to identity
ALTER TABLE account.account
    ADD CONSTRAINT account_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraint on identity_id (one account per identity)
CREATE UNIQUE INDEX account_identity_id_key ON account.account (identity_id);

-- Indexes for common queries
CREATE INDEX account_identity_id_idx ON account.account (identity_id);
CREATE INDEX account_status_idx ON account.account (status);
CREATE INDEX account_type_idx ON account.account (type);

-- Trigger to auto-update updated_at
CREATE TRIGGER account_updated_at
    BEFORE UPDATE ON account.account
    FOR EACH ROW
    EXECUTE FUNCTION account.update_updated_at_column();

-- Comments
COMMENT ON TABLE account.account IS 'User account profiles linked to identities';
COMMENT ON COLUMN account.account.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.account.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN account.account.status IS 'Account status: pending, active, suspended, closed';
COMMENT ON COLUMN account.account.type IS 'Account type: personal, organization, service';
COMMENT ON COLUMN account.account.given_name IS 'Given (first) name';
COMMENT ON COLUMN account.account.family_name IS 'Family (last) name';
COMMENT ON COLUMN account.account.middle_name IS 'Middle name';
COMMENT ON COLUMN account.account.preferred_name IS 'Preferred display name';
COMMENT ON COLUMN account.account.avatar_url IS 'URL to avatar image';
COMMENT ON COLUMN account.account.bio IS 'Biographical information';
COMMENT ON COLUMN account.account.website IS 'Personal or company website';
COMMENT ON COLUMN account.account.company IS 'Company name';
COMMENT ON COLUMN account.account.job_title IS 'Job title';
COMMENT ON COLUMN account.account.suspension_reason IS 'Reason for suspension if suspended';
COMMENT ON COLUMN account.account.suspended_until IS 'Suspension expiry timestamp';
COMMENT ON COLUMN account.account.closure_reason IS 'Reason for closure if closed';
COMMENT ON COLUMN account.account.closed_at IS 'Account closure timestamp';
COMMENT ON COLUMN account.account.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN account.account.updated_at IS 'Record last update timestamp';
COMMENT ON COLUMN account.account.last_activity_at IS 'Last activity timestamp';