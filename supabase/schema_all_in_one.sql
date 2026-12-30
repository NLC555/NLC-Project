-- =============================================================================
-- NLC (Narayana Logistics & Construction) — All-In-One Supabase SQL Setup
-- File:   supabase/schema_all_in_one.sql
-- Target: Supabase Dashboard -> SQL Editor (PostgreSQL 15+)
--
-- Execution Order:
--   Part 1: 202612290001_initial_schema.sql (extensions, enums, tables, triggers)
--   Part 2: 202612290002_rls_and_storage.sql (RBAC helpers, RLS, storage buckets)
--   Part 3: seed.sql (idempotent verified live data)
--
-- This script is wrapped in a transaction and is safe to re-run (idempotent).
-- =============================================================================

BEGIN;

-- =============================================================================
-- PART 1: INITIAL SCHEMA
-- =============================================================================
-- =============================================================================
-- NLC (Narayana Logistics & Construction) — Initial Database Schema
-- Migration: 202612290001_initial_schema.sql
-- Target:    Supabase PostgreSQL 15+
--
-- Scope & Reconciliation Notes:
--   - Implements TRD §4 (Database Architecture) and reconciles cleanly with
--     the live Next.js app (src/lib/logistics-config.ts,
--     src/lib/construction-config.ts, src/app/api/quote/route.ts).
--   - Intentionally EXCLUDES shipment-tracking / LR status tables because
--     /logistics/track and /api/track were removed by the business owner.
--     Shipment status enquiries go directly to the dispatch desk.
--   - Uses idempotent guards for extensions, enum types, indexes, and triggers.
--   - RLS policies & storage buckets are defined in 202612290002_rls_and_storage.sql.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Extensions
-- -----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 2. Custom Enum Types (idempotent creation)
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'division_slug' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.division_slug AS ENUM ('logistics', 'construction');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'staff_role' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.staff_role AS ENUM (
      'super_admin',
      'admin',
      'content_manager',
      'sales_rep',
      'finance_viewer'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'asset_kind' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.asset_kind AS ENUM (
      'truck',
      'lcv',
      'trailer',
      'container',
      'closed_body',
      'excavator',
      'loader',
      'crane',
      'concrete_pump',
      'compactor',
      'other'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'ownership_type' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.ownership_type AS ENUM ('owned', 'leased', 'partner');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'project_status' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.project_status AS ENUM ('completed', 'ongoing', 'upcoming');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'media_type' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.media_type AS ENUM ('image', 'video');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'enquiry_type' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.enquiry_type AS ENUM (
      'contact',
      'service_enquiry',
      'shipment_enquiry',
      'project_enquiry',
      'consultation_request',
      'quote_request'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'enquiry_status' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.enquiry_status AS ENUM (
      'new',
      'in_review',
      'contacted',
      'quoted',
      'won',
      'closed',
      'archived'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'quote_status' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.quote_status AS ENUM (
      'requested',
      'preparing',
      'issued',
      'approved',
      'rejected',
      'expired'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'payment_status' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.payment_status AS ENUM (
      'initiated',
      'pending',
      'authorized',
      'captured',
      'succeeded',
      'failed',
      'cancelled',
      'partially_refunded',
      'refunded',
      'disputed'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'webhook_processing_status' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.webhook_processing_status AS ENUM (
      'received',
      'processed',
      'ignored_duplicate',
      'failed'
    );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'reconciliation_check_source' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.reconciliation_check_source AS ENUM (
      'scheduled_job',
      'manual_admin',
      'provider_settlement_report'
    );
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 3. Reusable Timestamp Trigger Function
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 4. Core RBAC & Organization Tables
-- -----------------------------------------------------------------------------

-- 4.1 roles
CREATE TABLE IF NOT EXISTS public.roles (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code         public.staff_role NOT NULL UNIQUE,
  display_name text NOT NULL CHECK (btrim(display_name) <> ''),
  description  text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- 4.2 divisions
CREATE TABLE IF NOT EXISTS public.divisions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             public.division_slug NOT NULL UNIQUE,
  name             text NOT NULL CHECK (btrim(name) <> ''),
  brand_name       text NOT NULL CHECK (btrim(brand_name) <> ''),
  tagline          text,
  hero_media_url   text,
  hero_poster_url  text,
  accent_hex       text CHECK (accent_hex IS NULL OR accent_hex ~ '^#[0-9A-Fa-f]{6}$'),
  contact_email    text CHECK (
    contact_email IS NULL OR contact_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  contact_phone    text CHECK (contact_phone IS NULL OR btrim(contact_phone) <> ''),
  whatsapp_digits  text CHECK (whatsapp_digits IS NULL OR whatsapp_digits ~ '^[0-9]{10,15}$'),
  business_hours   text,
  office_address   text,
  is_active        boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- 4.3 profiles (internal staff extending auth.users; public visitors have no rows)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   text NOT NULL CHECK (btrim(full_name) <> ''),
  email       text NOT NULL UNIQUE CHECK (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone       text,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 4.4 user_roles (assigns RBAC roles; division_id NULL = unrestricted across both divisions)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id      uuid NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  division_id  uuid REFERENCES public.divisions(id) ON DELETE CASCADE,
  assigned_by  uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Prevent duplicate (user, role, division) including when division_id IS NULL
CREATE UNIQUE INDEX IF NOT EXISTS uq_user_roles_assignment
  ON public.user_roles (
    user_id,
    role_id,
    COALESCE(division_id, '00000000-0000-0000-0000-000000000000'::uuid)
  );
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles (user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON public.user_roles (role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_division_id ON public.user_roles (division_id);

-- 4.5 site_settings (public-safe corporate settings & feature flags; NEVER secrets)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key         text PRIMARY KEY CHECK (key ~ '^[a-z0-9][a-z0-9._-]{1,80}$'),
  value       jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public   boolean NOT NULL DEFAULT false,
  description text,
  updated_by  uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 4.6 media_assets (centralized registry for public brand/hero/editorial media)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id   uuid REFERENCES public.divisions(id) ON DELETE SET NULL,
  bucket_name   text, -- NULL when served statically from Next.js /public
  storage_path  text NOT NULL UNIQUE CHECK (btrim(storage_path) <> ''),
  media_type    public.media_type NOT NULL DEFAULT 'image',
  usage_key     text CHECK (usage_key IS NULL OR usage_key ~ '^[a-z0-9][a-z0-9._-]{1,80}$'),
  alt_text      text NOT NULL CHECK (btrim(alt_text) <> ''),
  caption       text,
  poster_path   text,
  mime_type     text,
  is_public     boolean NOT NULL DEFAULT true,
  sort_order    integer NOT NULL DEFAULT 0,
  uploaded_by   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_division ON public.media_assets (division_id, usage_key);
CREATE INDEX IF NOT EXISTS idx_media_assets_public_sort ON public.media_assets (is_public, sort_order);

-- -----------------------------------------------------------------------------
-- 5. Catalog & CMS Tables (Public Read When Published)
-- -----------------------------------------------------------------------------

-- 5.1 services (Logistics & Construction service offerings)
CREATE TABLE IF NOT EXISTS public.services (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id      uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  slug             text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title            text NOT NULL CHECK (btrim(title) <> ''),
  short_title      text,
  category         text,
  short_summary    text NOT NULL CHECK (btrim(short_summary) <> ''),
  description      text,
  typical_use      text,
  highlights       jsonb NOT NULL DEFAULT '[]'::jsonb,
  faqs             jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_image_path text,
  cover_image_alt  text,
  seo_title        text,
  seo_description  text,
  is_featured      boolean NOT NULL DEFAULT false,
  is_published     boolean NOT NULL DEFAULT false,
  sort_order       integer NOT NULL DEFAULT 0,
  created_by       uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_services_division_slug UNIQUE (division_id, slug),
  CONSTRAINT chk_services_cover_alt CHECK (
    cover_image_path IS NULL OR btrim(COALESCE(cover_image_alt, '')) <> ''
  ),
  CONSTRAINT chk_services_highlights_array CHECK (jsonb_typeof(highlights) = 'array'),
  CONSTRAINT chk_services_faqs_array CHECK (jsonb_typeof(faqs) = 'array')
);

CREATE INDEX IF NOT EXISTS idx_services_div_pub_sort
  ON public.services (division_id, is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_services_slug ON public.services (slug);

-- 5.2 assets_catalog (unified Logistics fleet vehicles & Construction equipment)
CREATE TABLE IF NOT EXISTS public.assets_catalog (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id       uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  slug              text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name              text NOT NULL CHECK (btrim(name) <> ''),
  asset_kind        public.asset_kind NOT NULL,
  category_label    text NOT NULL CHECK (btrim(category_label) <> ''),
  ownership_type    public.ownership_type,
  short_summary     text,
  load_capacity     text,
  body_dimensions   text,
  usage_notes       text,
  specifications    jsonb NOT NULL DEFAULT '{}'::jsonb,
  image_path        text,
  image_alt         text,
  quantity_display  text,
  is_featured       boolean NOT NULL DEFAULT false,
  is_published      boolean NOT NULL DEFAULT false,
  sort_order        integer NOT NULL DEFAULT 0,
  created_by        uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by        uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_assets_division_slug UNIQUE (division_id, slug),
  CONSTRAINT chk_assets_image_alt CHECK (
    image_path IS NULL OR btrim(COALESCE(image_alt, '')) <> ''
  ),
  CONSTRAINT chk_assets_specs_object CHECK (jsonb_typeof(specifications) = 'object')
);

CREATE INDEX IF NOT EXISTS idx_assets_div_kind_pub
  ON public.assets_catalog (division_id, asset_kind, is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_assets_div_pub_sort
  ON public.assets_catalog (division_id, is_published, sort_order);

-- 5.3 projects (Construction portfolio; extensible to Logistics case studies)
CREATE TABLE IF NOT EXISTS public.projects (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id      uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  slug             text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title            text NOT NULL CHECK (btrim(title) <> ''),
  project_status   public.project_status NOT NULL DEFAULT 'completed',
  sector           text,
  location_label   text,
  client_name      text,
  short_summary    text NOT NULL CHECK (btrim(short_summary) <> ''),
  case_study_body  text,
  metrics          jsonb NOT NULL DEFAULT '[]'::jsonb,
  start_date       date,
  completion_date  date,
  cover_image_path text,
  cover_image_alt  text,
  seo_title        text,
  seo_description  text,
  is_featured      boolean NOT NULL DEFAULT false,
  is_published     boolean NOT NULL DEFAULT false,
  sort_order       integer NOT NULL DEFAULT 0,
  created_by       uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by       uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_projects_division_slug UNIQUE (division_id, slug),
  CONSTRAINT chk_projects_dates CHECK (
    completion_date IS NULL OR start_date IS NULL OR completion_date >= start_date
  ),
  CONSTRAINT chk_projects_cover_alt CHECK (
    cover_image_path IS NULL OR btrim(COALESCE(cover_image_alt, '')) <> ''
  ),
  CONSTRAINT chk_projects_metrics_array CHECK (jsonb_typeof(metrics) = 'array')
);

CREATE INDEX IF NOT EXISTS idx_projects_div_status_pub
  ON public.projects (division_id, project_status, is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_featured
  ON public.projects (is_featured, is_published, sort_order);

-- 5.4 project_media (ordered gallery items for project case studies)
CREATE TABLE IF NOT EXISTS public.project_media (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  media_type    public.media_type NOT NULL DEFAULT 'image',
  storage_path  text NOT NULL CHECK (btrim(storage_path) <> ''),
  poster_path   text,
  alt_text      text NOT NULL CHECK (btrim(alt_text) <> ''),
  caption       text,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_project_media_video_poster CHECK (
    media_type <> 'video' OR btrim(COALESCE(poster_path, '')) <> ''
  )
);

CREATE INDEX IF NOT EXISTS idx_project_media_project_sort
  ON public.project_media (project_id, sort_order);

-- 5.5 coverage_regions (operating hubs, inter-state corridors, port/ICD links)
CREATE TABLE IF NOT EXISTS public.coverage_regions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id   uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  slug          text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  zone_name     text NOT NULL CHECK (btrim(zone_name) <> ''),
  description   text NOT NULL CHECK (btrim(description) <> ''),
  frequency     text NOT NULL CHECK (btrim(frequency) <> ''),
  is_published  boolean NOT NULL DEFAULT true,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_coverage_division_slug UNIQUE (division_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_coverage_regions_div_pub_sort
  ON public.coverage_regions (division_id, is_published, sort_order);

-- 5.6 logistics_routes (featured corridor/route circuits)
CREATE TABLE IF NOT EXISTS public.logistics_routes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id   uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  slug          text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  route_label   text NOT NULL CHECK (btrim(route_label) <> ''),
  origin_label  text,
  dest_label    text,
  is_published  boolean NOT NULL DEFAULT true,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_routes_division_slug UNIQUE (division_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_logistics_routes_div_pub_sort
  ON public.logistics_routes (division_id, is_published, sort_order);

-- 5.7 faqs (division-scoped FAQs)
CREATE TABLE IF NOT EXISTS public.faqs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  division_id   uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  slug          text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  question      text NOT NULL CHECK (btrim(question) <> ''),
  answer        text NOT NULL CHECK (btrim(answer) <> ''),
  category      text,
  is_published  boolean NOT NULL DEFAULT true,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_faqs_division_slug UNIQUE (division_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_faqs_div_pub_sort
  ON public.faqs (division_id, is_published, sort_order);

-- -----------------------------------------------------------------------------
-- 6. Enquiry Reference Generator (Atomic Daily Counter)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiry_reference_counters (
  ref_date      date NOT NULL,
  division      public.division_slug NOT NULL,
  last_value    integer NOT NULL DEFAULT 0 CHECK (last_value >= 0),
  PRIMARY KEY (ref_date, division)
);

-- Generates NLC-LOG-YYYYMMDD-XXXX or NLC-CON-YYYYMMDD-XXXX (zero-padded to >= 4 digits).
-- Compatible with reference codes produced in src/app/api/quote/route.ts.
CREATE OR REPLACE FUNCTION public.generate_enquiry_reference(
  p_division public.division_slug
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_tag   text;
  v_seq   integer;
BEGIN
  IF p_division IS NULL THEN
    RAISE EXCEPTION 'p_division must not be NULL';
  END IF;

  v_tag := CASE
    WHEN p_division = 'construction' THEN 'CON'
    ELSE 'LOG'
  END;

  INSERT INTO public.enquiry_reference_counters (ref_date, division, last_value)
  VALUES (v_today, p_division, 1)
  ON CONFLICT (ref_date, division)
  DO UPDATE SET last_value = public.enquiry_reference_counters.last_value + 1
  RETURNING last_value INTO v_seq;

  RETURN format(
    'NLC-%s-%s-%s',
    v_tag,
    to_char(v_today, 'YYYYMMDD'),
    lpad(v_seq::text, GREATEST(4, length(v_seq::text)), '0')
  );
END;
$$;

-- -----------------------------------------------------------------------------
-- 7. Enquiries, Quote Requests, Status Audit & Attachments (Private PII)
-- -----------------------------------------------------------------------------

-- 7.1 enquiries (unified lead capture aligned with POST /api/quote & TRD §4)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code        text NOT NULL UNIQUE CHECK (
    reference_code ~ '^NLC-(LOG|CON)-[0-9]{8}-[A-Z0-9]{4,}$'
  ),
  division_id           uuid REFERENCES public.divisions(id) ON DELETE RESTRICT,
  division_slug         public.division_slug NOT NULL DEFAULT 'logistics',
  service_id            uuid REFERENCES public.services(id) ON DELETE SET NULL,
  project_id            uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  asset_id              uuid REFERENCES public.assets_catalog(id) ON DELETE SET NULL,
  enquiry_type          public.enquiry_type NOT NULL DEFAULT 'quote_request',
  status                public.enquiry_status NOT NULL DEFAULT 'new',

  -- Customer contact details (optional email matches live QuoteForm.tsx)
  full_name             text NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  company_name          text,
  phone                 text NOT NULL CHECK (char_length(btrim(phone)) >= 6),
  email                 text CHECK (
    email IS NULL OR btrim(email) = '' OR email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),

  -- Logistics quote fields (POST /api/quote)
  pickup_location       text,
  drop_location         text,
  material_type         text,
  approx_weight         text,
  vehicle_type          text,

  -- Construction enquiry fields (POST /api/quote)
  project_type          text,
  site_location         text,

  -- Shared quote/enquiry fields
  preferred_date        date,
  subject               text,
  notes                 text,
  metadata              jsonb NOT NULL DEFAULT '{}'::jsonb,

  -- Alert & submission tracking
  automated_alert_sent  boolean NOT NULL DEFAULT false,
  alert_sent_at         timestamptz,
  consent_privacy       boolean NOT NULL DEFAULT false,
  source_page           text,
  idempotency_key       text,

  -- Internal staff workflow
  assigned_to           uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  internal_notes        text,

  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_enquiries_metadata_object CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_enquiries_idempotency
  ON public.enquiries (idempotency_key)
  WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_div_status_created
  ON public.enquiries (division_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_slug_status_created
  ON public.enquiries (division_slug, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_assigned_to
  ON public.enquiries (assigned_to)
  WHERE assigned_to IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at_desc
  ON public.enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_email
  ON public.enquiries (lower(email))
  WHERE email IS NOT NULL AND btrim(email) <> '';
CREATE INDEX IF NOT EXISTS idx_enquiries_service_id
  ON public.enquiries (service_id)
  WHERE service_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_project_id
  ON public.enquiries (project_id)
  WHERE project_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_asset_id
  ON public.enquiries (asset_id)
  WHERE asset_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_enquiries_metadata_gin
  ON public.enquiries USING gin (metadata);

-- Populate division_id & reference_code automatically if omitted on insert
CREATE OR REPLACE FUNCTION public.enquiries_before_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  -- Normalize empty email string to NULL
  IF NEW.email IS NOT NULL AND btrim(NEW.email) = '' THEN
    NEW.email := NULL;
  END IF;

  -- Synchronize division_id and division_slug
  IF NEW.division_id IS NULL THEN
    SELECT d.id INTO NEW.division_id
    FROM public.divisions d
    WHERE d.slug = NEW.division_slug
    LIMIT 1;
  ELSE
    SELECT d.slug INTO NEW.division_slug
    FROM public.divisions d
    WHERE d.id = NEW.division_id
    LIMIT 1;
  END IF;

  -- Auto-generate collision-free reference code if caller didn't supply one
  IF NEW.reference_code IS NULL OR btrim(NEW.reference_code) = '' THEN
    NEW.reference_code := public.generate_enquiry_reference(NEW.division_slug);
  ELSE
    NEW.reference_code := upper(btrim(NEW.reference_code));
  END IF;

  RETURN NEW;
END;
$$;

-- 7.2 quote_requests (1:1 extension for formal internal quotation pricing)
CREATE TABLE IF NOT EXISTS public.quote_requests (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id           uuid NOT NULL UNIQUE REFERENCES public.enquiries(id) ON DELETE CASCADE,
  quote_reference      text,
  requested_scope      jsonb NOT NULL DEFAULT '{}'::jsonb,
  preferred_start_date date,
  budget_range         text,
  quote_status         public.quote_status NOT NULL DEFAULT 'requested',
  quoted_amount_minor  bigint CHECK (quoted_amount_minor IS NULL OR quoted_amount_minor >= 0),
  currency_code        char(3) CHECK (currency_code IS NULL OR currency_code ~ '^[A-Z]{3}$'),
  valid_until          timestamptz,
  quote_document_path  text,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_quote_scope_object CHECK (jsonb_typeof(requested_scope) = 'object')
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_quote_requests_quote_ref
  ON public.quote_requests (quote_reference)
  WHERE quote_reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_quote_requests_status
  ON public.quote_requests (quote_status, created_at DESC);

-- 7.3 enquiry_status_history (append-only audit trail of status transitions)
CREATE TABLE IF NOT EXISTS public.enquiry_status_history (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id   uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  actor_id     uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  from_status  public.enquiry_status,
  to_status    public.enquiry_status NOT NULL,
  note         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiry_status_history_enquiry
  ON public.enquiry_status_history (enquiry_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiry_status_history_actor
  ON public.enquiry_status_history (actor_id)
  WHERE actor_id IS NOT NULL;

-- Trigger function logging initial status on INSERT and transitions on UPDATE
CREATE OR REPLACE FUNCTION public.log_enquiry_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_actor uuid;
BEGIN
  -- Only attribute auth.uid() when a matching staff profile exists
  SELECT p.id INTO v_actor
  FROM public.profiles p
  WHERE p.id = auth.uid();

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.enquiry_status_history (enquiry_id, actor_id, from_status, to_status, note)
    VALUES (NEW.id, v_actor, NULL, NEW.status, 'Enquiry received');
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.enquiry_status_history (enquiry_id, actor_id, from_status, to_status, note)
    VALUES (NEW.id, v_actor, OLD.status, NEW.status, NULL);
  END IF;

  RETURN NEW;
END;
$$;

-- 7.4 enquiry_attachments (private uploaded docs: BOQs, drawings, packing lists)
CREATE TABLE IF NOT EXISTS public.enquiry_attachments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id         uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  bucket_name        text NOT NULL DEFAULT 'enquiry-attachments'
                     CHECK (bucket_name = 'enquiry-attachments'),
  storage_path       text NOT NULL UNIQUE CHECK (btrim(storage_path) <> ''),
  original_filename  text NOT NULL CHECK (btrim(original_filename) <> ''),
  mime_type          text NOT NULL CHECK (btrim(mime_type) <> ''),
  file_size_bytes    bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760),
  uploaded_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiry_attachments_enquiry_id
  ON public.enquiry_attachments (enquiry_id);

-- -----------------------------------------------------------------------------
-- 8. Future-Ready Payment Stubs (Provider-Independent, Dormant in MVP)
-- -----------------------------------------------------------------------------

-- 8.1 payment_transactions (integer minor units only — never floating-point)
CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  internal_reference     text NOT NULL UNIQUE CHECK (btrim(internal_reference) <> ''),
  division_id            uuid NOT NULL REFERENCES public.divisions(id) ON DELETE RESTRICT,
  enquiry_id             uuid REFERENCES public.enquiries(id) ON DELETE RESTRICT,
  quote_request_id       uuid REFERENCES public.quote_requests(id) ON DELETE RESTRICT,
  provider_code          text NOT NULL DEFAULT 'unconfigured' CHECK (btrim(provider_code) <> ''),
  provider_payment_id    text,
  provider_order_id      text,
  amount_minor           bigint NOT NULL CHECK (amount_minor > 0),
  refunded_amount_minor  bigint NOT NULL DEFAULT 0,
  currency_code          char(3) NOT NULL DEFAULT 'INR' CHECK (currency_code ~ '^[A-Z]{3}$'),
  payment_purpose        text,
  status                 public.payment_status NOT NULL DEFAULT 'initiated',
  payer_email            text NOT NULL CHECK (payer_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  payer_name             text,
  idempotency_key        text NOT NULL UNIQUE CHECK (btrim(idempotency_key) <> ''),
  failure_code           text,
  failure_reason         text,
  provider_metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  verified_at            timestamptz,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_pay_refund_bounds CHECK (
    refunded_amount_minor >= 0 AND refunded_amount_minor <= amount_minor
  ),
  CONSTRAINT chk_pay_metadata_object CHECK (jsonb_typeof(provider_metadata) = 'object')
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_pay_tx_provider_payment
  ON public.payment_transactions (provider_code, provider_payment_id)
  WHERE provider_payment_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pay_tx_status_created
  ON public.payment_transactions (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pay_tx_division ON public.payment_transactions (division_id);
CREATE INDEX IF NOT EXISTS idx_pay_tx_enquiry
  ON public.payment_transactions (enquiry_id)
  WHERE enquiry_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pay_tx_quote
  ON public.payment_transactions (quote_request_id)
  WHERE quote_request_id IS NOT NULL;

-- 8.2 payment_webhook_events (idempotent webhook ledger)
CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code           text NOT NULL CHECK (btrim(provider_code) <> ''),
  provider_event_id       text NOT NULL CHECK (btrim(provider_event_id) <> ''),
  event_type              text NOT NULL CHECK (btrim(event_type) <> ''),
  payment_transaction_id  uuid REFERENCES public.payment_transactions(id) ON DELETE SET NULL,
  signature_valid         boolean NOT NULL,
  processing_status       public.webhook_processing_status NOT NULL DEFAULT 'received',
  payload                 jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message           text,
  received_at             timestamptz NOT NULL DEFAULT now(),
  processed_at            timestamptz,
  CONSTRAINT uq_webhook_provider_event UNIQUE (provider_code, provider_event_id)
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_tx
  ON public.payment_webhook_events (payment_transaction_id)
  WHERE payment_transaction_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_webhook_events_status_received
  ON public.payment_webhook_events (processing_status, received_at DESC);

-- 8.3 payment_reconciliation_logs (audit comparing NLC DB vs provider reports)
CREATE TABLE IF NOT EXISTS public.payment_reconciliation_logs (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_transaction_id  uuid NOT NULL REFERENCES public.payment_transactions(id) ON DELETE RESTRICT,
  check_source            public.reconciliation_check_source NOT NULL,
  local_status            public.payment_status NOT NULL,
  provider_status         text NOT NULL CHECK (btrim(provider_status) <> ''),
  is_matched              boolean NOT NULL,
  notes                   text,
  checked_by              uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  checked_at              timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pay_recon_tx_checked
  ON public.payment_reconciliation_logs (payment_transaction_id, checked_at DESC);

-- -----------------------------------------------------------------------------
-- 9. Attach Triggers (idempotent DROP IF EXISTS + CREATE TRIGGER)
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'divisions',
    'profiles',
    'site_settings',
    'media_assets',
    'services',
    'assets_catalog',
    'projects',
    'coverage_regions',
    'logistics_routes',
    'faqs',
    'enquiries',
    'quote_requests',
    'payment_transactions'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I '
      'FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS trg_enquiries_before_insert ON public.enquiries;
CREATE TRIGGER trg_enquiries_before_insert
  BEFORE INSERT ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.enquiries_before_insert();

DROP TRIGGER IF EXISTS trg_enquiries_status_audit ON public.enquiries;
CREATE TRIGGER trg_enquiries_status_audit
  AFTER INSERT OR UPDATE OF status ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.log_enquiry_status_change();

-- Harden helper function execution privileges (triggers still execute as owner)
REVOKE EXECUTE ON FUNCTION public.generate_enquiry_reference(public.division_slug) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.generate_enquiry_reference(public.division_slug) TO service_role;

-- =============================================================================
-- PART 2: RLS POLICIES & STORAGE BUCKETS
-- =============================================================================
-- =============================================================================
-- NLC (Narayana Logistics & Construction) — RLS Policies & Storage Buckets
-- Migration: 202612290002_rls_and_storage.sql
-- Target:    Supabase PostgreSQL 15+ (requires 202612290001_initial_schema.sql)
--
-- Security Model:
--   - Default-deny Row Level Security enabled on EVERY public.* table.
--   - Public (anon) visitors can SELECT ONLY published catalog & public config.
--   - ZERO public read/update/delete access to customer PII, roles, audit logs,
--     reference counters, or payment tables.
--   - Direct anon INSERT into public.enquiries is intentionally BLOCKED to stop
--     unauthenticated PostgREST spam. Public quote submissions flow through
--     Next.js POST /api/quote (or a Supabase Edge Function) using the
--     server-only SUPABASE_SERVICE_ROLE_KEY after rate limiting, honeypot, and
--     anti-bot verification.
--   - All SECURITY DEFINER helpers pin SET search_path = public, auth, pg_temp.
--   - All policies are idempotent (DROP POLICY IF EXISTS + CREATE POLICY).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. SECURITY DEFINER RBAC Helper Functions (Non-Recursive, Pinned search_path)
-- -----------------------------------------------------------------------------

-- Returns TRUE iff auth.uid() maps to an active staff profile with >= 1 role.
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    WHERE p.id = auth.uid()
      AND p.is_active = true
  );
$$;

-- Returns TRUE iff auth.uid() is active staff holding ANY role in target_roles.
CREATE OR REPLACE FUNCTION public.has_role(target_roles public.staff_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    JOIN public.roles r ON r.id = ur.role_id
    WHERE p.id = auth.uid()
      AND p.is_active = true
      AND r.code = ANY(target_roles)
  );
$$;

-- Convenience helper for super_admin / admin checks.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT public.has_role(ARRAY['super_admin', 'admin']::public.staff_role[]);
$$;

-- Returns TRUE iff active staff can access rows belonging to target_division_id.
-- Rules:
--   - super_admin / admin (any division scope) can access all divisions.
--   - Any active staff with division_id IS NULL has access to both divisions.
--   - Division-scoped staff can only access their assigned division_id.
CREATE OR REPLACE FUNCTION public.can_access_division(target_division_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    JOIN public.roles r ON r.id = ur.role_id
    WHERE p.id = auth.uid()
      AND p.is_active = true
      AND (
        r.code IN ('super_admin', 'admin')
        OR ur.division_id IS NULL
        OR (target_division_id IS NOT NULL AND ur.division_id = target_division_id)
      )
  );
$$;

-- Division-scoped CMS write permission (admin, super_admin, content_manager).
CREATE OR REPLACE FUNCTION public.can_manage_division_content(target_division_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    JOIN public.roles r ON r.id = ur.role_id
    WHERE p.id = auth.uid()
      AND p.is_active = true
      AND (
        r.code IN ('super_admin', 'admin')
        OR (
          r.code = 'content_manager'
          AND (
            ur.division_id IS NULL
            OR (target_division_id IS NOT NULL AND ur.division_id = target_division_id)
          )
        )
      )
  );
$$;

-- Division-scoped lead/enquiry management permission (admin, super_admin, sales_rep).
CREATE OR REPLACE FUNCTION public.can_manage_division_enquiries(target_division_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.user_roles ur ON ur.user_id = p.id
    JOIN public.roles r ON r.id = ur.role_id
    WHERE p.id = auth.uid()
      AND p.is_active = true
      AND (
        r.code IN ('super_admin', 'admin')
        OR (
          r.code = 'sales_rep'
          AND (
            ur.division_id IS NULL
            OR (target_division_id IS NOT NULL AND ur.division_id = target_division_id)
          )
        )
      )
  );
$$;

-- Restrict helper execution to authenticated & service_role (all staff policies use TO authenticated).
REVOKE EXECUTE ON FUNCTION public.is_staff() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.has_role(public.staff_role[]) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_access_division(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_manage_division_content(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_manage_division_enquiries(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role(public.staff_role[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_access_division(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_manage_division_content(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.can_manage_division_enquiries(uuid) TO authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 2. Enable Row Level Security on EVERY public.* Table (Default-Deny)
-- -----------------------------------------------------------------------------
ALTER TABLE public.roles                        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.divisions                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles                   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets_catalog               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_media                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coverage_regions             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logistics_routes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs                         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_reference_counters   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_requests               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_status_history       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_attachments          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_reconciliation_logs  ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. RBAC & Staff Table Policies (Zero Public Access to Roles/Profiles)
-- -----------------------------------------------------------------------------

-- roles: staff read-only; mutations reserved for migrations / service_role
DROP POLICY IF EXISTS roles_staff_select ON public.roles;
CREATE POLICY roles_staff_select
  ON public.roles FOR SELECT
  TO authenticated
  USING (public.is_staff());

-- profiles: users read their own profile; admins read & manage all profiles
DROP POLICY IF EXISTS profiles_select_own_or_admin ON public.profiles;
CREATE POLICY profiles_select_own_or_admin
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS profiles_admin_insert ON public.profiles;
CREATE POLICY profiles_admin_insert
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS profiles_admin_update ON public.profiles;
CREATE POLICY profiles_admin_update
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS profiles_admin_delete ON public.profiles;
CREATE POLICY profiles_admin_delete
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.has_role(ARRAY['super_admin']::public.staff_role[]));

-- user_roles: users see own assignments; super_admin manages assignments
DROP POLICY IF EXISTS user_roles_select_own_or_admin ON public.user_roles;
CREATE POLICY user_roles_select_own_or_admin
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS user_roles_super_admin_insert ON public.user_roles;
CREATE POLICY user_roles_super_admin_insert
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(ARRAY['super_admin']::public.staff_role[]));

DROP POLICY IF EXISTS user_roles_super_admin_update ON public.user_roles;
CREATE POLICY user_roles_super_admin_update
  ON public.user_roles FOR UPDATE
  TO authenticated
  USING (public.has_role(ARRAY['super_admin']::public.staff_role[]))
  WITH CHECK (public.has_role(ARRAY['super_admin']::public.staff_role[]));

DROP POLICY IF EXISTS user_roles_super_admin_delete ON public.user_roles;
CREATE POLICY user_roles_super_admin_delete
  ON public.user_roles FOR DELETE
  TO authenticated
  USING (public.has_role(ARRAY['super_admin']::public.staff_role[]));

-- -----------------------------------------------------------------------------
-- 4. Public Config & Division Policies
-- -----------------------------------------------------------------------------

-- divisions
DROP POLICY IF EXISTS divisions_public_select ON public.divisions;
CREATE POLICY divisions_public_select
  ON public.divisions FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS divisions_staff_select_all ON public.divisions;
CREATE POLICY divisions_staff_select_all
  ON public.divisions FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS divisions_admin_manage ON public.divisions;
CREATE POLICY divisions_admin_manage
  ON public.divisions FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_settings (public read ONLY when is_public = true)
DROP POLICY IF EXISTS site_settings_public_select ON public.site_settings;
CREATE POLICY site_settings_public_select
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

DROP POLICY IF EXISTS site_settings_staff_select_all ON public.site_settings;
CREATE POLICY site_settings_staff_select_all
  ON public.site_settings FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS site_settings_admin_manage ON public.site_settings;
CREATE POLICY site_settings_admin_manage
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- media_assets (public read ONLY when is_public = true)
DROP POLICY IF EXISTS media_assets_public_select ON public.media_assets;
CREATE POLICY media_assets_public_select
  ON public.media_assets FOR SELECT
  TO anon, authenticated
  USING (is_public = true);

DROP POLICY IF EXISTS media_assets_staff_select ON public.media_assets;
CREATE POLICY media_assets_staff_select
  ON public.media_assets FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS media_assets_content_insert ON public.media_assets;
CREATE POLICY media_assets_content_insert
  ON public.media_assets FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS media_assets_content_update ON public.media_assets;
CREATE POLICY media_assets_content_update
  ON public.media_assets FOR UPDATE
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS media_assets_content_delete ON public.media_assets;
CREATE POLICY media_assets_content_delete
  ON public.media_assets FOR DELETE
  TO authenticated
  USING (public.can_manage_division_content(division_id));

-- -----------------------------------------------------------------------------
-- 5. Published Catalog & CMS Policies (services, assets, projects, coverage, routes, faqs)
-- -----------------------------------------------------------------------------

-- services
DROP POLICY IF EXISTS services_public_select ON public.services;
CREATE POLICY services_public_select
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS services_staff_select ON public.services;
CREATE POLICY services_staff_select
  ON public.services FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS services_content_insert ON public.services;
CREATE POLICY services_content_insert
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS services_content_update ON public.services;
CREATE POLICY services_content_update
  ON public.services FOR UPDATE
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS services_content_delete ON public.services;
CREATE POLICY services_content_delete
  ON public.services FOR DELETE
  TO authenticated
  USING (public.can_manage_division_content(division_id));

-- assets_catalog
DROP POLICY IF EXISTS assets_public_select ON public.assets_catalog;
CREATE POLICY assets_public_select
  ON public.assets_catalog FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS assets_staff_select ON public.assets_catalog;
CREATE POLICY assets_staff_select
  ON public.assets_catalog FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS assets_content_insert ON public.assets_catalog;
CREATE POLICY assets_content_insert
  ON public.assets_catalog FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS assets_content_update ON public.assets_catalog;
CREATE POLICY assets_content_update
  ON public.assets_catalog FOR UPDATE
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS assets_content_delete ON public.assets_catalog;
CREATE POLICY assets_content_delete
  ON public.assets_catalog FOR DELETE
  TO authenticated
  USING (public.can_manage_division_content(division_id));

-- projects
DROP POLICY IF EXISTS projects_public_select ON public.projects;
CREATE POLICY projects_public_select
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS projects_staff_select ON public.projects;
CREATE POLICY projects_staff_select
  ON public.projects FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS projects_content_insert ON public.projects;
CREATE POLICY projects_content_insert
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS projects_content_update ON public.projects;
CREATE POLICY projects_content_update
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

DROP POLICY IF EXISTS projects_content_delete ON public.projects;
CREATE POLICY projects_content_delete
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.can_manage_division_content(division_id));

-- project_media (inherits visibility from parent project)
DROP POLICY IF EXISTS project_media_public_select ON public.project_media;
CREATE POLICY project_media_public_select
  ON public.project_media FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_media.project_id
        AND p.is_published = true
    )
  );

DROP POLICY IF EXISTS project_media_staff_select ON public.project_media;
CREATE POLICY project_media_staff_select
  ON public.project_media FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS project_media_content_insert ON public.project_media;
CREATE POLICY project_media_content_insert
  ON public.project_media FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_media.project_id
        AND public.can_manage_division_content(p.division_id)
    )
  );

DROP POLICY IF EXISTS project_media_content_update ON public.project_media;
CREATE POLICY project_media_content_update
  ON public.project_media FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_media.project_id
        AND public.can_manage_division_content(p.division_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_media.project_id
        AND public.can_manage_division_content(p.division_id)
    )
  );

DROP POLICY IF EXISTS project_media_content_delete ON public.project_media;
CREATE POLICY project_media_content_delete
  ON public.project_media FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_media.project_id
        AND public.can_manage_division_content(p.division_id)
    )
  );

-- coverage_regions
DROP POLICY IF EXISTS coverage_public_select ON public.coverage_regions;
CREATE POLICY coverage_public_select
  ON public.coverage_regions FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS coverage_staff_select ON public.coverage_regions;
CREATE POLICY coverage_staff_select
  ON public.coverage_regions FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS coverage_content_manage ON public.coverage_regions;
CREATE POLICY coverage_content_manage
  ON public.coverage_regions FOR ALL
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

-- logistics_routes
DROP POLICY IF EXISTS routes_public_select ON public.logistics_routes;
CREATE POLICY routes_public_select
  ON public.logistics_routes FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS routes_staff_select ON public.logistics_routes;
CREATE POLICY routes_staff_select
  ON public.logistics_routes FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS routes_content_manage ON public.logistics_routes;
CREATE POLICY routes_content_manage
  ON public.logistics_routes FOR ALL
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

-- faqs
DROP POLICY IF EXISTS faqs_public_select ON public.faqs;
CREATE POLICY faqs_public_select
  ON public.faqs FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS faqs_staff_select ON public.faqs;
CREATE POLICY faqs_staff_select
  ON public.faqs FOR SELECT
  TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS faqs_content_manage ON public.faqs;
CREATE POLICY faqs_content_manage
  ON public.faqs FOR ALL
  TO authenticated
  USING (public.can_manage_division_content(division_id))
  WITH CHECK (public.can_manage_division_content(division_id));

-- -----------------------------------------------------------------------------
-- 6. Private PII, Enquiries, Quotes & Audit Policies (ZERO Public Access)
-- -----------------------------------------------------------------------------

-- enquiry_reference_counters: internal only (accessed via SECURITY DEFINER function
-- and service_role). No anon or authenticated policies = complete default-deny.

-- enquiries:
--   INTENTIONALLY NO anon INSERT/SELECT/UPDATE/DELETE policy.
--   Public quote submissions go through server-side Next.js POST /api/quote
--   (or a Supabase Edge Function) using SUPABASE_SERVICE_ROLE_KEY, which
--   bypasses RLS after enforcing IP rate limits, honeypot checks, anti-bot
--   verification, input sanitization, and WhatsApp/email alert handoff.
--   This prevents direct PostgREST spam & PII scraping.

DROP POLICY IF EXISTS enquiries_staff_select ON public.enquiries;
CREATE POLICY enquiries_staff_select
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (public.can_manage_division_enquiries(division_id));

DROP POLICY IF EXISTS enquiries_staff_insert ON public.enquiries;
CREATE POLICY enquiries_staff_insert
  ON public.enquiries FOR INSERT
  TO authenticated
  WITH CHECK (public.can_manage_division_enquiries(division_id));

DROP POLICY IF EXISTS enquiries_staff_update ON public.enquiries;
CREATE POLICY enquiries_staff_update
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (public.can_manage_division_enquiries(division_id))
  WITH CHECK (public.can_manage_division_enquiries(division_id));

DROP POLICY IF EXISTS enquiries_admin_delete ON public.enquiries;
CREATE POLICY enquiries_admin_delete
  ON public.enquiries FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- quote_requests (scoped via parent enquiry's division)
DROP POLICY IF EXISTS quote_requests_staff_select ON public.quote_requests;
CREATE POLICY quote_requests_staff_select
  ON public.quote_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = quote_requests.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  );

DROP POLICY IF EXISTS quote_requests_staff_insert ON public.quote_requests;
CREATE POLICY quote_requests_staff_insert
  ON public.quote_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = quote_requests.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  );

DROP POLICY IF EXISTS quote_requests_staff_update ON public.quote_requests;
CREATE POLICY quote_requests_staff_update
  ON public.quote_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = quote_requests.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = quote_requests.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  );

DROP POLICY IF EXISTS quote_requests_admin_delete ON public.quote_requests;
CREATE POLICY quote_requests_admin_delete
  ON public.quote_requests FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- enquiry_status_history (append-only; NO UPDATE/DELETE policies for staff)
DROP POLICY IF EXISTS enquiry_history_staff_select ON public.enquiry_status_history;
CREATE POLICY enquiry_history_staff_select
  ON public.enquiry_status_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = enquiry_status_history.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  );

DROP POLICY IF EXISTS enquiry_history_staff_insert ON public.enquiry_status_history;
CREATE POLICY enquiry_history_staff_insert
  ON public.enquiry_status_history FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = enquiry_status_history.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  );

-- enquiry_attachments (private customer uploads; scoped via parent enquiry)
DROP POLICY IF EXISTS enquiry_attachments_staff_select ON public.enquiry_attachments;
CREATE POLICY enquiry_attachments_staff_select
  ON public.enquiry_attachments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.enquiries e
      WHERE e.id = enquiry_attachments.enquiry_id
        AND public.can_manage_division_enquiries(e.division_id)
    )
  );

DROP POLICY IF EXISTS enquiry_attachments_admin_insert ON public.enquiry_attachments;
CREATE POLICY enquiry_attachments_admin_insert
  ON public.enquiry_attachments FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS enquiry_attachments_admin_delete ON public.enquiry_attachments;
CREATE POLICY enquiry_attachments_admin_delete
  ON public.enquiry_attachments FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. Payment Tables Policies (Future-Ready, Strict Admin / Finance Viewer Only)
-- -----------------------------------------------------------------------------

-- payment_transactions: mutations strictly via server/service_role Edge Functions
DROP POLICY IF EXISTS pay_tx_admin_finance_select ON public.payment_transactions;
CREATE POLICY pay_tx_admin_finance_select
  ON public.payment_transactions FOR SELECT
  TO authenticated
  USING (
    public.has_role(ARRAY['super_admin', 'admin', 'finance_viewer']::public.staff_role[])
    AND public.can_access_division(division_id)
  );

-- payment_webhook_events: read-only for super_admin / admin
DROP POLICY IF EXISTS pay_webhooks_admin_select ON public.payment_webhook_events;
CREATE POLICY pay_webhooks_admin_select
  ON public.payment_webhook_events FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- payment_reconciliation_logs: admin/finance read; admin insert
DROP POLICY IF EXISTS pay_recon_select ON public.payment_reconciliation_logs;
CREATE POLICY pay_recon_select
  ON public.payment_reconciliation_logs FOR SELECT
  TO authenticated
  USING (
    public.has_role(ARRAY['super_admin', 'admin', 'finance_viewer']::public.staff_role[])
  );

DROP POLICY IF EXISTS pay_recon_admin_insert ON public.payment_reconciliation_logs;
CREATE POLICY pay_recon_admin_insert
  ON public.payment_reconciliation_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 8. Supabase Storage Buckets & storage.objects RLS Policies
-- -----------------------------------------------------------------------------

-- Create buckets idempotently with strict size limits & MIME allowlists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'public-media',
    'public-media',
    true,
    15728640, -- 15 MB
    ARRAY[
      'image/webp',
      'image/avif',
      'image/png',
      'image/jpeg',
      'video/webm',
      'video/mp4',
      'application/pdf'
    ]
  ),
  (
    'project-media',
    'project-media',
    true,
    15728640, -- 15 MB
    ARRAY[
      'image/webp',
      'image/avif',
      'image/png',
      'image/jpeg',
      'video/webm',
      'video/mp4'
    ]
  ),
  (
    'enquiry-attachments',
    'enquiry-attachments',
    false,
    10485760, -- 10 MB
    ARRAY[
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
  ),
  (
    'invoices-receipts',
    'invoices-receipts',
    false,
    10485760, -- 10 MB
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO NOTHING;

-- Public read access for public-media & project-media only
DROP POLICY IF EXISTS storage_public_media_read ON storage.objects;
CREATE POLICY storage_public_media_read
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('public-media', 'project-media'));

-- Content managers & admins can upload/update/delete public media & project media
DROP POLICY IF EXISTS storage_public_media_write ON storage.objects;
CREATE POLICY storage_public_media_write
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('public-media', 'project-media')
    AND public.has_role(ARRAY['super_admin', 'admin', 'content_manager']::public.staff_role[])
  );

DROP POLICY IF EXISTS storage_public_media_update ON storage.objects;
CREATE POLICY storage_public_media_update
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('public-media', 'project-media')
    AND public.has_role(ARRAY['super_admin', 'admin', 'content_manager']::public.staff_role[])
  )
  WITH CHECK (
    bucket_id IN ('public-media', 'project-media')
    AND public.has_role(ARRAY['super_admin', 'admin', 'content_manager']::public.staff_role[])
  );

DROP POLICY IF EXISTS storage_public_media_delete ON storage.objects;
CREATE POLICY storage_public_media_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('public-media', 'project-media')
    AND public.has_role(ARRAY['super_admin', 'admin', 'content_manager']::public.staff_role[])
  );

-- Private enquiry-attachments: scoped read for sales_rep / admin via signed URLs;
-- public uploads strictly occur through server-side signed upload URL (service_role).
DROP POLICY IF EXISTS storage_enquiry_attachments_read ON storage.objects;
CREATE POLICY storage_enquiry_attachments_read
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'enquiry-attachments'
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1
        FROM public.enquiry_attachments ea
        JOIN public.enquiries e ON e.id = ea.enquiry_id
        WHERE ea.storage_path = storage.objects.name
          AND public.can_manage_division_enquiries(e.division_id)
      )
    )
  );

DROP POLICY IF EXISTS storage_enquiry_attachments_admin_delete ON storage.objects;
CREATE POLICY storage_enquiry_attachments_admin_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'enquiry-attachments'
    AND public.is_admin()
  );

-- Private invoices-receipts: admin & finance_viewer read; admin write
DROP POLICY IF EXISTS storage_invoices_read ON storage.objects;
CREATE POLICY storage_invoices_read
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'invoices-receipts'
    AND public.has_role(ARRAY['super_admin', 'admin', 'finance_viewer']::public.staff_role[])
  );

DROP POLICY IF EXISTS storage_invoices_admin_write ON storage.objects;
CREATE POLICY storage_invoices_admin_write
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'invoices-receipts'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS storage_invoices_admin_update ON storage.objects;
CREATE POLICY storage_invoices_admin_update
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'invoices-receipts'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'invoices-receipts'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS storage_invoices_admin_delete ON storage.objects;
CREATE POLICY storage_invoices_admin_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'invoices-receipts'
    AND public.is_admin()
  );

-- =============================================================================
-- PART 3: IDEMPOTENT SEED DATA
-- =============================================================================
-- =============================================================================
-- NLC (Narayana Logistics & Construction) — Idempotent Production Seed Data
-- File:   f:\NLC\supabase\seed.sql
-- Target: Supabase PostgreSQL 15+ (run after migrations 0001 & 0002)
--
-- Data Sources (100% verified live repository values):
--   - Resources/Detail.txt
--   - src/lib/logistics-config.ts
--   - src/lib/construction-config.ts
--   - public/images/* & public/videos/*
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. RBAC Roles
-- -----------------------------------------------------------------------------
INSERT INTO public.roles (code, display_name, description)
VALUES
  (
    'super_admin',
    'Super Administrator',
    'Full unrestricted access across both divisions, staff role assignments, settings, and finance views.'
  ),
  (
    'admin',
    'Administrator',
    'Manages both divisions, catalog content, enquiries, quotes, and staff profiles.'
  ),
  (
    'content_manager',
    'Content Manager',
    'Creates and updates published services, fleet/equipment assets, projects, routes, and FAQs within assigned division.'
  ),
  (
    'sales_rep',
    'Sales & Dispatch Representative',
    'Reviews and responds to customer enquiries, quotes, and attachments within assigned division.'
  ),
  (
    'finance_viewer',
    'Finance Viewer',
    'Read-only access to future payment transactions, reconciliation logs, and receipts.'
  )
ON CONFLICT (code) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description  = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 2. Divisions (Verified contact details from Resources/Detail.txt)
-- -----------------------------------------------------------------------------
INSERT INTO public.divisions (
  slug, name, brand_name, tagline,
  hero_media_url, hero_poster_url, accent_hex,
  contact_email, contact_phone, whatsapp_digits,
  business_hours, office_address, is_active
)
VALUES
  (
    'logistics',
    'Logistics',
    'NLC Logistics',
    'Freight transport, FTL, PTL, container haulage, bulk material movement, and warehousing across India.',
    '/videos/logistics-bg.mp4',
    '/images/logistics-truck.jpg',
    '#164875',
    'narayanalogistics555@gmail.com',
    '+91 87200 05255',
    '918720005255',
    'Monday – Saturday, Business Hours',
    'Lakholi Main Road, Reewa',
    true
  ),
  (
    'construction',
    'Construction',
    'NLC Construction',
    'Civil & structural works, commercial and industrial buildings, earthworks, and end-to-end project contracting.',
    '/videos/construction-bg.mp4',
    '/images/construction-infrastructure.jpg',
    '#B56B00',
    'narayanalogistics555@gmail.com',
    '+91 87200 05255',
    '918720005255',
    'Monday – Saturday, Business Hours',
    'Lakholi Main Road, Reewa',
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name            = EXCLUDED.name,
  brand_name      = EXCLUDED.brand_name,
  tagline         = EXCLUDED.tagline,
  hero_media_url  = EXCLUDED.hero_media_url,
  hero_poster_url = EXCLUDED.hero_poster_url,
  accent_hex      = EXCLUDED.accent_hex,
  contact_email   = EXCLUDED.contact_email,
  contact_phone   = EXCLUDED.contact_phone,
  whatsapp_digits = EXCLUDED.whatsapp_digits,
  business_hours  = EXCLUDED.business_hours,
  office_address  = EXCLUDED.office_address,
  is_active       = EXCLUDED.is_active;

-- -----------------------------------------------------------------------------
-- 3. Public-Safe Site Settings & Quote Form Options
-- -----------------------------------------------------------------------------
INSERT INTO public.site_settings (key, value, is_public, description)
VALUES
  (
    'company.contact',
    jsonb_build_object(
      'legalName', 'Narayana Logistics & Construction',
      'shortName', 'NLC',
      'phoneDisplay', '+91 87200 05255',
      'phoneHref', 'tel:+918720005255',
      'whatsappDigits', '918720005255',
      'email', 'narayanalogistics555@gmail.com',
      'headOffice', 'Lakholi Main Road, Reewa',
      'businessHours', 'Monday – Saturday, Business Hours',
      'gstNote', 'Available on request / tax invoice'
    ),
    true,
    'Verified corporate contact metadata shared across both divisions.'
  ),
  (
    'logistics.vehicle_type_options',
    jsonb_build_array(
      'Full Truckload (FTL)',
      'Part Load (PTL)',
      'Container Trailer (20 ft)',
      'Container Trailer (40 ft)',
      'Open-Body / Multi-Axle',
      'Tipper / Bulk Material',
      'Flatbed / Low-Bed (Equipment)',
      'Warehousing Inquiry',
      'Not Sure — Advise Best Vehicle'
    ),
    true,
    'Selectable vehicle options shown in the Logistics QuoteForm.'
  ),
  (
    'construction.project_type_options',
    jsonb_build_array(
      'Civil & Structural Works',
      'Commercial & Industrial Buildings',
      'Infrastructure & Earthworks',
      'Project Management & Contracting',
      'Consultation / BOQ Review'
    ),
    true,
    'Selectable project types shown in the Construction QuoteForm.'
  ),
  (
    'flags.payments_enabled',
    'false'::jsonb,
    true,
    'Master feature flag controlling whether online payment collection is enabled.'
  )
ON CONFLICT (key) DO UPDATE SET
  value       = EXCLUDED.value,
  is_public   = EXCLUDED.is_public,
  description = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 4. Media Assets Registry (Static /public paths matching live repo)
-- -----------------------------------------------------------------------------
INSERT INTO public.media_assets (
  division_id, bucket_name, storage_path, media_type, usage_key,
  alt_text, poster_path, mime_type, is_public, sort_order
)
VALUES
  (
    NULL, NULL, '/images/nlc-logo.png', 'image', 'brand.logo.primary',
    'Narayana Logistics & Construction official emblem logo', NULL, 'image/png', true, 1
  ),
  (
    NULL, NULL, '/images/nlc-logo-dark.png', 'image', 'brand.logo.dark',
    'Narayana Logistics & Construction logo on dark background', NULL, 'image/png', true, 2
  ),
  (
    NULL, NULL, '/images/nlc-logo-cutout.png', 'image', 'brand.logo.cutout',
    'Narayana Logistics & Construction transparent cutout emblem', NULL, 'image/png', true, 3
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'logistics'),
    NULL, '/videos/logistics-bg.mp4', 'video', 'hero.logistics.video',
    'Background highway freight movement video for NLC Logistics',
    '/images/logistics-truck.jpg', 'video/mp4', true, 10
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'logistics'),
    NULL, '/images/logistics-frame.jpg', 'image', 'hero.logistics.frame',
    'Highway freight carrier still frame for NLC Logistics',
    NULL, 'image/jpeg', true, 11
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'construction'),
    NULL, '/videos/construction-bg.mp4', 'video', 'hero.construction.video',
    'Background civil engineering and heavy construction video for NLC Construction',
    '/images/construction-infrastructure.jpg', 'video/mp4', true, 20
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'construction'),
    NULL, '/images/construction-frame.jpg', 'image', 'hero.construction.frame',
    'Civil infrastructure construction site still frame for NLC Construction',
    NULL, 'image/jpeg', true, 21
  )
ON CONFLICT (storage_path) DO UPDATE SET
  division_id = EXCLUDED.division_id,
  media_type  = EXCLUDED.media_type,
  usage_key   = EXCLUDED.usage_key,
  alt_text    = EXCLUDED.alt_text,
  poster_path = EXCLUDED.poster_path,
  mime_type   = EXCLUDED.mime_type,
  is_public   = EXCLUDED.is_public,
  sort_order  = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 5. Services — All 6 Logistics + 4 Construction Services
-- -----------------------------------------------------------------------------
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.services (
  division_id, slug, title, short_title, category,
  short_summary, typical_use, highlights,
  is_featured, is_published, sort_order
)
SELECT
  log_div.id, s.slug, s.title, s.short_title, s.category,
  s.short_summary, s.typical_use, s.highlights,
  s.is_featured, true, s.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'full-truckload',
      'Full Truckload (FTL)',
      'Full Truckload',
      'Road Freight',
      'Dedicated vehicle movement from pickup to drop point with direct routing for single-consignor commercial cargo.',
      'Factory-to-warehouse runs, bulk dispatches, industrial supply chains.',
      '["Direct point-to-point dispatch","Sealed dedicated load capacity","Scheduled pickup and delivery coordination"]'::jsonb,
      true,
      1
    ),
    (
      'part-load',
      'Part Load (PTL)',
      'Part Load',
      'Road Freight',
      'Consolidated freight movement for smaller shipments that do not require an entire dedicated vehicle.',
      'Regional distributor shipments, spare parts, recurring smaller lots.',
      '["Pay for allocated cargo space","Regular route consolidation slots","Consignment / LR documentation per booking"]'::jsonb,
      true,
      2
    ),
    (
      'container-transport',
      'Container Transport',
      'Container',
      'Intermodal',
      'Containerized road haulage connecting manufacturing units, inland depots, warehouses, and port corridors.',
      'Export/import consignments, weather-protected sealed cargo.',
      '["20 ft & 40 ft container trailer support","Port corridor and ICD coordination","Door-to-port and port-to-door movement"]'::jsonb,
      true,
      3
    ),
    (
      'bulk-material',
      'Bulk Material Transport',
      'Bulk Material',
      'Bulk Haulage',
      'High-volume hauling for raw materials, aggregates, industrial commodities, and construction-linked inputs.',
      'Aggregates, sand, cement, steel coils, raw industrial supplies.',
      '["High-tonnage tipper and open-body movement","Site-to-site and plant-to-site scheduling","Weighbridge slip & delivery acknowledgement support"]'::jsonb,
      false,
      4
    ),
    (
      'equipment-movement',
      'Equipment Movement',
      'Equipment Movement',
      'Heavy Haulage',
      'Specialized low-bed and flatbed transportation for heavy machinery, plant units, and oversized industrial gear.',
      'Excavators, loaders, generators, fabricated steel assemblies.',
      '["Route feasibility planning before dispatch","Heavy-duty securing & lashing coordination","Direct synergy with construction site logistics"]'::jsonb,
      false,
      5
    ),
    (
      'warehousing',
      'Warehousing & Storage',
      'Warehousing',
      'Storage',
      'Short- and long-term commercial staging, loading/unloading handling, and dispatch consolidation space.',
      'Buffer stock holding, cross-docking, regional dispatch staging.',
      '["Inbound staging & outbound dispatch bay","Organized inventory and dispatch logging","Combined transport + storage workflows"]'::jsonb,
      false,
      6
    )
) AS s(slug, title, short_title, category, short_summary, typical_use, highlights, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  title         = EXCLUDED.title,
  short_title   = EXCLUDED.short_title,
  category      = EXCLUDED.category,
  short_summary = EXCLUDED.short_summary,
  typical_use   = EXCLUDED.typical_use,
  highlights    = EXCLUDED.highlights,
  is_featured   = EXCLUDED.is_featured,
  is_published  = EXCLUDED.is_published,
  sort_order    = EXCLUDED.sort_order;

WITH con_div AS (
  SELECT id FROM public.divisions WHERE slug = 'construction'
)
INSERT INTO public.services (
  division_id, slug, title, short_title, category,
  short_summary, highlights,
  is_featured, is_published, sort_order
)
SELECT
  con_div.id, s.slug, s.title, s.short_title, s.category,
  s.short_summary, s.highlights,
  s.is_featured, true, s.sort_order
FROM con_div
CROSS JOIN (
  VALUES
    (
      'civil-structural-works',
      'Civil & Structural Works',
      'Civil & Structural',
      'Civil Works',
      'Reinforced concrete frameworks, foundations, retaining walls, slabs, and structural execution.',
      '["RCC structural framing","Foundation & piling coordination","Quality inspection stages"]'::jsonb,
      true,
      1
    ),
    (
      'commercial-industrial-building',
      'Commercial & Industrial Buildings',
      'Industrial Buildings',
      'Buildings',
      'Turnkey and contract construction for warehouses, industrial sheds, offices, and commercial blocks.',
      '["Industrial facility construction","Steel & concrete hybrid structures","Finishing & utilities"]'::jsonb,
      true,
      2
    ),
    (
      'infrastructure-earthworks',
      'Infrastructure & Earthworks',
      'Earthworks',
      'Infrastructure',
      'Site grading, excavation, roadbeds, drainage networks, and bulk earth-moving project execution.',
      '["Mass excavation & backfilling","Internal roads & paving","Stormwater & drainage"]'::jsonb,
      true,
      3
    ),
    (
      'project-management-contracting',
      'Project Management & Contracting',
      'Project Management',
      'Contracting',
      'End-to-end site supervision, scheduling, subcontractor coordination, and HSE compliance oversight.',
      '["BOQ & milestone tracking","Safety supervision","Handover documentation"]'::jsonb,
      false,
      4
    )
) AS s(slug, title, short_title, category, short_summary, highlights, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  title         = EXCLUDED.title,
  short_title   = EXCLUDED.short_title,
  category      = EXCLUDED.category,
  short_summary = EXCLUDED.short_summary,
  highlights    = EXCLUDED.highlights,
  is_featured   = EXCLUDED.is_featured,
  is_published  = EXCLUDED.is_published,
  sort_order    = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 6. Unified Assets Catalog — 4 Logistics Fleet + 4 Construction Equipment
-- -----------------------------------------------------------------------------
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.assets_catalog (
  division_id, slug, name, asset_kind, category_label,
  load_capacity, body_dimensions, usage_notes,
  specifications, image_path, image_alt,
  is_featured, is_published, sort_order
)
SELECT
  log_div.id, a.slug, a.name, a.asset_kind::public.asset_kind, a.category_label,
  a.load_capacity, a.body_dimensions, a.usage_notes,
  a.specifications, a.image_path, a.image_alt,
  a.is_featured, true, a.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'open-body-truck',
      'Open-Body / Multi-Axle Truck',
      'truck',
      'Full Truckload',
      'Multiple tonnage options available',
      'Standard highway lengths — confirm per quote',
      'All-India permit tarpaulin-covered highway carrier for industrial steel, pallets, and bulk commercial cargo.',
      '{"permit":"All-India Permit","covering":"Tarpaulin-covered open deck"}'::jsonb,
      '/images/logistics-truck.jpg',
      'Multi-axle Tata goods carrier truck with All India Permit loaded under blue tarpaulin on an open highway',
      true,
      1
    ),
    (
      'light-commercial-pickup',
      'Light Commercial Pickup (LCV)',
      'lcv',
      'Regional Dispatch',
      'Agile city & regional payload',
      'Compact cargo deck for rapid access',
      'Agile utility pickup suited for warehouse staging, short-haul runs, and last-mile commercial deliveries.',
      '{"useCase":"Short-haul & last-mile commercial delivery"}'::jsonb,
      '/images/logistics-pickup.jpg',
      'White Mahindra Bolero Pickup light commercial utility truck parked outside a logistics warehouse bay',
      true,
      2
    ),
    (
      'container-trailer',
      'Container Trailer (20 ft / 40 ft)',
      'container',
      'Container',
      'Heavy intermodal container payload',
      '20 ft & 40 ft standard ISO containers',
      'Sealed intermodal container haulage connecting factories, inland depots, warehouses, and port corridors.',
      '{"containerSizes":["20 ft ISO","40 ft ISO"]}'::jsonb,
      '/images/logistics-container.jpg',
      'White Indian cab-over-engine semi-truck hauling a steel-blue 40-foot shipping container along a multi-lane expressway',
      true,
      3
    ),
    (
      'closed-body-container',
      'Closed-Body Cargo Truck',
      'closed_body',
      'Part Load / FTL',
      'Multiple payload configurations available',
      'Enclosed box deck — confirm per cargo',
      'Weather-shielded insulated box carrier for boxed, FMCG, and consolidated multi-stop warehouse deliveries.',
      '{"bodyType":"Weather-shielded enclosed box"}'::jsonb,
      '/images/logistics-closed-body.jpg',
      'White closed-body box cargo truck staged at a modern industrial warehouse loading bay with wooden pallets',
      true,
      4
    )
) AS a(slug, name, asset_kind, category_label, load_capacity, body_dimensions, usage_notes, specifications, image_path, image_alt, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  name            = EXCLUDED.name,
  asset_kind      = EXCLUDED.asset_kind,
  category_label  = EXCLUDED.category_label,
  load_capacity   = EXCLUDED.load_capacity,
  body_dimensions = EXCLUDED.body_dimensions,
  usage_notes     = EXCLUDED.usage_notes,
  specifications  = EXCLUDED.specifications,
  image_path      = EXCLUDED.image_path,
  image_alt       = EXCLUDED.image_alt,
  is_featured     = EXCLUDED.is_featured,
  is_published    = EXCLUDED.is_published,
  sort_order      = EXCLUDED.sort_order;

WITH con_div AS (
  SELECT id FROM public.divisions WHERE slug = 'construction'
)
INSERT INTO public.assets_catalog (
  division_id, slug, name, asset_kind, category_label,
  short_summary, usage_notes,
  specifications, image_path, image_alt,
  is_featured, is_published, sort_order
)
SELECT
  con_div.id, a.slug, a.name, a.asset_kind::public.asset_kind, a.category_label,
  a.short_summary, a.usage_notes,
  a.specifications, a.image_path, a.image_alt,
  a.is_featured, true, a.sort_order
FROM con_div
CROSS JOIN (
  VALUES
    (
      'hydraulic-excavator',
      'Hydraulic Excavator',
      'excavator',
      'Earthmoving',
      'Heavy-duty trenching & excavation capacity',
      'Trenching, foundation digging, bulk earth excavation.',
      '{"capability":"Heavy-duty trenching & excavation capacity"}'::jsonb,
      '/images/construction-jcb.jpg',
      'Yellow JCB 3DX backhoe excavator digging red earth along a road construction corridor',
      true,
      1
    ),
    (
      'wheel-loader',
      'Wheel Loader',
      'loader',
      'Material Handling',
      'High-volume aggregate loading & grading',
      'Loading aggregates, debris clearance, site grading.',
      '{"capability":"High-volume aggregate loading & grading"}'::jsonb,
      '/images/equipment-wheel-loader.jpg',
      'Heavy yellow front-end wheel loader scooping crushed stone aggregate at a sun-lit construction material yard',
      true,
      2
    ),
    (
      'tower-crane',
      'Tower / Mobile Crane',
      'crane',
      'Lifting',
      'Multi-story structural & rebar lifting',
      'High-rise rebar, formwork, and structural steel lifting.',
      '{"capability":"Multi-story structural & rebar lifting"}'::jsonb,
      '/images/equipment-tower-crane.jpg',
      'Tall yellow lattice tower crane hoisting steel reinforcement rebar over a multi-story concrete structure',
      true,
      3
    ),
    (
      'concrete-boom-pump',
      'Concrete Placing Boom / Pump',
      'concrete_pump',
      'Concreting',
      'Extended reach for elevated RCC pours',
      'Elevated slab pours and continuous RCC placement.',
      '{"capability":"Extended reach for elevated RCC pours"}'::jsonb,
      '/images/equipment-boom-pump.jpg',
      'Truck-mounted concrete boom pump extending its articulated steel arm to pour concrete onto an elevated viaduct slab deck',
      true,
      4
    )
) AS a(slug, name, asset_kind, category_label, short_summary, usage_notes, specifications, image_path, image_alt, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  name           = EXCLUDED.name,
  asset_kind     = EXCLUDED.asset_kind,
  category_label = EXCLUDED.category_label,
  short_summary  = EXCLUDED.short_summary,
  usage_notes    = EXCLUDED.usage_notes,
  specifications = EXCLUDED.specifications,
  image_path     = EXCLUDED.image_path,
  image_alt      = EXCLUDED.image_alt,
  is_featured    = EXCLUDED.is_featured,
  is_published   = EXCLUDED.is_published,
  sort_order     = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 7. Construction Projects (All 3 Live Projects) & Primary Media
-- -----------------------------------------------------------------------------
WITH con_div AS (
  SELECT id FROM public.divisions WHERE slug = 'construction'
)
INSERT INTO public.projects (
  division_id, slug, title, project_status, sector, location_label,
  short_summary, cover_image_path, cover_image_alt,
  is_featured, is_published, sort_order
)
SELECT
  con_div.id, p.slug, p.title, p.project_status::public.project_status,
  p.sector, p.location_label, p.short_summary,
  p.cover_image_path, p.cover_image_alt,
  true, true, p.sort_order
FROM con_div
CROSS JOIN (
  VALUES
    (
      'project-structural-building',
      'Structural Building Works',
      'ongoing',
      'Structural / RCC',
      'Commercial & Institutional Sector',
      'Multi-story reinforced concrete framework, column reinforcement, slab shuttering, and tower crane execution.',
      '/images/construction-building.jpg',
      'Multi-story reinforced concrete structural building framework under construction with tower crane and formwork',
      1
    ),
    (
      'project-flyover-highway',
      'Elevated Flyover & Highway Civil Works',
      'ongoing',
      'Infrastructure / Civil',
      'Transport Infrastructure Corridor',
      'Elevated concrete viaduct piers, deck slab pouring, approach roadworks, and coordinated heavy equipment execution.',
      '/images/construction-infrastructure.jpg',
      'Elevated concrete flyover and highway viaduct construction with piers and deck slab works',
      2
    ),
    (
      'project-earthworks-grading',
      'Earthworks & Roadbed Excavation',
      'completed',
      'Earthmoving / Grading',
      'Regional Road Corridor',
      'Site clearing, bulk excavation, trenching, and compacted roadbed preparation using hydraulic backhoe machinery.',
      '/images/construction-jcb.jpg',
      'Yellow JCB 3DX backhoe excavator performing bulk earthworks and roadbed excavation',
      3
    )
) AS p(slug, title, project_status, sector, location_label, short_summary, cover_image_path, cover_image_alt, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  title            = EXCLUDED.title,
  project_status   = EXCLUDED.project_status,
  sector           = EXCLUDED.sector,
  location_label   = EXCLUDED.location_label,
  short_summary    = EXCLUDED.short_summary,
  cover_image_path = EXCLUDED.cover_image_path,
  cover_image_alt  = EXCLUDED.cover_image_alt,
  is_featured      = EXCLUDED.is_featured,
  is_published     = EXCLUDED.is_published,
  sort_order       = EXCLUDED.sort_order;

-- Seed 1 primary gallery item per project (idempotent check)
INSERT INTO public.project_media (project_id, media_type, storage_path, alt_text, caption, sort_order)
SELECT p.id, 'image'::public.media_type, p.cover_image_path, p.cover_image_alt, p.title, 1
FROM public.projects p
WHERE p.cover_image_path IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.project_media pm
    WHERE pm.project_id = p.id
      AND pm.storage_path = p.cover_image_path
  );

-- -----------------------------------------------------------------------------
-- 8. Coverage Regions, Logistics Routes & FAQs
-- -----------------------------------------------------------------------------
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.coverage_regions (division_id, slug, zone_name, description, frequency, is_published, sort_order)
SELECT log_div.id, c.slug, c.zone_name, c.description, c.frequency, true, c.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'primary-operating-hubs',
      'Primary Operating Hubs',
      'Regional industrial estates, manufacturing hubs, and commercial distribution centers.',
      'Regular Schedule',
      1
    ),
    (
      'inter-state-corridors',
      'Inter-State Corridors',
      'Point-to-point highway connectivity linking major industrial and commercial cities across India.',
      'Daily & Scheduled',
      2
    ),
    (
      'port-icd-links',
      'Port & ICD Links',
      'Dedicated container haulage serving seaports, inland container depots, and warehouse clusters.',
      'On-Demand & Contract',
      3
    )
) AS c(slug, zone_name, description, frequency, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  zone_name    = EXCLUDED.zone_name,
  description  = EXCLUDED.description,
  frequency    = EXCLUDED.frequency,
  is_published = EXCLUDED.is_published,
  sort_order   = EXCLUDED.sort_order;

WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.logistics_routes (division_id, slug, route_label, is_published, sort_order)
SELECT log_div.id, r.slug, r.route_label, true, r.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    ('ftl-inter-state-routes', 'Dedicated Full Truckload (FTL) Inter-State Routes', 1),
    ('ptl-regional-circuits', 'Consolidated Part Load (PTL) Regional Circuits', 2),
    ('port-icd-warehouse-transfers', 'Port, ICD & Warehouse Corridor Transfers', 3),
    ('custom-industrial-contracts', 'Custom Origin-to-Destination Industrial Contracts', 4)
) AS r(slug, route_label, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  route_label  = EXCLUDED.route_label,
  is_published = EXCLUDED.is_published,
  sort_order   = EXCLUDED.sort_order;

-- 4 Live Logistics FAQs (shipment status directed to dispatch desk by phone/WhatsApp)
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.faqs (division_id, slug, question, answer, category, is_published, sort_order)
SELECT log_div.id, f.slug, f.question, f.answer, f.category, true, f.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'request-freight-quote',
      'How do I request a freight or transport quote?',
      'Use the Get a Quote page to share pickup city, drop city, material type, approximate weight, preferred vehicle type, and target date. Our team responds via email, phone, or WhatsApp.',
      'Quotation',
      1
    ),
    (
      'check-consignment-status',
      'How can I check the status of my consignment?',
      'Contact our dispatch desk directly by phone or WhatsApp with your Consignment or LR Number for real-time updates on active shipments.',
      'Dispatch',
      2
    ),
    (
      'ftl-and-ptl-support',
      'Do you handle both Full Truckload (FTL) and Part Load (PTL)?',
      'Yes. We support dedicated Full Truckload dispatches as well as consolidated Part Load shipments, container transport, bulk material hauling, heavy equipment movement, and warehousing.',
      'Services',
      3
    ),
    (
      'urgent-dispatch-whatsapp-phone',
      'Can I share urgent dispatch requests on WhatsApp or phone?',
      'Yes — click-to-call and WhatsApp buttons are available across every Logistics page so you can reach our dispatch desk directly for time-sensitive bookings.',
      'Dispatch',
      4
    )
) AS f(slug, question, answer, category, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  question     = EXCLUDED.question,
  answer       = EXCLUDED.answer,
  category     = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  sort_order   = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- Least-Privilege Table, Sequence & Schema Grants
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;

GRANT SELECT ON TABLE
  public.divisions,
  public.site_settings,
  public.media_assets,
  public.services,
  public.assets_catalog,
  public.projects,
  public.project_media,
  public.coverage_regions,
  public.logistics_routes,
  public.faqs
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
REVOKE ALL ON TABLE public.enquiry_reference_counters FROM authenticated;
REVOKE UPDATE, DELETE ON TABLE public.enquiry_status_history FROM authenticated;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;