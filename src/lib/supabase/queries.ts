import {
  CONSTRUCTION_CONTACT,
  CONSTRUCTION_EQUIPMENT,
  CONSTRUCTION_PROJECTS,
  CONSTRUCTION_SERVICES,
} from "@/lib/construction-config";
import {
  COVERAGE_REGIONS,
  LOGISTICS_CONTACT,
  LOGISTICS_FAQS,
  LOGISTICS_FLEET,
  LOGISTICS_ROUTES_LIST,
  LOGISTICS_SERVICES,
} from "@/lib/logistics-config";
import type { DivisionSlug } from "./database.types";
import { createSupabaseServerClient } from "./server";

export interface PublicDivisionContact {
  division: DivisionSlug;
  brandName: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappDigits: string;
  email: string;
  address: string;
  hours: string;
  heroMediaUrl: string;
  heroPosterUrl: string;
}

export interface PublicServiceItem {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  typicalUse: string | null;
  highlights: string[];
}

export interface PublicAssetItem {
  slug: string;
  name: string;
  category: string;
  loadCapacity: string | null;
  bodyDimensions: string | null;
  notes: string;
  image: string;
  alt: string;
}

export interface PublicProjectItem {
  slug: string;
  title: string;
  status: "ongoing" | "completed" | "upcoming";
  sector: string;
  location: string;
  summary: string;
  image: string;
  alt: string;
}

export interface PublicCoverageItem {
  zone: string;
  cities: string;
  frequency: string;
}

export interface PublicFaqItem {
  q: string;
  a: string;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function formatPhoneDisplay(raw: string | null | undefined, fallback: string): string {
  return raw && raw.trim().length > 0 ? raw.trim() : fallback;
}

function toTelHref(phoneDisplay: string): string {
  const digits = phoneDisplay.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : `tel:+${LOGISTICS_CONTACT.whatsappDigits}`;
}

export async function getDivisionContact(
  division: DivisionSlug
): Promise<PublicDivisionContact> {
  const fallback: PublicDivisionContact =
    division === "construction"
      ? {
          division: "construction",
          brandName: CONSTRUCTION_CONTACT.brandName,
          phoneDisplay: CONSTRUCTION_CONTACT.phoneDisplay,
          phoneHref: CONSTRUCTION_CONTACT.phoneHref,
          whatsappDigits: CONSTRUCTION_CONTACT.whatsappDigits,
          email: CONSTRUCTION_CONTACT.email,
          address: CONSTRUCTION_CONTACT.address,
          hours: CONSTRUCTION_CONTACT.hours,
          heroMediaUrl: CONSTRUCTION_CONTACT.videoSrc,
          heroPosterUrl: CONSTRUCTION_CONTACT.posterSrc,
        }
      : {
          division: "logistics",
          brandName: LOGISTICS_CONTACT.brandName,
          phoneDisplay: LOGISTICS_CONTACT.phoneDisplay,
          phoneHref: LOGISTICS_CONTACT.phoneHref,
          whatsappDigits: LOGISTICS_CONTACT.whatsappDigits,
          email: LOGISTICS_CONTACT.email,
          address: LOGISTICS_CONTACT.headOffice,
          hours: LOGISTICS_CONTACT.hours,
          heroMediaUrl: LOGISTICS_CONTACT.videoSrc,
          heroPosterUrl: LOGISTICS_CONTACT.posterSrc,
        };

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from("divisions")
    .select(
      "brand_name, contact_phone, whatsapp_digits, contact_email, office_address, business_hours, hero_media_url, hero_poster_url"
    )
    .eq("slug", division)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return fallback;

  const phoneDisplay = formatPhoneDisplay(data.contact_phone, fallback.phoneDisplay);
  return {
    division,
    brandName: data.brand_name || fallback.brandName,
    phoneDisplay,
    phoneHref: toTelHref(phoneDisplay),
    whatsappDigits: data.whatsapp_digits || fallback.whatsappDigits,
    email: data.contact_email || fallback.email,
    address: data.office_address || fallback.address,
    hours: data.business_hours || fallback.hours,
    heroMediaUrl: data.hero_media_url || fallback.heroMediaUrl,
    heroPosterUrl: data.hero_poster_url || fallback.heroPosterUrl,
  };
}

export async function getDivisionServices(
  division: DivisionSlug
): Promise<PublicServiceItem[]> {
  const fallback: PublicServiceItem[] =
    division === "construction"
      ? CONSTRUCTION_SERVICES.map((s) => ({
          slug: s.slug,
          title: s.title,
          shortTitle: s.title,
          summary: s.summary,
          typicalUse: null,
          highlights: s.scope,
        }))
      : LOGISTICS_SERVICES.map((s) => ({
          slug: s.slug,
          title: s.title,
          shortTitle: s.shortTitle,
          summary: s.summary,
          typicalUse: s.typicalUse,
          highlights: s.highlights,
        }));

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data: div } = await supabase
    .from("divisions")
    .select("id")
    .eq("slug", division)
    .eq("is_active", true)
    .maybeSingle();

  if (!div) return fallback;

  const { data, error } = await supabase
    .from("services")
    .select("slug, title, short_title, short_summary, typical_use, highlights")
    .eq("division_id", div.id)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return fallback;

  return data.map((row) => ({
    slug: row.slug,
    title: row.title,
    shortTitle: row.short_title || row.title,
    summary: row.short_summary,
    typicalUse: row.typical_use,
    highlights: asStringArray(row.highlights),
  }));
}

export async function getDivisionAssets(
  division: DivisionSlug
): Promise<PublicAssetItem[]> {
  const fallback: PublicAssetItem[] =
    division === "construction"
      ? CONSTRUCTION_EQUIPMENT.map((e) => ({
          slug: e.id,
          name: e.name,
          category: e.category,
          loadCapacity: e.spec,
          bodyDimensions: null,
          notes: e.usage,
          image: e.image,
          alt: e.alt,
        }))
      : LOGISTICS_FLEET.map((v) => ({
          slug: v.id,
          name: v.type,
          category: v.category,
          loadCapacity: v.loadCapacity,
          bodyDimensions: v.bodyDimensions,
          notes: v.notes,
          image: v.image,
          alt: v.alt,
        }));

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data: div } = await supabase
    .from("divisions")
    .select("id")
    .eq("slug", division)
    .eq("is_active", true)
    .maybeSingle();

  if (!div) return fallback;

  const { data, error } = await supabase
    .from("assets_catalog")
    .select(
      "slug, name, category_label, load_capacity, body_dimensions, short_summary, usage_notes, image_path, image_alt"
    )
    .eq("division_id", div.id)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return fallback;

  return data.map((row) => ({
    slug: row.slug,
    name: row.name,
    category: row.category_label,
    loadCapacity: row.load_capacity,
    bodyDimensions: row.body_dimensions,
    notes: row.short_summary || row.usage_notes || "",
    image: row.image_path || "",
    alt: row.image_alt || row.name,
  }));
}

export async function getConstructionProjects(): Promise<PublicProjectItem[]> {
  const fallback: PublicProjectItem[] = CONSTRUCTION_PROJECTS.map((p) => ({
    slug: p.id,
    title: p.title,
    status: p.status,
    sector: p.sector,
    location: p.location,
    summary: p.summary,
    image: p.image,
    alt: p.title,
  }));

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data: div } = await supabase
    .from("divisions")
    .select("id")
    .eq("slug", "construction")
    .eq("is_active", true)
    .maybeSingle();

  if (!div) return fallback;

  const { data, error } = await supabase
    .from("projects")
    .select(
      "slug, title, project_status, sector, location_label, short_summary, cover_image_path, cover_image_alt"
    )
    .eq("division_id", div.id)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return fallback;

  return data.map((row) => ({
    slug: row.slug,
    title: row.title,
    status: row.project_status,
    sector: row.sector || "",
    location: row.location_label || "",
    summary: row.short_summary,
    image: row.cover_image_path || "",
    alt: row.cover_image_alt || row.title,
  }));
}

export async function getLogisticsCoverage(): Promise<{
  regions: PublicCoverageItem[];
  routes: string[];
}> {
  const fallback = {
    regions: COVERAGE_REGIONS,
    routes: LOGISTICS_ROUTES_LIST,
  };

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data: div } = await supabase
    .from("divisions")
    .select("id")
    .eq("slug", "logistics")
    .eq("is_active", true)
    .maybeSingle();

  if (!div) return fallback;

  const [regionsRes, routesRes] = await Promise.all([
    supabase
      .from("coverage_regions")
      .select("zone_name, description, frequency")
      .eq("division_id", div.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("logistics_routes")
      .select("route_label")
      .eq("division_id", div.id)
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
  ]);

  return {
    regions:
      !regionsRes.error && regionsRes.data && regionsRes.data.length > 0
        ? regionsRes.data.map((r) => ({
            zone: r.zone_name,
            cities: r.description,
            frequency: r.frequency,
          }))
        : fallback.regions,
    routes:
      !routesRes.error && routesRes.data && routesRes.data.length > 0
        ? routesRes.data.map((r) => r.route_label)
        : fallback.routes,
  };
}

export async function getDivisionFaqs(
  division: DivisionSlug
): Promise<PublicFaqItem[]> {
  const fallback: PublicFaqItem[] = division === "logistics" ? LOGISTICS_FAQS : [];

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data: div } = await supabase
    .from("divisions")
    .select("id")
    .eq("slug", division)
    .eq("is_active", true)
    .maybeSingle();

  if (!div) return fallback;

  const { data, error } = await supabase
    .from("faqs")
    .select("question, answer")
    .eq("division_id", div.id)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return fallback;

  return data.map((row) => ({ q: row.question, a: row.answer }));
}
