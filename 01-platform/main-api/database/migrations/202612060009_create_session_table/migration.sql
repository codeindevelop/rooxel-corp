-- ROOXEL Identity — Create Session Table
-- Creates the session table in the session schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table, 202612060003_create_account_table

CREATE TABLE session.session (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL,
    identity_id UUID NOT NULL,
    client_id VARCHAR(255),
    device_id VARCHAR(255),
    device_name VARCHAR(255),
    device_type VARCHAR(50),
    user_agent TEXT,
    ip_address VARCHAR(45),
    country VARCHAR(100),
    city VARCHAR(100),
    mfa_verified BOOLEAN NOT NULL DEFAULT FALSE,
    passkey_used BOOLEAN NOT NULL DEFAULT FALSE,
    risk_score REAL NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    revocation_reason VARCHAR(255),
    revocation_details TEXT,
    revoked_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ
);

-- Foreign key to account
ALTER TABLE session.session
    ADD CONSTRAINT session_account_id_fkey
    FOREIGN KEY (account_id) REFERENCES account.account (id)
    ON DELETE CASCADE;

-- Foreign key to identity
ALTER TABLE session.session
    ADD CONSTRAINT session_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Indexes for common queries
CREATE INDEX session_account_id_idx ON session.session (account_id);
CREATE INDEX session_identity_id_idx ON session.session (identity_id);
CREATE INDEX session_status_idx ON session.session (status);
CREATE INDEX session_expires_at_idx ON session.session (expires_at);
CREATE INDEX session_device_id_idx ON session.session (device_id);
CREATE INDEX session_client_id_idx ON session.session (client_id);

-- Comments
COMMENT ON TABLE session.session IS 'Authentication sessions with device and risk context';
COMMENT ON COLUMN session.session.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN session.session.account_id IS 'Reference to the account record';
COMMENT ON COLUMN session.session.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN session.session.client_id IS 'OAuth client ID if session originated from OAuth';
COMMENT ON COLUMN session.session.device_id IS 'Device fingerprint identifier';
COMMENT ON COLUMN session.session.device_name IS 'Human-readable device name';
COMMENT ON COLUMN session.session.device_type IS 'Device type: mobile, desktop, tablet, tv, other';
COMMENT ON COLUMN session.session.user_agent IS 'HTTP User-Agent string';
COMMENT ON COLUMN session.session.ip_address IS 'Client IP address (IPv4 or IPv6)';
COMMENT ON COLUMN session.session.country IS 'GeoIP country';
COMMENT ON COLUMN session.session.city IS 'GeoIP city';
COMMENT ON COLUMN session.session.mfa_verified IS 'Whether MFA was verified in this session';
COMMENT ON COLUMN session.session.passkey_used IS 'Whether passkey was used in this session';
COMMENT ON COLUMN session.session.risk_score IS 'Calculated risk score (0.0 - 1.0)';
COMMENT ON COLUMN session.session.status IS 'Session status: active, expired, revoked';
COMMENT ON COLUMN session.session.revocation_reason IS 'Reason for revocation if revoked';
COMMENT ON COLUMN session.session.revocation_details IS 'Additional revocation details';
COMMENT ON COLUMN session.session.revoked_by_admin IS 'Whether revoked by administrator';
COMMENT ON COLUMN session.session.created_at IS 'Session creation timestamp';
COMMENT ON COLUMN session.session.last_activity_at IS 'Last activity timestamp';
COMMENT ON COLUMN session.session.expires_at IS 'Session expiration timestamp';
COMMENT ON COLUMN session.session.revoked_at IS 'Revocation timestamp';