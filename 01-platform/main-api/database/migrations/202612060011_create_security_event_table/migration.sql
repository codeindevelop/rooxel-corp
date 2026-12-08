-- ROOXEL Identity — Create Security Event Table
-- Creates the security_event table in the security schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060003_create_account_table, 202612060010_create_device_table

CREATE TABLE security.security_event (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_id UUID,
    country VARCHAR(100),
    metadata JSONB,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to account
ALTER TABLE security.security_event
    ADD CONSTRAINT security_event_account_id_fkey
    FOREIGN KEY (account_id) REFERENCES account.account (id)
    ON DELETE CASCADE;

-- Foreign key to device (nullable)
ALTER TABLE security.security_event
    ADD CONSTRAINT security_event_device_id_fkey
    FOREIGN KEY (device_id) REFERENCES security.device (id)
    ON DELETE SET NULL;

-- Indexes for common queries
CREATE INDEX security_event_account_id_idx ON security.security_event (account_id);
CREATE INDEX security_event_event_type_idx ON security.security_event (event_type);
CREATE INDEX security_event_severity_idx ON security.security_event (severity);
CREATE INDEX security_event_timestamp_idx ON security.security_event (timestamp);
CREATE INDEX security_event_device_id_idx ON security.security_event (device_id);

-- Comments
COMMENT ON TABLE security.security_event IS 'Security-relevant events for threat detection and audit';
COMMENT ON COLUMN security.security_event.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN security.security_event.account_id IS 'Reference to the account record';
COMMENT ON COLUMN security.security_event.event_type IS 'Event type: login_success, login_failed, mfa_failed, suspicious_activity, etc.';
COMMENT ON COLUMN security.security_event.severity IS 'Severity level: low, medium, high, critical';
COMMENT ON COLUMN security.security_event.ip_address IS 'Client IP address';
COMMENT ON COLUMN security.security_event.user_agent IS 'HTTP User-Agent string';
COMMENT ON COLUMN security.security_event.device_id IS 'Reference to device if known';
COMMENT ON COLUMN security.security_event.country IS 'GeoIP country';
COMMENT ON COLUMN security.security_event.metadata IS 'Additional event-specific data as JSONB';
COMMENT ON COLUMN security.security_event.timestamp IS 'Event timestamp';