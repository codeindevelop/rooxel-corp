-- ROOXEL Identity — Create Processing Checkpoint Table
-- Creates the processing_checkpoint table in the worker schema.
-- Dependencies: 202612060001_create_schemas_and_extensions

CREATE TABLE worker.processing_checkpoint (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    processor VARCHAR(100) NOT NULL,
    cursor VARCHAR(255) NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB
);

-- Unique constraint on processor (one checkpoint per processor)
CREATE UNIQUE INDEX processing_checkpoint_processor_key ON worker.processing_checkpoint (processor);

-- Index for processor lookups
CREATE INDEX processing_checkpoint_processor_idx ON worker.processing_checkpoint (processor);

-- Comments
COMMENT ON TABLE worker.processing_checkpoint IS 'Checkpoint cursors for event stream processors';
COMMENT ON COLUMN worker.processing_checkpoint.id IS 'Unique identifier (UUID v4)';
COMMENT ON COLUMN worker.processing_checkpoint.processor IS 'Processor identifier (e.g., kafka-consumer-group)';
COMMENT ON COLUMN worker.processing_checkpoint.cursor IS 'Last processed offset/cursor';
COMMENT ON COLUMN worker.processing_checkpoint.processed_at IS 'Last checkpoint timestamp';
COMMENT ON COLUMN worker.processing_checkpoint.metadata IS 'Additional processor state as JSONB';