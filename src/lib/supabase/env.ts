// Safe environment detection helpers for Supabase.
// Ignores placeholder template values from `.env.example` so the site runs gracefully
// even before real project credentials are supplied in `.env.local`.

function isConfiguredValue(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.includes("your-project-ref")) return false;
  if (trimmed.includes("your-supabase-")) return false;
  return true;
}

export function getSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return isConfiguredValue(url) ? url.trim() : null;
}

export function getSupabaseAnonKey(): string | null {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return isConfiguredValue(key) ? key.trim() : null;
}

export function getSupabaseServiceRoleKey(): string | null {
  if (typeof window !== "undefined") return null;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return isConfiguredValue(key) ? key.trim() : null;
}

export function isSupabasePublicConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}
