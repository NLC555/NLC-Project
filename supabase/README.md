# NLC Supabase Database Setup

PostgreSQL 15+ schema, Row Level Security (RLS) policies, Storage buckets, and idempotent seed data for **Narayana Logistics & Construction (NLC)**.

> **Scope note:** Shipment-tracking / LR status tables are intentionally excluded because `/logistics/track` and `/api/track` were removed by the business owner. Consignment status enquiries go directly to the dispatch desk (`+91 87200 05255`).

## Directory Contents

| File | Purpose |
| :--- | :--- |
| [migrations/202612290001_initial_schema.sql](migrations/202612290001_initial_schema.sql) | Extensions, custom enums, 21 normalized tables, constraints, indexes, `updated_at` & audit triggers, and `generate_enquiry_reference()` |
| [migrations/202612290002_rls_and_storage.sql](migrations/202612290002_rls_and_storage.sql) | Pinned `SECURITY DEFINER` RBAC helpers, default-deny RLS on every table, Storage buckets, and `storage.objects` policies |
| [seed.sql](seed.sql) | Idempotent seed data matching the live website (verified contact info from `Resources/Detail.txt`, 6 Logistics + 4 Construction services, 4 fleet + 4 equipment items, 3 projects, coverage regions, routes, 4 FAQs) |
| [schema_all_in_one.sql](schema_all_in_one.sql) | Combined transactional script (`BEGIN; ... COMMIT;`) running schema → RLS/storage → seed in one paste |

---

## Option A — Supabase Dashboard SQL Editor (No CLI Required)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the entire contents of [schema_all_in_one.sql](schema_all_in_one.sql).
3. Click **Run**.
4. Confirm in **Table Editor** that all `public.*` tables appear with the **RLS enabled** badge, and in **Storage** that the 4 buckets (`public-media`, `project-media`, `enquiry-attachments`, `invoices-receipts`) exist.

The script is wrapped in a single transaction and uses idempotent guards (`IF NOT EXISTS`, `DROP ... IF EXISTS`, `ON CONFLICT ... DO UPDATE` / `DO NOTHING`), so it is safe to re-run.

---

## Option B — Supabase CLI (Versioned Migrations)

From `f:\NLC`:

```bash
# Link to your remote Supabase project (one-time)
supabase login
supabase link --project-ref <YOUR_PROJECT_REF>

# Push versioned migrations
supabase db push

# Load idempotent seed data into the linked database
supabase db execute --file supabase/seed.sql
```

For local Docker development:

```bash
supabase start
supabase db reset   # runs all migrations + seed.sql automatically if configured
```

---

## Environment Variables

Configure these in **Vercel / Hosting Env** and **`.env.local`** (never commit secrets):

```env
# Public (safe for client + server; strictly constrained by RLS)
NEXT_PUBLIC_SUPABASE_URL=https://<YOUR_PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<YOUR_ANON_KEY>

# SERVER ONLY — NEVER prefix with NEXT_PUBLIC_ or expose to the browser
SUPABASE_SERVICE_ROLE_KEY=<YOUR_SERVICE_ROLE_KEY>
```

> **Security model for `POST /api/quote`:** Direct `anon` `INSERT` on `public.enquiries` is intentionally **blocked** by RLS to prevent unauthenticated PostgREST spam. Route server-side quote inserts through `/api/quote` (or a Supabase Edge Function) using `SUPABASE_SERVICE_ROLE_KEY` after rate limiting, honeypot, and anti-bot checks.

---

## Promoting Your First `super_admin` User

1. In **Supabase Dashboard → Authentication → Users**, invite or create your admin account (keep public sign-up disabled under **Auth → Providers → Email**).
2. Copy the user's UUID and run the following in **SQL Editor**:

```sql
-- 1. Create or update the staff profile row
INSERT INTO public.profiles (id, full_name, email, phone, is_active)
VALUES (
  '<AUTH_USER_UUID>'::uuid,
  '<ADMIN_FULL_NAME>',
  'narayanalogistics555@gmail.com',
  '+91 87200 05255',
  true
)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  email     = EXCLUDED.email,
  is_active = true;

-- 2. Grant global super_admin role (division_id = NULL covers both divisions)
INSERT INTO public.user_roles (user_id, role_id, division_id)
SELECT
  '<AUTH_USER_UUID>'::uuid,
  r.id,
  NULL
FROM public.roles r
WHERE r.code = 'super_admin'
ON CONFLICT DO NOTHING;
```

Strongly enable **TOTP MFA** in Supabase Auth for `super_admin` and `admin` accounts.

---

## Verification Checklist

Run these quick checks in the Supabase **SQL Editor** after setup:

```sql
-- 1. Verify RLS is enabled on every public table (should return 0 rows)
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = false;

-- 2. Verify seed row counts
SELECT 'roles' AS tbl, count(*) FROM public.roles
UNION ALL SELECT 'divisions', count(*) FROM public.divisions
UNION ALL SELECT 'services', count(*) FROM public.services
UNION ALL SELECT 'assets_catalog', count(*) FROM public.assets_catalog
UNION ALL SELECT 'projects', count(*) FROM public.projects
UNION ALL SELECT 'coverage_regions', count(*) FROM public.coverage_regions
UNION ALL SELECT 'logistics_routes', count(*) FROM public.logistics_routes
UNION ALL SELECT 'faqs', count(*) FROM public.faqs;

-- 3. Verify reference code generator format (run as postgres / service_role)
SELECT
  public.generate_enquiry_reference('logistics') AS log_ref,
  public.generate_enquiry_reference('construction') AS con_ref;

-- 4. Verify storage buckets
SELECT id, public, file_size_limit
FROM storage.buckets
ORDER BY id;
```

Expected seed counts: `roles = 5`, `divisions = 2`, `services = 10` (6 Logistics + 4 Construction), `assets_catalog = 8` (4 fleet + 4 equipment), `projects = 3`, `coverage_regions = 3`, `logistics_routes = 4`, `faqs = 4`.

> **Note:** `psql` was not installed in the authoring Windows environment; all SQL files were verified via automated static checks (balanced parentheses & `$$` blocks, zero trailing commas before `)`, valid FK creation order, 21/21 RLS table coverage, 9/9 pinned `SECURITY DEFINER` `search_path` checks, 17/17 existing `/public` media paths, and zero placeholder values). Run the verification queries above in your Supabase SQL Editor on first execution.
