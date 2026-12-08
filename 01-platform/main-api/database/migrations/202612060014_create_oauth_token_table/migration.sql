-- ROOXEL Identity — Create OAuth Token Table
-- Creates the oauth_token table in the protocol schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table, 202612060003_create_account_table, 202612060012_create_oauth_client_table

CREATE TABLE protocol.oauth_token (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id VARCHAR(255) NOT NULL,
    account_id UUID NOT NULL,
    identity_id UUID NOT NULL,
    access_token_hash VARCHAR(255) NOT NULL,
    refresh_token_hash VARCHAR(255),
    scopes TEXT[] NOT NULL,
    access_token_expires_at TIMESTAMPTZ NOT NULL,
    refresh_token_expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to oauth_client
ALTER TABLE protocol.oauth_token
    ADD CONSTRAINT oauth_token_client_id_fkey
    FOREIGN KEY (client_id) REFERENCES protocol.oauth_client (client_id)
    ON DELETE CASCADE;

-- Foreign key to account
ALTER TABLE protocol.oauth_token
    ADD CONSTRAINT oauth_token_account_id_fkey
    FOREIGN KEY (account_id) REFERENCES account.account (id)
    ON DELETE CASCADE;

-- Foreign key to identity
ALTER TABLE protocol.oauth_token
    ADD CONSTRAINT oauth_token_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraints on token hashes
CREATE UNIQUE INDEX oauth_token_access_token_hash_key ON protocol.oauth_token (access_token_hash);
CREATE UNIQUE INDEX oauth_token_refresh_token_hash_key ON protocol.oauth_token (refresh_token_hash) WHERE refresh_token_hash IS NOT NULL;

-- Indexes for common queries
CREATE INDEX oauth_token_client_id_idx ON protocol.oauth_token (client_id);
CREATE INDEX oauth_token_account_id_idx ON protocol.oauth_token (account_id);
CREATE INDEX oauth_token_access_token_hash_idx ON protocol.oauth_token (access_token_hash);
CREATE INDEX oauth_token_refresh_token_hash_idx ON protocol.oauth_token (refresh_token_hash);
CREATE INDEX oauth_token_access_token_expires_at_idx ON protocol.oauth_token (access_token_expires_at);

-- Comments
COMMENT ON TABLE protocol.oauth_token IS 'OAuth 2.1 access and refresh tokens with hashed storage';
COMMENT ON COLUMN protocol.oauth_token.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN protocol.oauth_token.client_id IS 'Reference to OAuth client';
COMMENT ON COLUMN protocol.oauth_token.account_id IS 'Reference to account';
COMMENT ON COLUMN protocol.oauth_token.identity_id IS 'Reference to identity';
COMMENT ON COLUMN protocol.oauth_token.access_token_hash IS 'SHA-256 hash of access token';
COMMENT ON COLUMN protocol.oauth_token.refresh_token_hash IS 'SHA-256 hash of refresh token (nullable)';
COMMENT ON COLUMN protocol.oauth_token.scopes IS 'Granted scopes';
COMMENT ON COLUMN protocol.oauth_token.access_token_expires_at IS 'Access token expiration timestamp';
COMMENT ON COLUMN protocol.oauth_token.refresh_token_expires_at IS 'Refresh token expiration timestamp';
COMMENT ON COLUMN protocol.oauth_token.revoked_at IS 'Revocation timestamp';
COMMENT ON COLUMN protocol.oauth_token.created_at IS 'Record creation timestamp';