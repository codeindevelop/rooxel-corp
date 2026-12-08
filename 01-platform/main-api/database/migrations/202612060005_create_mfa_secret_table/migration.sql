-- ROOXEL Identity — Create MFA Secret Table
-- Creates the mfa_secret table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table

CREATE TABLE account.mfa_secret (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity_id UUID NOT NULL,
    secret VARCHAR(255) NOT NULL,
    recovery_codes TEXT,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to identity
ALTER TABLE account.mfa_secret
    ADD CONSTRAINT mfa_secret_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraint on identity_id (one MFA secret per identity)
CREATE UNIQUE INDEX mfa_secret_identity_id_key ON account.mfa_secret (identity_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER mfa_secret_updated_at
    BEFORE UPDATE ON account.mfa_secret
    FOR EACH ROW
    EXECUTE FUNCTION account.update_updated_at_column();

-- Comments
COMMENT ON TABLE account.mfa_secret IS 'TOTP MFA secrets and recovery codes';
COMMENT ON COLUMN account.mfa_secret.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.mfa_secret.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN account.mfa_secret.secret IS 'Base32-encoded TOTP secret';
COMMENT ON COLUMN account.mfa_secret.recovery_codes IS 'Comma-separated recovery codes';
COMMENT ON COLUMN account.mfa_secret.enabled IS 'Whether MFA is currently enabled';
COMMENT ON COLUMN account.mfa_secret.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN account.mfa_secret.updated_at IS 'Record last update timestamp';