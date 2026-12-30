import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const publicConfigured = isSupabasePublicConfigured();
  const adminConfigured = isSupabaseAdminConfigured();
  let databaseReachable = false;

  if (publicConfigured) {
    try {
      const supabase = createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase
          .from("divisions")
          .select("slug")
          .limit(1);
        databaseReachable = !error;
      }
    } catch {
      databaseReachable = false;
    }
  }

  return NextResponse.json({
    ok: true,
    databaseConfigured: publicConfigured,
    enquiryPersistenceConfigured: adminConfigured,
    databaseReachable,
    timestamp: new Date().toISOString(),
  });
}
