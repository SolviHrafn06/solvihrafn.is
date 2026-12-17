-- Run once on databases created before daily_results had an attempts column.
-- schema.sql already includes it for new databases.
ALTER TABLE daily_results ADD COLUMN attempts INTEGER CHECK (attempts IS NULL OR attempts BETWEEN 0 AND 99);
