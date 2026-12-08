-- ROOXEL Identity — Create Passkey Challenge Table
-- Creates the passkey_challenge table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table

CREATE TABLE account.passkey_challenge (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity_id UUID NOT NULL,
    challenge VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to identity
ALTER TABLE account.passkey_challenge
    ADD CONSTRAINT passkey_challenge_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraint on identity_id (one active challenge per identity per type)
CREATE UNIQUE INDEX passkey_challenge_identity_id_key ON account.passkey_challenge (identity_id);

-- Index for expiry cleanup
CREATE INDEX passkey_challenge_expires_at_idx ON account.passkey_challenge (expires_at);

-- Comments
COMMENT ON TABLE account.passkey_challenge IS 'Temporary WebAuthn challenges for registration and authentication';
COMMENT ON COLUMN account.passkey_challenge.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.passkey_challenge.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN account.passkey_challenge.challenge IS 'Base64url-encoded random challenge';
COMMENT ON COLUMN account.passkey_challenge.type IS 'Challenge type: registration, authentication';
COMMENT ON COLUMN account.passkey_challenge.expires_at IS 'Challenge expiration timestamp';
COMMENT ON COLUMN account.passkey_challenge.created_at IS 'Record creation timestamp';