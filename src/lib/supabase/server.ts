import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import {
  getSupabaseAnonKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "./env";

/**
 * Server-side Supabase client using the public anon key (respects RLS).
 * Use this for reading published catalog data inside Server Components and Route Handlers.
 * Returns `null` when Supabase env vars are not yet configured.
 */
export function createSupabaseServerClient(): SupabaseClient<Database> | null {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return null;

  return createClient<Database>(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Privileged server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Bypasses RLS — use strictly in Route Handlers / Server Actions after validating inputs.
 * Never import or call this from Client Components.
 */
export function createSupabaseAdminClient(): SupabaseClient<Database> | null {
  if (typeof window !== "undefined") {
    throw new Error("createSupabaseAdminClient must only be called on the server.");
  }

  const url = getSupabaseUrl();
  const serviceKey = getSupabaseServiceRoleKey();
  if (!url || !serviceKey) return null;

  return createClient<Database>(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
