-- =============================================================================
-- NLC (Narayana Logistics & Construction)
-- Migration 0003: Least-Privilege Table, Sequence & Schema Grants
-- =============================================================================
-- Newer Supabase projects do not automatically grant table privileges to
-- `anon`, `authenticated`, or `service_role` on manually created schemas/tables.
-- Run this migration once in the Supabase SQL Editor (or via `supabase db push`).
-- Safe & idempotent — re-running will not drop data or weaken RLS.
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 1. Public (`anon`) — READ-ONLY on published catalog tables only.
--    RLS policies continue to restrict rows to active/published/public records.
--    ZERO access granted to enquiries, RBAC, profiles, or payment tables.
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 2. Authenticated Staff (`authenticated`) — Scoped strictly by RLS policies.
-- -----------------------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Keep internal daily reference counter & immutable audit log protected from direct edits
REVOKE ALL ON TABLE public.enquiry_reference_counters FROM authenticated;
REVOKE UPDATE, DELETE ON TABLE public.enquiry_status_history FROM authenticated;

-- -----------------------------------------------------------------------------
-- 3. Backend Server (`service_role`) — Full access for server-side API routes
--    (e.g., POST /api/quote inserting into `public.enquiries`).
-- -----------------------------------------------------------------------------
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Refresh PostgREST schema cache so API requests see grants immediately
NOTIFY pgrst, 'reload schema';
