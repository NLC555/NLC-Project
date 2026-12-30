-- =============================================================================
-- NLC (Narayana Logistics & Construction) — Idempotent Production Seed Data
-- File:   f:\NLC\supabase\seed.sql
-- Target: Supabase PostgreSQL 15+ (run after migrations 0001 & 0002)
--
-- Data Sources (100% verified live repository values):
--   - Resources/Detail.txt
--   - src/lib/logistics-config.ts
--   - src/lib/construction-config.ts
--   - public/images/* & public/videos/*
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. RBAC Roles
-- -----------------------------------------------------------------------------
INSERT INTO public.roles (code, display_name, description)
VALUES
  (
    'super_admin',
    'Super Administrator',
    'Full unrestricted access across both divisions, staff role assignments, settings, and finance views.'
  ),
  (
    'admin',
    'Administrator',
    'Manages both divisions, catalog content, enquiries, quotes, and staff profiles.'
  ),
  (
    'content_manager',
    'Content Manager',
    'Creates and updates published services, fleet/equipment assets, projects, routes, and FAQs within assigned division.'
  ),
  (
    'sales_rep',
    'Sales & Dispatch Representative',
    'Reviews and responds to customer enquiries, quotes, and attachments within assigned division.'
  ),
  (
    'finance_viewer',
    'Finance Viewer',
    'Read-only access to future payment transactions, reconciliation logs, and receipts.'
  )
ON CONFLICT (code) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description  = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 2. Divisions (Verified contact details from Resources/Detail.txt)
-- -----------------------------------------------------------------------------
INSERT INTO public.divisions (
  slug, name, brand_name, tagline,
  hero_media_url, hero_poster_url, accent_hex,
  contact_email, contact_phone, whatsapp_digits,
  business_hours, office_address, is_active
)
VALUES
  (
    'logistics',
    'Logistics',
    'NLC Logistics',
    'Freight transport, FTL, PTL, container haulage, bulk material movement, and warehousing across India.',
    '/videos/logistics-bg.mp4',
    '/images/logistics-truck.jpg',
    '#164875',
    'narayanalogistics555@gmail.com',
    '+91 87200 05255',
    '918720005255',
    'Monday – Saturday, Business Hours',
    'Lakholi Main Road, Reewa',
    true
  ),
  (
    'construction',
    'Construction',
    'NLC Construction',
    'Civil & structural works, commercial and industrial buildings, earthworks, and end-to-end project contracting.',
    '/videos/construction-bg.mp4',
    '/images/construction-infrastructure.jpg',
    '#B56B00',
    'narayanalogistics555@gmail.com',
    '+91 87200 05255',
    '918720005255',
    'Monday – Saturday, Business Hours',
    'Lakholi Main Road, Reewa',
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name            = EXCLUDED.name,
  brand_name      = EXCLUDED.brand_name,
  tagline         = EXCLUDED.tagline,
  hero_media_url  = EXCLUDED.hero_media_url,
  hero_poster_url = EXCLUDED.hero_poster_url,
  accent_hex      = EXCLUDED.accent_hex,
  contact_email   = EXCLUDED.contact_email,
  contact_phone   = EXCLUDED.contact_phone,
  whatsapp_digits = EXCLUDED.whatsapp_digits,
  business_hours  = EXCLUDED.business_hours,
  office_address  = EXCLUDED.office_address,
  is_active       = EXCLUDED.is_active;

-- -----------------------------------------------------------------------------
-- 3. Public-Safe Site Settings & Quote Form Options
-- -----------------------------------------------------------------------------
INSERT INTO public.site_settings (key, value, is_public, description)
VALUES
  (
    'company.contact',
    jsonb_build_object(
      'legalName', 'Narayana Logistics & Construction',
      'shortName', 'NLC',
      'phoneDisplay', '+91 87200 05255',
      'phoneHref', 'tel:+918720005255',
      'whatsappDigits', '918720005255',
      'email', 'narayanalogistics555@gmail.com',
      'headOffice', 'Lakholi Main Road, Reewa',
      'businessHours', 'Monday – Saturday, Business Hours',
      'gstNote', 'Available on request / tax invoice'
    ),
    true,
    'Verified corporate contact metadata shared across both divisions.'
  ),
  (
    'logistics.vehicle_type_options',
    jsonb_build_array(
      'Full Truckload (FTL)',
      'Part Load (PTL)',
      'Container Trailer (20 ft)',
      'Container Trailer (40 ft)',
      'Open-Body / Multi-Axle',
      'Tipper / Bulk Material',
      'Flatbed / Low-Bed (Equipment)',
      'Warehousing Inquiry',
      'Not Sure — Advise Best Vehicle'
    ),
    true,
    'Selectable vehicle options shown in the Logistics QuoteForm.'
  ),
  (
    'construction.project_type_options',
    jsonb_build_array(
      'Civil & Structural Works',
      'Commercial & Industrial Buildings',
      'Infrastructure & Earthworks',
      'Project Management & Contracting',
      'Consultation / BOQ Review'
    ),
    true,
    'Selectable project types shown in the Construction QuoteForm.'
  ),
  (
    'flags.payments_enabled',
    'false'::jsonb,
    true,
    'Master feature flag controlling whether online payment collection is enabled.'
  )
ON CONFLICT (key) DO UPDATE SET
  value       = EXCLUDED.value,
  is_public   = EXCLUDED.is_public,
  description = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 4. Media Assets Registry (Static /public paths matching live repo)
-- -----------------------------------------------------------------------------
INSERT INTO public.media_assets (
  division_id, bucket_name, storage_path, media_type, usage_key,
  alt_text, poster_path, mime_type, is_public, sort_order
)
VALUES
  (
    NULL, NULL, '/images/nlc-logo.png', 'image', 'brand.logo.primary',
    'Narayana Logistics & Construction official emblem logo', NULL, 'image/png', true, 1
  ),
  (
    NULL, NULL, '/images/nlc-logo-dark.png', 'image', 'brand.logo.dark',
    'Narayana Logistics & Construction logo on dark background', NULL, 'image/png', true, 2
  ),
  (
    NULL, NULL, '/images/nlc-logo-cutout.png', 'image', 'brand.logo.cutout',
    'Narayana Logistics & Construction transparent cutout emblem', NULL, 'image/png', true, 3
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'logistics'),
    NULL, '/videos/logistics-bg.mp4', 'video', 'hero.logistics.video',
    'Background highway freight movement video for NLC Logistics',
    '/images/logistics-truck.jpg', 'video/mp4', true, 10
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'logistics'),
    NULL, '/images/logistics-frame.jpg', 'image', 'hero.logistics.frame',
    'Highway freight carrier still frame for NLC Logistics',
    NULL, 'image/jpeg', true, 11
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'construction'),
    NULL, '/videos/construction-bg.mp4', 'video', 'hero.construction.video',
    'Background civil engineering and heavy construction video for NLC Construction',
    '/images/construction-infrastructure.jpg', 'video/mp4', true, 20
  ),
  (
    (SELECT id FROM public.divisions WHERE slug = 'construction'),
    NULL, '/images/construction-frame.jpg', 'image', 'hero.construction.frame',
    'Civil infrastructure construction site still frame for NLC Construction',
    NULL, 'image/jpeg', true, 21
  )
ON CONFLICT (storage_path) DO UPDATE SET
  division_id = EXCLUDED.division_id,
  media_type  = EXCLUDED.media_type,
  usage_key   = EXCLUDED.usage_key,
  alt_text    = EXCLUDED.alt_text,
  poster_path = EXCLUDED.poster_path,
  mime_type   = EXCLUDED.mime_type,
  is_public   = EXCLUDED.is_public,
  sort_order  = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 5. Services — All 6 Logistics + 4 Construction Services
-- -----------------------------------------------------------------------------
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.services (
  division_id, slug, title, short_title, category,
  short_summary, typical_use, highlights,
  is_featured, is_published, sort_order
)
SELECT
  log_div.id, s.slug, s.title, s.short_title, s.category,
  s.short_summary, s.typical_use, s.highlights,
  s.is_featured, true, s.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'full-truckload',
      'Full Truckload (FTL)',
      'Full Truckload',
      'Road Freight',
      'Dedicated vehicle movement from pickup to drop point with direct routing for single-consignor commercial cargo.',
      'Factory-to-warehouse runs, bulk dispatches, industrial supply chains.',
      '["Direct point-to-point dispatch","Sealed dedicated load capacity","Scheduled pickup and delivery coordination"]'::jsonb,
      true,
      1
    ),
    (
      'part-load',
      'Part Load (PTL)',
      'Part Load',
      'Road Freight',
      'Consolidated freight movement for smaller shipments that do not require an entire dedicated vehicle.',
      'Regional distributor shipments, spare parts, recurring smaller lots.',
      '["Pay for allocated cargo space","Regular route consolidation slots","Consignment / LR documentation per booking"]'::jsonb,
      true,
      2
    ),
    (
      'container-transport',
      'Container Transport',
      'Container',
      'Intermodal',
      'Containerized road haulage connecting manufacturing units, inland depots, warehouses, and port corridors.',
      'Export/import consignments, weather-protected sealed cargo.',
      '["20 ft & 40 ft container trailer support","Port corridor and ICD coordination","Door-to-port and port-to-door movement"]'::jsonb,
      true,
      3
    ),
    (
      'bulk-material',
      'Bulk Material Transport',
      'Bulk Material',
      'Bulk Haulage',
      'High-volume hauling for raw materials, aggregates, industrial commodities, and construction-linked inputs.',
      'Aggregates, sand, cement, steel coils, raw industrial supplies.',
      '["High-tonnage tipper and open-body movement","Site-to-site and plant-to-site scheduling","Weighbridge slip & delivery acknowledgement support"]'::jsonb,
      false,
      4
    ),
    (
      'equipment-movement',
      'Equipment Movement',
      'Equipment Movement',
      'Heavy Haulage',
      'Specialized low-bed and flatbed transportation for heavy machinery, plant units, and oversized industrial gear.',
      'Excavators, loaders, generators, fabricated steel assemblies.',
      '["Route feasibility planning before dispatch","Heavy-duty securing & lashing coordination","Direct synergy with construction site logistics"]'::jsonb,
      false,
      5
    ),
    (
      'warehousing',
      'Warehousing & Storage',
      'Warehousing',
      'Storage',
      'Short- and long-term commercial staging, loading/unloading handling, and dispatch consolidation space.',
      'Buffer stock holding, cross-docking, regional dispatch staging.',
      '["Inbound staging & outbound dispatch bay","Organized inventory and dispatch logging","Combined transport + storage workflows"]'::jsonb,
      false,
      6
    )
) AS s(slug, title, short_title, category, short_summary, typical_use, highlights, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  title         = EXCLUDED.title,
  short_title   = EXCLUDED.short_title,
  category      = EXCLUDED.category,
  short_summary = EXCLUDED.short_summary,
  typical_use   = EXCLUDED.typical_use,
  highlights    = EXCLUDED.highlights,
  is_featured   = EXCLUDED.is_featured,
  is_published  = EXCLUDED.is_published,
  sort_order    = EXCLUDED.sort_order;

WITH con_div AS (
  SELECT id FROM public.divisions WHERE slug = 'construction'
)
INSERT INTO public.services (
  division_id, slug, title, short_title, category,
  short_summary, highlights,
  is_featured, is_published, sort_order
)
SELECT
  con_div.id, s.slug, s.title, s.short_title, s.category,
  s.short_summary, s.highlights,
  s.is_featured, true, s.sort_order
FROM con_div
CROSS JOIN (
  VALUES
    (
      'civil-structural-works',
      'Civil & Structural Works',
      'Civil & Structural',
      'Civil Works',
      'Reinforced concrete frameworks, foundations, retaining walls, slabs, and structural execution.',
      '["RCC structural framing","Foundation & piling coordination","Quality inspection stages"]'::jsonb,
      true,
      1
    ),
    (
      'commercial-industrial-building',
      'Commercial & Industrial Buildings',
      'Industrial Buildings',
      'Buildings',
      'Turnkey and contract construction for warehouses, industrial sheds, offices, and commercial blocks.',
      '["Industrial facility construction","Steel & concrete hybrid structures","Finishing & utilities"]'::jsonb,
      true,
      2
    ),
    (
      'infrastructure-earthworks',
      'Infrastructure & Earthworks',
      'Earthworks',
      'Infrastructure',
      'Site grading, excavation, roadbeds, drainage networks, and bulk earth-moving project execution.',
      '["Mass excavation & backfilling","Internal roads & paving","Stormwater & drainage"]'::jsonb,
      true,
      3
    ),
    (
      'project-management-contracting',
      'Project Management & Contracting',
      'Project Management',
      'Contracting',
      'End-to-end site supervision, scheduling, subcontractor coordination, and HSE compliance oversight.',
      '["BOQ & milestone tracking","Safety supervision","Handover documentation"]'::jsonb,
      false,
      4
    )
) AS s(slug, title, short_title, category, short_summary, highlights, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  title         = EXCLUDED.title,
  short_title   = EXCLUDED.short_title,
  category      = EXCLUDED.category,
  short_summary = EXCLUDED.short_summary,
  highlights    = EXCLUDED.highlights,
  is_featured   = EXCLUDED.is_featured,
  is_published  = EXCLUDED.is_published,
  sort_order    = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 6. Unified Assets Catalog — 4 Logistics Fleet + 4 Construction Equipment
-- -----------------------------------------------------------------------------
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.assets_catalog (
  division_id, slug, name, asset_kind, category_label,
  load_capacity, body_dimensions, usage_notes,
  specifications, image_path, image_alt,
  is_featured, is_published, sort_order
)
SELECT
  log_div.id, a.slug, a.name, a.asset_kind::public.asset_kind, a.category_label,
  a.load_capacity, a.body_dimensions, a.usage_notes,
  a.specifications, a.image_path, a.image_alt,
  a.is_featured, true, a.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'open-body-truck',
      'Open-Body / Multi-Axle Truck',
      'truck',
      'Full Truckload',
      'Multiple tonnage options available',
      'Standard highway lengths — confirm per quote',
      'All-India permit tarpaulin-covered highway carrier for industrial steel, pallets, and bulk commercial cargo.',
      '{"permit":"All-India Permit","covering":"Tarpaulin-covered open deck"}'::jsonb,
      '/images/logistics-truck.jpg',
      'Multi-axle Tata goods carrier truck with All India Permit loaded under blue tarpaulin on an open highway',
      true,
      1
    ),
    (
      'light-commercial-pickup',
      'Light Commercial Pickup (LCV)',
      'lcv',
      'Regional Dispatch',
      'Agile city & regional payload',
      'Compact cargo deck for rapid access',
      'Agile utility pickup suited for warehouse staging, short-haul runs, and last-mile commercial deliveries.',
      '{"useCase":"Short-haul & last-mile commercial delivery"}'::jsonb,
      '/images/logistics-pickup.jpg',
      'White Mahindra Bolero Pickup light commercial utility truck parked outside a logistics warehouse bay',
      true,
      2
    ),
    (
      'container-trailer',
      'Container Trailer (20 ft / 40 ft)',
      'container',
      'Container',
      'Heavy intermodal container payload',
      '20 ft & 40 ft standard ISO containers',
      'Sealed intermodal container haulage connecting factories, inland depots, warehouses, and port corridors.',
      '{"containerSizes":["20 ft ISO","40 ft ISO"]}'::jsonb,
      '/images/logistics-container.jpg',
      'White Indian cab-over-engine semi-truck hauling a steel-blue 40-foot shipping container along a multi-lane expressway',
      true,
      3
    ),
    (
      'closed-body-container',
      'Closed-Body Cargo Truck',
      'closed_body',
      'Part Load / FTL',
      'Multiple payload configurations available',
      'Enclosed box deck — confirm per cargo',
      'Weather-shielded insulated box carrier for boxed, FMCG, and consolidated multi-stop warehouse deliveries.',
      '{"bodyType":"Weather-shielded enclosed box"}'::jsonb,
      '/images/logistics-closed-body.jpg',
      'White closed-body box cargo truck staged at a modern industrial warehouse loading bay with wooden pallets',
      true,
      4
    )
) AS a(slug, name, asset_kind, category_label, load_capacity, body_dimensions, usage_notes, specifications, image_path, image_alt, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  name            = EXCLUDED.name,
  asset_kind      = EXCLUDED.asset_kind,
  category_label  = EXCLUDED.category_label,
  load_capacity   = EXCLUDED.load_capacity,
  body_dimensions = EXCLUDED.body_dimensions,
  usage_notes     = EXCLUDED.usage_notes,
  specifications  = EXCLUDED.specifications,
  image_path      = EXCLUDED.image_path,
  image_alt       = EXCLUDED.image_alt,
  is_featured     = EXCLUDED.is_featured,
  is_published    = EXCLUDED.is_published,
  sort_order      = EXCLUDED.sort_order;

WITH con_div AS (
  SELECT id FROM public.divisions WHERE slug = 'construction'
)
INSERT INTO public.assets_catalog (
  division_id, slug, name, asset_kind, category_label,
  short_summary, usage_notes,
  specifications, image_path, image_alt,
  is_featured, is_published, sort_order
)
SELECT
  con_div.id, a.slug, a.name, a.asset_kind::public.asset_kind, a.category_label,
  a.short_summary, a.usage_notes,
  a.specifications, a.image_path, a.image_alt,
  a.is_featured, true, a.sort_order
FROM con_div
CROSS JOIN (
  VALUES
    (
      'hydraulic-excavator',
      'Hydraulic Excavator',
      'excavator',
      'Earthmoving',
      'Heavy-duty trenching & excavation capacity',
      'Trenching, foundation digging, bulk earth excavation.',
      '{"capability":"Heavy-duty trenching & excavation capacity"}'::jsonb,
      '/images/construction-jcb.jpg',
      'Yellow JCB 3DX backhoe excavator digging red earth along a road construction corridor',
      true,
      1
    ),
    (
      'wheel-loader',
      'Wheel Loader',
      'loader',
      'Material Handling',
      'High-volume aggregate loading & grading',
      'Loading aggregates, debris clearance, site grading.',
      '{"capability":"High-volume aggregate loading & grading"}'::jsonb,
      '/images/equipment-wheel-loader.jpg',
      'Heavy yellow front-end wheel loader scooping crushed stone aggregate at a sun-lit construction material yard',
      true,
      2
    ),
    (
      'tower-crane',
      'Tower / Mobile Crane',
      'crane',
      'Lifting',
      'Multi-story structural & rebar lifting',
      'High-rise rebar, formwork, and structural steel lifting.',
      '{"capability":"Multi-story structural & rebar lifting"}'::jsonb,
      '/images/equipment-tower-crane.jpg',
      'Tall yellow lattice tower crane hoisting steel reinforcement rebar over a multi-story concrete structure',
      true,
      3
    ),
    (
      'concrete-boom-pump',
      'Concrete Placing Boom / Pump',
      'concrete_pump',
      'Concreting',
      'Extended reach for elevated RCC pours',
      'Elevated slab pours and continuous RCC placement.',
      '{"capability":"Extended reach for elevated RCC pours"}'::jsonb,
      '/images/equipment-boom-pump.jpg',
      'Truck-mounted concrete boom pump extending its articulated steel arm to pour concrete onto an elevated viaduct slab deck',
      true,
      4
    )
) AS a(slug, name, asset_kind, category_label, short_summary, usage_notes, specifications, image_path, image_alt, is_featured, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  name           = EXCLUDED.name,
  asset_kind     = EXCLUDED.asset_kind,
  category_label = EXCLUDED.category_label,
  short_summary  = EXCLUDED.short_summary,
  usage_notes    = EXCLUDED.usage_notes,
  specifications = EXCLUDED.specifications,
  image_path     = EXCLUDED.image_path,
  image_alt      = EXCLUDED.image_alt,
  is_featured    = EXCLUDED.is_featured,
  is_published   = EXCLUDED.is_published,
  sort_order     = EXCLUDED.sort_order;

-- -----------------------------------------------------------------------------
-- 7. Construction Projects (All 3 Live Projects) & Primary Media
-- -----------------------------------------------------------------------------
WITH con_div AS (
  SELECT id FROM public.divisions WHERE slug = 'construction'
)
INSERT INTO public.projects (
  division_id, slug, title, project_status, sector, location_label,
  short_summary, cover_image_path, cover_image_alt,
  is_featured, is_published, sort_order
)
SELECT
  con_div.id, p.slug, p.title, p.project_status::public.project_status,
  p.sector, p.location_label, p.short_summary,
  p.cover_image_path, p.cover_image_alt,
  true, true, p.sort_order
FROM con_div
CROSS JOIN (
  VALUES
    (
      'project-structural-building',
      'Structural Building Works',
      'ongoing',
      'Structural / RCC',
      'Commercial & Institutional Sector',
      'Multi-story reinforced concrete framework, column reinforcement, slab shuttering, and tower crane execution.',
      '/images/construction-building.jpg',
      'Multi-story reinforced concrete structural building framework under construction with tower crane and formwork',
      1
    ),
    (
      'project-flyover-highway',
      'Elevated Flyover & Highway Civil Works',
      'ongoing',
      'Infrastructure / Civil',
      'Transport Infrastructure Corridor',
      'Elevated concrete viaduct piers, deck slab pouring, approach roadworks, and coordinated heavy equipment execution.',
      '/images/construction-infrastructure.jpg',
      'Elevated concrete flyover and highway viaduct construction with piers and deck slab works',
      2
    ),
    (
      'project-earthworks-grading',
      'Earthworks & Roadbed Excavation',
      'completed',
      'Earthmoving / Grading',
      'Regional Road Corridor',
      'Site clearing, bulk excavation, trenching, and compacted roadbed preparation using hydraulic backhoe machinery.',
      '/images/construction-jcb.jpg',
      'Yellow JCB 3DX backhoe excavator performing bulk earthworks and roadbed excavation',
      3
    )
) AS p(slug, title, project_status, sector, location_label, short_summary, cover_image_path, cover_image_alt, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  title            = EXCLUDED.title,
  project_status   = EXCLUDED.project_status,
  sector           = EXCLUDED.sector,
  location_label   = EXCLUDED.location_label,
  short_summary    = EXCLUDED.short_summary,
  cover_image_path = EXCLUDED.cover_image_path,
  cover_image_alt  = EXCLUDED.cover_image_alt,
  is_featured      = EXCLUDED.is_featured,
  is_published     = EXCLUDED.is_published,
  sort_order       = EXCLUDED.sort_order;

-- Seed 1 primary gallery item per project (idempotent check)
INSERT INTO public.project_media (project_id, media_type, storage_path, alt_text, caption, sort_order)
SELECT p.id, 'image'::public.media_type, p.cover_image_path, p.cover_image_alt, p.title, 1
FROM public.projects p
WHERE p.cover_image_path IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.project_media pm
    WHERE pm.project_id = p.id
      AND pm.storage_path = p.cover_image_path
  );

-- -----------------------------------------------------------------------------
-- 8. Coverage Regions, Logistics Routes & FAQs
-- -----------------------------------------------------------------------------
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.coverage_regions (division_id, slug, zone_name, description, frequency, is_published, sort_order)
SELECT log_div.id, c.slug, c.zone_name, c.description, c.frequency, true, c.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'primary-operating-hubs',
      'Primary Operating Hubs',
      'Regional industrial estates, manufacturing hubs, and commercial distribution centers.',
      'Regular Schedule',
      1
    ),
    (
      'inter-state-corridors',
      'Inter-State Corridors',
      'Point-to-point highway connectivity linking major industrial and commercial cities across India.',
      'Daily & Scheduled',
      2
    ),
    (
      'port-icd-links',
      'Port & ICD Links',
      'Dedicated container haulage serving seaports, inland container depots, and warehouse clusters.',
      'On-Demand & Contract',
      3
    )
) AS c(slug, zone_name, description, frequency, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  zone_name    = EXCLUDED.zone_name,
  description  = EXCLUDED.description,
  frequency    = EXCLUDED.frequency,
  is_published = EXCLUDED.is_published,
  sort_order   = EXCLUDED.sort_order;

WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.logistics_routes (division_id, slug, route_label, is_published, sort_order)
SELECT log_div.id, r.slug, r.route_label, true, r.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    ('ftl-inter-state-routes', 'Dedicated Full Truckload (FTL) Inter-State Routes', 1),
    ('ptl-regional-circuits', 'Consolidated Part Load (PTL) Regional Circuits', 2),
    ('port-icd-warehouse-transfers', 'Port, ICD & Warehouse Corridor Transfers', 3),
    ('custom-industrial-contracts', 'Custom Origin-to-Destination Industrial Contracts', 4)
) AS r(slug, route_label, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  route_label  = EXCLUDED.route_label,
  is_published = EXCLUDED.is_published,
  sort_order   = EXCLUDED.sort_order;

-- 4 Live Logistics FAQs (shipment status directed to dispatch desk by phone/WhatsApp)
WITH log_div AS (
  SELECT id FROM public.divisions WHERE slug = 'logistics'
)
INSERT INTO public.faqs (division_id, slug, question, answer, category, is_published, sort_order)
SELECT log_div.id, f.slug, f.question, f.answer, f.category, true, f.sort_order
FROM log_div
CROSS JOIN (
  VALUES
    (
      'request-freight-quote',
      'How do I request a freight or transport quote?',
      'Use the Get a Quote page to share pickup city, drop city, material type, approximate weight, preferred vehicle type, and target date. Our team responds via email, phone, or WhatsApp.',
      'Quotation',
      1
    ),
    (
      'check-consignment-status',
      'How can I check the status of my consignment?',
      'Contact our dispatch desk directly by phone or WhatsApp with your Consignment or LR Number for real-time updates on active shipments.',
      'Dispatch',
      2
    ),
    (
      'ftl-and-ptl-support',
      'Do you handle both Full Truckload (FTL) and Part Load (PTL)?',
      'Yes. We support dedicated Full Truckload dispatches as well as consolidated Part Load shipments, container transport, bulk material hauling, heavy equipment movement, and warehousing.',
      'Services',
      3
    ),
    (
      'urgent-dispatch-whatsapp-phone',
      'Can I share urgent dispatch requests on WhatsApp or phone?',
      'Yes — click-to-call and WhatsApp buttons are available across every Logistics page so you can reach our dispatch desk directly for time-sensitive bookings.',
      'Dispatch',
      4
    )
) AS f(slug, question, answer, category, sort_order)
ON CONFLICT (division_id, slug) DO UPDATE SET
  question     = EXCLUDED.question,
  answer       = EXCLUDED.answer,
  category     = EXCLUDED.category,
  is_published = EXCLUDED.is_published,
  sort_order   = EXCLUDED.sort_order;
