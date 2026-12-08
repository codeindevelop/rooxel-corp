-- ROOXEL Identity — Create Credential Table
-- Creates the credential table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table

CREATE TABLE account.credential (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity_id UUID NOT NULL,
    password_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to identity
ALTER TABLE account.credential
    ADD CONSTRAINT credential_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraint on identity_id (one credential record per identity)
CREATE UNIQUE INDEX credential_identity_id_key ON account.credential (identity_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER credential_updated_at
    BEFORE UPDATE ON account.credential
    FOR EACH ROW
    EXECUTE FUNCTION account.update_updated_at_column();

-- Comments
COMMENT ON TABLE account.credential IS 'Password credentials linked to identities';
COMMENT ON COLUMN account.credential.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.credential.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN account.credential.password_hash IS 'Bcrypt/argon2 password hash (nullable for passwordless accounts)';
COMMENT ON COLUMN account.credential.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN account.credential.updated_at IS 'Record last update timestamp';