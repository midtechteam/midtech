-- Migration: 001_initial_schema
-- Description: Create initial database tables for MID Technology website.

-- ============================================================
-- Enable UUID extension
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- contact_submissions
-- ============================================================
CREATE TABLE IF NOT EXISTS contact_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    email VARCHAR(320) NOT NULL,
    company VARCHAR(200),
    subject VARCHAR(300) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'read', 'replied', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX idx_contact_submissions_created_at ON contact_submissions(created_at DESC);

-- ============================================================
-- job_openings
-- ============================================================
CREATE TABLE IF NOT EXISTS job_openings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    slug VARCHAR(300) NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    employment_type VARCHAR(50) NOT NULL
        CHECK (employment_type IN ('Full-time', 'Part-time', 'Contract', 'Internship')),
    description TEXT NOT NULL,
    requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_job_openings_slug ON job_openings(slug);
CREATE INDEX idx_job_openings_published ON job_openings(is_published);

-- ============================================================
-- job_applications
-- ============================================================
CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_opening_id UUID NOT NULL REFERENCES job_openings(id) ON DELETE CASCADE,
    applicant_name VARCHAR(200) NOT NULL,
    email VARCHAR(320) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    resume_path TEXT,
    cover_letter TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'reviewed', 'shortlisted', 'rejected', 'hired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_job_applications_job_id ON job_applications(job_opening_id);
CREATE INDEX idx_job_applications_status ON job_applications(status);
CREATE INDEX idx_job_applications_created_at ON job_applications(created_at DESC);

-- ============================================================
-- admin_profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID UNIQUE,
    email VARCHAR(320) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'editor'
        CHECK (role IN ('admin', 'editor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- products (optional, for future dynamic products)
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    tagline VARCHAR(300) NOT NULL,
    description TEXT NOT NULL,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    url TEXT,
    image_url TEXT,
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Enable RLS
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_openings ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- contact_submissions: public can insert, only service role can read/update
CREATE POLICY "Anyone can submit contact form"
    ON contact_submissions FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

CREATE POLICY "Service role can manage contact submissions"
    ON contact_submissions FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- job_openings: public can read published, service role manages all
CREATE POLICY "Anyone can read published jobs"
    ON job_openings FOR SELECT
    TO anon, authenticated
    USING (is_published = true);

CREATE POLICY "Service role can manage job openings"
    ON job_openings FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- job_applications: public can insert, service role can manage
CREATE POLICY "Anyone can submit application"
    ON job_applications FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

CREATE POLICY "Service role can manage applications"
    ON job_applications FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- admin_profiles: service role only
CREATE POLICY "Service role can manage admin profiles"
    ON admin_profiles FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- products: public can read published, service role manages all
CREATE POLICY "Anyone can read published products"
    ON products FOR SELECT
    TO anon, authenticated
    USING (is_published = true);

CREATE POLICY "Service role can manage products"
    ON products FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
