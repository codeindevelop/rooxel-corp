-- ROOXEL Identity — Create Outbox Event Table
-- Creates the outbox_event table in the worker schema.
-- Dependencies: 202612060001_create_schemas_and_extensions

CREATE TABLE worker.outbox_event (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

-- Indexes for common queries
CREATE INDEX outbox_event_event_type_idx ON worker.outbox_event (event_type);
CREATE INDEX outbox_event_status_idx ON worker.outbox_event (status);
CREATE INDEX outbox_event_created_at_idx ON worker.outbox_event (created_at);

-- Comments
COMMENT ON TABLE worker.outbox_event IS 'Transactional outbox for reliable event publishing';
COMMENT ON COLUMN worker.outbox_event.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN worker.outbox_event.event_type IS 'Event type (versioned): e.g., identity.created.v1, account.suspended.v1';
COMMENT ON COLUMN worker.outbox_event.payload IS 'Event payload as JSONB';
COMMENT ON COLUMN worker.outbox_event.status IS 'Publication status: pending, published, failed';
COMMENT ON COLUMN worker.outbox_event.attempts IS 'Number of publication attempts';
COMMENT ON COLUMN worker.outbox_event.last_error IS 'Last publication error message';
COMMENT ON COLUMN worker.outbox_event.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN worker.outbox_event.published_at IS 'Publication timestamp';