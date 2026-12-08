-- ROOXEL Identity — Create Job State Table
-- Creates the job_state table in the worker schema.
-- Dependencies: 202612060001_create_schemas_and_extensions

CREATE TABLE worker.job_state (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 3,
    last_error TEXT,
    scheduled_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX job_state_job_type_idx ON worker.job_state (job_type);
CREATE INDEX job_state_status_idx ON worker.job_state (status);
CREATE INDEX job_state_scheduled_at_idx ON worker.job_state (scheduled_at);

-- Trigger to auto-update updated_at
CREATE TRIGGER job_state_updated_at
    BEFORE UPDATE ON worker.job_state
    FOR EACH ROW
    EXECUTE FUNCTION account.update_updated_at_column();

-- Comments
COMMENT ON TABLE worker.job_state IS 'Background job queue with retry and dead-letter support';
COMMENT ON COLUMN worker.job_state.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN worker.job_state.job_type IS 'Job type identifier';
COMMENT ON COLUMN worker.job_state.payload IS 'Job payload as JSONB';
COMMENT ON COLUMN worker.job_state.status IS 'Job status: pending, processing, completed, failed, dead_letter';
COMMENT ON COLUMN worker.job_state.attempts IS 'Number of processing attempts';
COMMENT ON COLUMN worker.job_state.max_attempts IS 'Maximum allowed attempts';
COMMENT ON COLUMN worker.job_state.last_error IS 'Last error message if failed';
COMMENT ON COLUMN worker.job_state.scheduled_at IS 'Scheduled execution timestamp';
COMMENT ON COLUMN worker.job_state.started_at IS 'Processing start timestamp';
COMMENT ON COLUMN worker.job_state.completed_at IS 'Completion timestamp';
COMMENT ON COLUMN worker.job_state.created_at IS 'Record creation timestamp';
COMMENT ON COLUMN worker.job_state.updated_at IS 'Record last update timestamp';