-- ROOXEL Identity — Create OAuth Client Table
-- Creates the oauth_client table in the protocol schema.
-- Dependencies: 202612060001_create_schemas_and_extensions

CREATE TABLE protocol.oauth_client (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id VARCHAR(255) NOT NULL,
    client_secret VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'confidential',
    redirect_uris TEXT[] NOT NULL,
    grant_types TEXT[] NOT NULL DEFAULT ARRAY['authorization_code', 'refresh_token'],
    scopes TEXT[] NOT NULL DEFAULT ARRAY['openid', 'profile', 'email'],
    allowed_origins TEXT,
    require_pkce BOOLEAN NOT NULL DEFAULT TRUE,
    token_endpoint_auth_method VARCHAR(50) NOT NULL DEFAULT 'client_secret_basic',
    access_token_ttl INTEGER NOT NULL DEFAULT 3600,
    refresh_token_ttl INTEGER NOT NULL DEFAULT 2592000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Unique constraint on client_id
CREATE UNIQUE INDEX oauth_client_client_id_key ON protocol.oauth_client (client_id);

-- Index for lookups
CREATE INDEX oauth_client_client_id_idx ON protocol.oauth_client (client_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER oauth_client_updated_at
    BEFORE UPDATE ON protocol.oauth_client
    FOR EACH ROW
    EXECUTE FUNCTION account.update_updated_at_column();

-- Comments
COMMENT ON TABLE protocol.oauth_client IS 'OAuth 2.1 / OpenID Connect client registrations';
COMMENT ON COLUMN protocol.oauth_client.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN protocol.oauth_client.client_id IS 'Public client identifier';
COMMENT ON COLUMN protocol.oauth_client.client_secret IS 'Client secret (nullable for public clients)';
COMMENT ON COLUMN protocol.oauth_client.name IS 'Client application name';
COMMENT ON COLUMN protocol.oauth_client.description IS 'Client application description';
COMMENT ON COLUMN protocol.oauth_client.type IS 'Client type: confidential, public';
COMMENT ON COLUMN protocol.oauth_client.redirect_uris IS 'Allowed redirect URIs';
COMMENT ON COLUMN protocol.oauth_client.grant_types IS 'Allowed OAuth grant types';
COMMENT ON COLUMN protocol.oauth_client.scopes IS 'Allowed OIDC scopes';
COMMENT ON COLUMN protocol.oauth_client.allowed_origins IS 'CORS allowed origins (comma-separated)';
COMMENT ON COLUMN protocol.oauth_client.require_pkce IS 'Whether PKCE is required';
COMMENT ON COLUMN protocol.oauth_client.token_endpoint_auth_method IS 'Token endpoint auth method';
COMMENT ON COLUMN protocol.oauth_client.access_token_ttl IS 'Access token TTL in seconds';
COMMENT ON COLUMN protocol.oauth_client.refresh_token_ttl IS 'Refresh token TTL in seconds';
COMMENT ON COLUMN protocol.oauth_client.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN protocol.oauth_client.updated_at IS 'Record last update timestamp';