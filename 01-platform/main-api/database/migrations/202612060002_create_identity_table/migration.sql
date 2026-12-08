-- ROOXEL Identity — Create Identity Table
-- Creates the core identity table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions

CREATE TABLE account.identity (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL,
    username VARCHAR(100) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(50),
    locale VARCHAR(10) NOT NULL DEFAULT 'en',
    timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

-- Unique constraints
CREATE UNIQUE INDEX identity_email_key ON account.identity (email);
CREATE UNIQUE INDEX identity_username_key ON account.identity (username);
CREATE UNIQUE INDEX identity_phone_number_key ON account.identity (phone_number) WHERE phone_number IS NOT NULL;

-- Indexes for common queries
CREATE INDEX identity_email_idx ON account.identity (email);
CREATE INDEX identity_username_idx ON account.identity (username);
CREATE INDEX identity_status_idx ON account.identity (status);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION account.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER identity_updated_at
    BEFORE UPDATE ON account.identity
    FOR EACH ROW
    EXECUTE FUNCTION account.update_updated_at_column();

-- Comments
COMMENT ON TABLE account.identity IS 'Core identity records - one per human or service identity';
COMMENT ON COLUMN account.identity.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.identity.email IS 'Unique email address';
COMMENT ON COLUMN account.identity.username IS 'Unique username';
COMMENT ON COLUMN account.identity.display_name IS 'Human-readable display name';
COMMENT ON COLUMN account.identity.phone_number IS 'Optional phone number (E.164 format)';
COMMENT ON COLUMN account.identity.locale IS 'Preferred locale (BCP 47)';
COMMENT ON COLUMN account.identity.timezone IS 'Preferred timezone (IANA)';
COMMENT ON COLUMN account.identity.status IS 'Identity status: pending, active, suspended, closed';
COMMENT ON COLUMN account.identity.email_verified IS 'Whether email has been verified';
COMMENT ON COLUMN account.identity.phone_verified IS 'Whether phone has been verified';
COMMENT ON COLUMN account.identity.mfa_enabled IS 'Whether MFA is enabled';
COMMENT ON COLUMN account.identity.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN account.identity.updated_at IS 'Record last update timestamp';
COMMENT ON COLUMN account.identity.last_login_at IS 'Last successful login timestamp';