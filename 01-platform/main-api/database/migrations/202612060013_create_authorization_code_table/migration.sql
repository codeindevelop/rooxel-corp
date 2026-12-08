-- ROOXEL Identity — Create Authorization Code Table
-- Creates the authorization_code table in the protocol schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table, 202612060003_create_account_table, 202612060012_create_oauth_client_table

CREATE TABLE protocol.authorization_code (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(255) NOT NULL,
    client_id VARCHAR(255) NOT NULL,
    account_id UUID NOT NULL,
    identity_id UUID NOT NULL,
    redirect_uri TEXT NOT NULL,
    scopes TEXT[] NOT NULL,
    code_challenge VARCHAR(255),
    code_challenge_method VARCHAR(20),
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to oauth_client
ALTER TABLE protocol.authorization_code
    ADD CONSTRAINT authorization_code_client_id_fkey
    FOREIGN KEY (client_id) REFERENCES protocol.oauth_client (client_id)
    ON DELETE CASCADE;

-- Foreign key to account
ALTER TABLE protocol.authorization_code
    ADD CONSTRAINT authorization_code_account_id_fkey
    FOREIGN KEY (account_id) REFERENCES account.account (id)
    ON DELETE CASCADE;

-- Foreign key to identity
ALTER TABLE protocol.authorization_code
    ADD CONSTRAINT authorization_code_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraint on code
CREATE UNIQUE INDEX authorization_code_code_key ON protocol.authorization_code (code);

-- Indexes for common queries
CREATE INDEX authorization_code_code_idx ON protocol.authorization_code (code);
CREATE INDEX authorization_code_client_id_idx ON protocol.authorization_code (client_id);
CREATE INDEX authorization_code_account_id_idx ON protocol.authorization_code (account_id);
CREATE INDEX authorization_code_expires_at_idx ON protocol.authorization_code (expires_at);

-- Comments
COMMENT ON TABLE protocol.authorization_code IS 'OAuth 2.1 authorization codes with PKCE support';
COMMENT ON COLUMN protocol.authorization_code.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN protocol.authorization_code.code IS 'Authorization code (base64url encoded)';
COMMENT ON COLUMN protocol.authorization_code.client_id IS 'Reference to OAuth client';
COMMENT ON COLUMN protocol.authorization_code.account_id IS 'Reference to account';
COMMENT ON COLUMN protocol.authorization_code.identity_id IS 'Reference to identity';
COMMENT ON COLUMN protocol.authorization_code.redirect_uri IS 'Redirect URI used in authorization request';
COMMENT ON COLUMN protocol.authorization_code.scopes IS 'Granted scopes';
COMMENT ON COLUMN protocol.authorization_code.code_challenge IS 'PKCE code challenge';
COMMENT ON COLUMN protocol.authorization_code.code_challenge_method IS 'PKCE code challenge method: S256';
COMMENT ON COLUMN protocol.authorization_code.expires_at IS 'Code expiration timestamp';
COMMENT ON COLUMN protocol.authorization_code.used_at IS 'Timestamp when code was exchanged';
COMMENT ON COLUMN protocol.authorization_code.created_at IS 'Record creation timestamp';