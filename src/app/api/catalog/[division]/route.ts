import { unstable_cache } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import type { DivisionSlug } from "@/lib/supabase/database.types";
import {
  getConstructionProjects,
  getDivisionAssets,
  getDivisionContact,
  getDivisionFaqs,
  getDivisionServices,
  getLogisticsCoverage,
} from "@/lib/supabase/queries";

const getCachedCatalog = unstable_cache(
  async (slug: DivisionSlug) => {
    const [contact, services, assets, faqs] = await Promise.all([
      getDivisionContact(slug),
      getDivisionServices(slug),
      getDivisionAssets(slug),
      getDivisionFaqs(slug),
    ]);

    const extras =
      slug === "logistics"
        ? { coverage: await getLogisticsCoverage() }
        : { projects: await getConstructionProjects() };

    return {
      ok: true,
      division: slug,
      contact,
      services,
      assets,
      faqs,
      ...extras,
    };
  },
  ["nlc-public-catalog"],
  { revalidate: 60 }
);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;

  if (division !== "logistics" && division !== "construction") {
    return NextResponse.json(
      { ok: false, error: "Invalid division." },
      { status: 404 }
    );
  }

  const data = await getCachedCatalog(division);

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
