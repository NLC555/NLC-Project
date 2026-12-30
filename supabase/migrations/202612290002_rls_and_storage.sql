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
