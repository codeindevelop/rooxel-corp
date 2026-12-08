-- ROOXEL Identity — Create Audit Log Table
-- Creates the audit_log table in the admin schema.
-- Dependencies: 202612060001_create_schemas_and_extensions, 202612060003_create_account_table

CREATE TABLE admin.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL,
    actor_id VARCHAR(255) NOT NULL,
    actor_type VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(100),
    target_id VARCHAR(255),
    metadata JSONB,
    result VARCHAR(20) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Foreign key to account
ALTER TABLE admin.audit_log
    ADD CONSTRAINT audit_log_account_id_fkey
    FOREIGN KEY (account_id) REFERENCES account.account (id)
    ON DELETE CASCADE;

-- Indexes for common queries
CREATE INDEX audit_log_account_id_idx ON admin.audit_log (account_id);
CREATE INDEX audit_log_actor_id_idx ON admin.audit_log (actor_id);
CREATE INDEX audit_log_action_idx ON admin.audit_log (action);
CREATE INDEX audit_log_target_type_id_idx ON admin.audit_log (target_type, target_id);
CREATE INDEX audit_log_result_idx ON admin.audit_log (result);
CREATE INDEX audit_log_timestamp_idx ON admin.audit_log (timestamp);

-- Comments
COMMENT ON TABLE admin.audit_log IS 'Administrative audit trail for privileged operations';
COMMENT ON COLUMN admin.audit_log.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN admin.audit_log.account_id IS 'Reference to the affected account';
COMMENT ON COLUMN admin.audit_log.actor_id IS 'Identifier of the actor (user ID, admin ID, system)';
COMMENT ON COLUMN admin.audit_log.actor_type IS 'Actor type: user, admin, system';
COMMENT ON COLUMN admin.audit_log.action IS 'Action performed: create, update, delete, suspend, etc.';
COMMENT ON COLUMN admin.audit_log.target_type IS 'Type of target resource';
COMMENT ON COLUMN admin.audit_log.target_id IS 'Identifier of target resource';
COMMENT ON COLUMN admin.audit_log.metadata IS 'Additional action-specific data as JSONB';
COMMENT ON COLUMN admin.audit_log.result IS 'Result: success, failure, pending';
COMMENT ON COLUMN admin.audit_log.ip_address IS 'Actor IP address';
COMMENT ON COLUMN admin.audit_log.user_agent IS 'Actor User-Agent string';
COMMENT ON COLUMN admin.audit_log.timestamp IS 'Event timestamp';