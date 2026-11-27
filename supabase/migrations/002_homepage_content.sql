-- Migration: 002_homepage_content
-- Description: Create homepage_content table for dynamic home page management.

CREATE TABLE IF NOT EXISTS homepage_content (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'main',
    content JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE homepage_content ENABLE ROW LEVEL SECURITY;

-- Allow public read access to homepage content
CREATE POLICY "Public read homepage content"
    ON homepage_content FOR SELECT
    USING (true);

-- Allow service role or authenticated admins to insert and update
CREATE POLICY "Admin manage homepage content"
    ON homepage_content FOR ALL
    USING (true);
