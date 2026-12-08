-- ROOXEL Identity — Create Passkey Credential Table
-- Creates the passkey_credential table in the account schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060002_create_identity_table

CREATE TABLE account.passkey_credential (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identity_id UUID NOT NULL,
    credential_id VARCHAR(255) NOT NULL,
    public_key TEXT NOT NULL,
    counter INTEGER NOT NULL DEFAULT 0,
    device_type VARCHAR(50) NOT NULL DEFAULT 'platform',
    transports TEXT[] NOT NULL DEFAULT ARRAY['internal'],
    name VARCHAR(255) NOT NULL DEFAULT 'Passkey',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_used_at TIMESTAMPTZ
);

-- Foreign key to identity
ALTER TABLE account.passkey_credential
    ADD CONSTRAINT passkey_credential_identity_id_fkey
    FOREIGN KEY (identity_id) REFERENCES account.identity (id)
    ON DELETE CASCADE;

-- Unique constraint on credential_id
CREATE UNIQUE INDEX passkey_credential_credential_id_key ON account.passkey_credential (credential_id);

-- Indexes for common queries
CREATE INDEX passkey_credential_identity_id_idx ON account.passkey_credential (identity_id);
CREATE INDEX passkey_credential_credential_id_idx ON account.passkey_credential (credential_id);

-- Comments
COMMENT ON TABLE account.passkey_credential IS 'WebAuthn/FIDO2 passkey credentials';
COMMENT ON COLUMN account.passkey_credential.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN account.passkey_credential.identity_id IS 'Reference to the identity record';
COMMENT ON COLUMN account.passkey_credential.credential_id IS 'WebAuthn credential ID (base64url encoded)';
COMMENT ON COLUMN account.passkey_credential.public_key IS 'COSE-encoded public key';
COMMENT ON COLUMN account.passkey_credential.counter IS 'Signature counter for replay protection';
COMMENT ON COLUMN account.passkey_credential.device_type IS 'Authenticator device type: platform, cross-platform';
COMMENT ON COLUMN account.passkey_credential.transports IS 'Supported transports: internal, usb, nfc, ble, hybrid';
COMMENT ON COLUMN account.passkey_credential.name IS 'User-assigned name for the passkey';
COMMENT ON COLUMN account.passkey_credential.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN account.passkey_credential.last_used_at IS 'Last authentication timestamp';