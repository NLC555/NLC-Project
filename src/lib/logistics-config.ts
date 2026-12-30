// Single source of truth for NLC Logistics Division contact, services, fleet, and coverage data.

export const LOGISTICS_CONTACT = {
  brandName: "NLC Logistics",
  divisionTag: "Narayana Logistics & Construction",
  phoneDisplay: "+91 87200 05255",
  phoneHref: "tel:+918720005255",
  whatsappDigits: "918720005255",
  whatsappDisplay: "+91 87200 05255",
  email: "narayanalogistics555@gmail.com",
  hours: "Monday – Saturday, Business Hours",
  gstNumber: "Available on request / tax invoice",
  headOffice: "Lakholi Main Road, Reewa",
  branches: [] as ReadonlyArray<{ label: string; address: string; phone: string }>,
  mapEmbedUrl: "",
  videoSrc: "/videos/logistics-bg.mp4",
  posterSrc: "/images/logistics-truck.jpg",
} as const;

export interface LogisticsService {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  highlights: string[];
  typicalUse: string;
}

export const LOGISTICS_SERVICES: LogisticsService[] = [
  {
    slug: "full-truckload",
    title: "Full Truckload (FTL)",
    shortTitle: "Full Truckload",
    summary:
      "Dedicated vehicle movement from pickup to drop point with direct routing for single-consignor commercial cargo.",
    highlights: [
      "Direct point-to-point dispatch",
      "Sealed dedicated load capacity",
      "Scheduled pickup and delivery coordination",
    ],
    typicalUse: "Factory-to-warehouse runs, bulk dispatches, industrial supply chains.",
  },
  {
    slug: "part-load",
    title: "Part Load (PTL)",
    shortTitle: "Part Load",
    summary:
      "Consolidated freight movement for smaller shipments that do not require an entire dedicated vehicle.",
    highlights: [
      "Pay for allocated cargo space",
      "Regular route consolidation slots",
      "Consignment / LR documentation per booking",
    ],
    typicalUse: "Regional distributor shipments, spare parts, recurring smaller lots.",
  },
  {
    slug: "container-transport",
    title: "Container Transport",
    shortTitle: "Container",
    summary:
      "Containerized road haulage connecting manufacturing units, inland depots, warehouses, and port corridors.",
    highlights: [
      "20 ft & 40 ft container trailer support",
      "Port corridor and ICD coordination",
      "Door-to-port and port-to-door movement",
    ],
    typicalUse: "Export/import consignments, weather-protected sealed cargo.",
  },
  {
    slug: "bulk-material",
    title: "Bulk Material Transport",
    shortTitle: "Bulk Material",
    summary:
      "High-volume hauling for raw materials, aggregates, industrial commodities, and construction-linked inputs.",
    highlights: [
      "High-tonnage tipper and open-body movement",
      "Site-to-site and plant-to-site scheduling",
      "Weighbridge slip & delivery acknowledgement support",
    ],
    typicalUse: "Aggregates, sand, cement, steel coils, raw industrial supplies.",
  },
  {
    slug: "equipment-movement",
    title: "Equipment Movement",
    shortTitle: "Equipment Movement",
    summary:
      "Specialized low-bed and flatbed transportation for heavy machinery, plant units, and oversized industrial gear.",
    highlights: [
      "Route feasibility planning before dispatch",
      "Heavy-duty securing & lashing coordination",
      "Direct synergy with construction site logistics",
    ],
    typicalUse: "Excavators, loaders, generators, fabricated steel assemblies.",
  },
  {
    slug: "warehousing",
    title: "Warehousing & Storage",
    shortTitle: "Warehousing",
    summary:
      "Short- and long-term commercial staging, loading/unloading handling, and dispatch consolidation space.",
    highlights: [
      "Inbound staging & outbound dispatch bay",
      "Organized inventory and dispatch logging",
      "Combined transport + storage workflows",
    ],
    typicalUse: "Buffer stock holding, cross-docking, regional dispatch staging.",
  },
];

export interface FleetVehicleSpec {
  id: string;
  type: string;
  category: string;
  loadCapacity: string;
  bodyDimensions: string;
  notes: string;
  image: string;
  alt: string;
}

export const LOGISTICS_FLEET: FleetVehicleSpec[] = [
  {
    id: "open-body-truck",
    type: "Open-Body / Multi-Axle Truck",
    category: "Full Truckload",
    loadCapacity: "Multiple tonnage options available",
    bodyDimensions: "Standard highway lengths — confirm per quote",
    notes: "All-India permit tarpaulin-covered highway carrier for industrial steel, pallets, and bulk commercial cargo.",
    image: "/images/logistics-truck.jpg",
    alt: "Multi-axle Tata goods carrier truck with All India Permit loaded under blue tarpaulin on an open highway",
  },
  {
    id: "light-commercial-pickup",
    type: "Light Commercial Pickup (LCV)",
    category: "Regional Dispatch",
    loadCapacity: "Agile city & regional payload",
    bodyDimensions: "Compact cargo deck for rapid access",
    notes: "Agile utility pickup suited for warehouse staging, short-haul runs, and last-mile commercial deliveries.",
    image: "/images/logistics-pickup.jpg",
    alt: "White Mahindra Bolero Pickup light commercial utility truck parked outside a logistics warehouse bay",
  },
  {
    id: "container-trailer",
    type: "Container Trailer (20 ft / 40 ft)",
    category: "Container",
    loadCapacity: "Heavy intermodal container payload",
    bodyDimensions: "20 ft & 40 ft standard ISO containers",
    notes: "Sealed intermodal container haulage connecting factories, inland depots, warehouses, and port corridors.",
    image: "/images/logistics-container.jpg",
    alt: "White Indian cab-over-engine semi-truck hauling a steel-blue 40-foot shipping container along a multi-lane expressway",
  },
  {
    id: "closed-body-container",
    type: "Closed-Body Cargo Truck",
    category: "Part Load / FTL",
    loadCapacity: "Multiple payload configurations available",
    bodyDimensions: "Enclosed box deck — confirm per cargo",
    notes: "Weather-shielded insulated box carrier for boxed, FMCG, and consolidated multi-stop warehouse deliveries.",
    image: "/images/logistics-closed-body.jpg",
    alt: "White closed-body box cargo truck staged at a modern industrial warehouse loading bay with wooden pallets",
  },
];

export const COVERAGE_REGIONS = [
  {
    zone: "Primary Operating Hubs",
    cities: "Regional industrial estates, manufacturing hubs, and commercial distribution centers.",
    frequency: "Regular Schedule",
  },
  {
    zone: "Inter-State Corridors",
    cities: "Point-to-point highway connectivity linking major industrial and commercial cities across India.",
    frequency: "Daily & Scheduled",
  },
  {
    zone: "Port & ICD Links",
    cities: "Dedicated container haulage serving seaports, inland container depots, and warehouse clusters.",
    frequency: "On-Demand & Contract",
  },
];

export const LOGISTICS_ROUTES_LIST = [
  "Dedicated Full Truckload (FTL) Inter-State Routes",
  "Consolidated Part Load (PTL) Regional Circuits",
  "Port, ICD & Warehouse Corridor Transfers",
  "Custom Origin-to-Destination Industrial Contracts",
];

export const VEHICLE_TYPE_OPTIONS = [
  "Full Truckload (FTL)",
  "Part Load (PTL)",
  "Container Trailer (20 ft)",
  "Container Trailer (40 ft)",
  "Open-Body / Multi-Axle",
  "Tipper / Bulk Material",
  "Flatbed / Low-Bed (Equipment)",
  "Warehousing Inquiry",
  "Not Sure — Advise Best Vehicle",
];

export const LOGISTICS_FAQS = [
  {
    q: "How do I request a freight or transport quote?",
    a: "Use the Get a Quote page to share pickup city, drop city, material type, approximate weight, preferred vehicle type, and target date. Our team responds via email, phone, or WhatsApp.",
  },
  {
    q: "How can I check the status of my consignment?",
    a: "Contact our dispatch desk directly by phone or WhatsApp with your Consignment or LR Number for real-time updates on active shipments.",
  },
  {
    q: "Do you handle both Full Truckload (FTL) and Part Load (PTL)?",
    a: "Yes. We support dedicated Full Truckload dispatches as well as consolidated Part Load shipments, container transport, bulk material hauling, heavy equipment movement, and warehousing.",
  },
  {
    q: "Can I share urgent dispatch requests on WhatsApp or phone?",
    a: "Yes — click-to-call and WhatsApp buttons are available across every Logistics page so you can reach our dispatch desk directly for time-sensitive bookings.",
  },
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${LOGISTICS_CONTACT.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
