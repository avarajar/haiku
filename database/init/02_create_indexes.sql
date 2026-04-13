-- Haiku project — indexes for the items table

-- Filter by completion status (common list view query)
CREATE INDEX IF NOT EXISTS idx_items_completed
    ON items (completed);

-- Sort by creation time (default ordering)
CREATE INDEX IF NOT EXISTS idx_items_created_at
    ON items (created_at DESC);

-- Full-text search on title and description
CREATE INDEX IF NOT EXISTS idx_items_title_fts
    ON items USING GIN (to_tsvector('english', title));

CREATE INDEX IF NOT EXISTS idx_items_description_fts
    ON items USING GIN (to_tsvector('english', COALESCE(description, '')));

-- Composite: active items sorted by recency (common dashboard query)
CREATE INDEX IF NOT EXISTS idx_items_completed_created_at
    ON items (completed, created_at DESC);
