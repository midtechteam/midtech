-- Seed data for MID Technology website
-- Only add verified, factual data

-- Insert TripO as a product
INSERT INTO products (name, slug, tagline, description, features, url, is_published)
VALUES (
    'TripO',
    'tripo',
    'Travel, Redefined.',
    'TripO is a product of MID Technology Private Limited — an innovative travel platform designed to connect people with extraordinary travel experiences. TripO makes discovering, planning, and booking travel seamless and enjoyable.',
    '["Discover unique travel destinations", "Seamless trip planning and booking", "Personalized recommendations", "Community-driven travel insights", "Real-time travel information"]'::jsonb,
    'https://tripoapp.in/',
    true
)
ON CONFLICT (slug) DO NOTHING;
