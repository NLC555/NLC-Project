import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

let cachedClient: SupabaseClient<Database> | null = null;

/**
 * Browser-safe Supabase client using the public anon key (strictly subject to RLS).
 * Returns `null` when Supabase env vars are not yet configured.
 */
export function createSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (cachedClient) return cachedClient;

  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return null;

  cachedClient = createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return cachedClient;
}
