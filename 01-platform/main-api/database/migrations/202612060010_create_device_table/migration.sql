-- ROOXEL Identity — Create Device Table
-- Creates the device table in the security schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060003_create_account_table

CREATE TABLE security.device (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    fingerprint VARCHAR(255),
    user_agent TEXT,
    last_ip_address VARCHAR(45),
    last_country VARCHAR(100),
    trusted BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    revocation_reason VARCHAR(255),
    first_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ
);

-- Foreign key to account
ALTER TABLE security.device
    ADD CONSTRAINT device_account_id_fkey
    FOREIGN KEY (account_id) REFERENCES account.account (id)
    ON DELETE CASCADE;

-- Unique constraint on fingerprint
CREATE UNIQUE INDEX device_fingerprint_key ON security.device (fingerprint) WHERE fingerprint IS NOT NULL;

-- Indexes for common queries
CREATE INDEX device_account_id_idx ON security.device (account_id);
CREATE INDEX device_status_idx ON security.device (status);
CREATE INDEX device_fingerprint_idx ON security.device (fingerprint);

-- Comments
COMMENT ON TABLE security.device IS 'Trusted and known devices associated with accounts';
COMMENT ON COLUMN security.device.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN security.device.account_id IS 'Reference to the account record';
COMMENT ON COLUMN security.device.name IS 'User-assigned device name';
COMMENT ON COLUMN security.device.type IS 'Device type: mobile, desktop, tablet, tv, other';
COMMENT ON COLUMN security.device.fingerprint IS 'Browser/device fingerprint hash';
COMMENT ON COLUMN security.device.user_agent IS 'Last seen User-Agent string';
COMMENT ON COLUMN security.device.last_ip_address IS 'Last seen IP address';
COMMENT ON COLUMN security.device.last_country IS 'Last seen country';
COMMENT ON COLUMN security.device.trusted IS 'Whether device is marked as trusted';
COMMENT ON COLUMN security.device.status IS 'Device status: active, revoked, expired';
COMMENT ON COLUMN security.device.revocation_reason IS 'Reason for revocation if revoked';
COMMENT ON COLUMN security.device.first_seen_at IS 'First seen timestamp';
COMMENT ON COLUMN security.device.last_seen_at IS 'Last seen timestamp';
COMMENT ON COLUMN security.device.revoked_at IS 'Revocation timestamp';