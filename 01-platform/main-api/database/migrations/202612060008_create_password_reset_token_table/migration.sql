-- ROOXEL Identity — Create Password Reset Token Table
-- Creates the password_reset_token table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table

CREATE TABLE account.password_reset_token (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity_id UUID NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    used_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to identity
ALTER TABLE account.password_reset_token
    ADD CONSTRAINT password_reset_token_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Indexes for common queries
CREATE INDEX password_reset_token_identity_id_idx ON account.password_reset_token (identity_id);
CREATE INDEX password_reset_token_token_hash_idx ON account.password_reset_token (token_hash);
CREATE INDEX password_reset_token_expires_at_idx ON account.password_reset_token (expires_at);

-- Comments
COMMENT ON TABLE account.password_reset_token IS 'Password reset tokens with expiry and single-use enforcement';
COMMENT ON COLUMN account.password_reset_token.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.password_reset_token.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN account.password_reset_token.token_hash IS 'SHA-256 hash of the reset token';
COMMENT ON COLUMN account.password_reset_token.used_at IS 'Timestamp when token was consumed';
COMMENT ON COLUMN account.password_reset_token.expires_at IS 'Token expiration timestamp';
COMMENT ON COLUMN account.password_reset_token.created_at IS 'Record creation timestamp';