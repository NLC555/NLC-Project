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
