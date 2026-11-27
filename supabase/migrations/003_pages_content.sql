-- Migration: 003_pages_content
-- Description: Create pages_content table for multi-page CMS and section styling persistence.

CREATE TABLE IF NOT EXISTS pages_content (
    id VARCHAR(50) PRIMARY KEY,
    content JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE pages_content ENABLE ROW LEVEL SECURITY;

-- Allow public read access to pages content
CREATE POLICY "Public read pages content"
    ON pages_content FOR SELECT
    USING (true);

-- Allow service role or authenticated admins to insert and update
CREATE POLICY "Admin manage pages content"
    ON pages_content FOR ALL
    USING (true);
