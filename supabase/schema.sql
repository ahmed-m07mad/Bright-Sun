-- ============================================================================
-- Bright Sun Outdoor Solutions — Supabase Schema, Grants, RLS & Realtime
-- Run this script in the Supabase SQL Editor.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.locations (
  slug TEXT PRIMARY KEY,
  city TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  desc_en TEXT NOT NULL DEFAULT '',
  desc_ar TEXT NOT NULL DEFAULT '',
  image_key TEXT NOT NULL DEFAULT 'day',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.locations TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.locations TO authenticated;

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read locations" ON public.locations;
CREATE POLICY "Public can read locations"
  ON public.locations
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert locations" ON public.locations;
CREATE POLICY "Authenticated users can insert locations"
  ON public.locations
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update locations" ON public.locations;
CREATE POLICY "Authenticated users can update locations"
  ON public.locations
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete locations" ON public.locations;
CREATE POLICY "Authenticated users can delete locations"
  ON public.locations
  FOR DELETE
  TO authenticated
  USING (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'locations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.locations;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.ads (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  city TEXT NOT NULL,
  location_slug TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  landmark_en TEXT NOT NULL DEFAULT '',
  landmark_ar TEXT NOT NULL DEFAULT '',
  direction_en TEXT NOT NULL DEFAULT '',
  direction_ar TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'Billboards',
  format TEXT NOT NULL DEFAULT 'Unipole',
  lighting_en TEXT NOT NULL DEFAULT 'Frontlit LED',
  lighting_ar TEXT NOT NULL DEFAULT 'إضاءة أمامية LED',
  size TEXT NOT NULL DEFAULT '14m × 5m',
  faces_en TEXT NOT NULL DEFAULT 'Double-Sided',
  faces_ar TEXT NOT NULL DEFAULT 'وجهان',
  impressions_en TEXT NOT NULL DEFAULT '200K daily views',
  impressions_ar TEXT NOT NULL DEFAULT '200 ألف مشاهدة يوميًا',
  is_rented BOOLEAN NOT NULL DEFAULT FALSE,
  rental_start DATE,
  rental_end DATE,
  available_from DATE,
  campaign_note_en TEXT NOT NULL DEFAULT '',
  campaign_note_ar TEXT NOT NULL DEFAULT '',
  image_key TEXT NOT NULL DEFAULT 'day',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT SELECT ON public.ads TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.ads TO authenticated;

ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read ads" ON public.ads;
CREATE POLICY "Public can read ads"
  ON public.ads
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert ads" ON public.ads;
CREATE POLICY "Authenticated users can insert ads"
  ON public.ads
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update ads" ON public.ads;
CREATE POLICY "Authenticated users can update ads"
  ON public.ads
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete ads" ON public.ads;
CREATE POLICY "Authenticated users can delete ads"
  ON public.ads
  FOR DELETE
  TO authenticated
  USING (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'ads'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.ads;
  END IF;
END $$;
