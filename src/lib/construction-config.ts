// Separate Construction Division configuration — distinct from Logistics services & pages.

export const CONSTRUCTION_CONTACT = {
  brandName: "NLC Construction",
  phoneDisplay: "+91 87200 05255",
  phoneHref: "tel:+918720005255",
  whatsappDigits: "918720005255",
  whatsappDisplay: "+91 87200 05255",
  email: "narayanalogistics555@gmail.com",
  hours: "Monday – Saturday, Business Hours",
  address: "Lakholi Main Road, Reewa",
  videoSrc: "/videos/construction-bg.mp4",
  posterSrc: "/images/construction-infrastructure.jpg",
} as const;

export const CONSTRUCTION_SERVICES = [
  {
    slug: "civil-structural-works",
    title: "Civil & Structural Works",
    summary:
      "Reinforced concrete frameworks, foundations, retaining walls, slabs, and structural execution.",
    scope: ["RCC structural framing", "Foundation & piling coordination", "Quality inspection stages"],
  },
  {
    slug: "commercial-industrial-building",
    title: "Commercial & Industrial Buildings",
    summary:
      "Turnkey and contract construction for warehouses, industrial sheds, offices, and commercial blocks.",
    scope: ["Industrial facility construction", "Steel & concrete hybrid structures", "Finishing & utilities"],
  },
  {
    slug: "infrastructure-earthworks",
    title: "Infrastructure & Earthworks",
    summary:
      "Site grading, excavation, roadbeds, drainage networks, and bulk earth-moving project execution.",
    scope: ["Mass excavation & backfilling", "Internal roads & paving", "Stormwater & drainage"],
  },
  {
    slug: "project-management-contracting",
    title: "Project Management & Contracting",
    summary:
      "End-to-end site supervision, scheduling, subcontractor coordination, and HSE compliance oversight.",
    scope: ["BOQ & milestone tracking", "Safety supervision", "Handover documentation"],
  },
];

export const CONSTRUCTION_EQUIPMENT = [
  {
    id: "hydraulic-excavator",
    name: "Hydraulic Excavator",
    category: "Earthmoving",
    spec: "Heavy-duty trenching & excavation capacity",
    usage: "Trenching, foundation digging, bulk earth excavation.",
    image: "/images/construction-jcb.jpg",
    alt: "Yellow JCB 3DX backhoe excavator digging red earth along a road construction corridor",
  },
  {
    id: "wheel-loader",
    name: "Wheel Loader",
    category: "Material Handling",
    spec: "High-volume aggregate loading & grading",
    usage: "Loading aggregates, debris clearance, site grading.",
    image: "/images/equipment-wheel-loader.jpg",
    alt: "Heavy yellow front-end wheel loader scooping crushed stone aggregate at a sun-lit construction material yard",
  },
  {
    id: "tower-crane",
    name: "Tower / Mobile Crane",
    category: "Lifting",
    spec: "Multi-story structural & rebar lifting",
    usage: "High-rise rebar, formwork, and structural steel lifting.",
    image: "/images/equipment-tower-crane.jpg",
    alt: "Tall yellow lattice tower crane hoisting steel reinforcement rebar over a multi-story concrete structure",
  },
  {
    id: "concrete-boom-pump",
    name: "Concrete Placing Boom / Pump",
    category: "Concreting",
    spec: "Extended reach for elevated RCC pours",
    usage: "Elevated slab pours and continuous RCC placement.",
    image: "/images/equipment-boom-pump.jpg",
    alt: "Truck-mounted concrete boom pump extending its articulated steel arm to pour concrete onto an elevated viaduct slab deck",
  },
];

export const CONSTRUCTION_PROJECTS = [
  {
    id: "project-structural-building",
    title: "Structural Building Works",
    status: "ongoing" as const,
    sector: "Structural / RCC",
    location: "Commercial & Institutional Sector",
    summary: "Multi-story reinforced concrete framework, column reinforcement, slab shuttering, and tower crane execution.",
    image: "/images/construction-building.jpg",
  },
  {
    id: "project-flyover-highway",
    title: "Elevated Flyover & Highway Civil Works",
    status: "ongoing" as const,
    sector: "Infrastructure / Civil",
    location: "Transport Infrastructure Corridor",
    summary: "Elevated concrete viaduct piers, deck slab pouring, approach roadworks, and coordinated heavy equipment execution.",
    image: "/images/construction-infrastructure.jpg",
  },
  {
    id: "project-earthworks-grading",
    title: "Earthworks & Roadbed Excavation",
    status: "completed" as const,
    sector: "Earthmoving / Grading",
    location: "Regional Road Corridor",
    summary: "Site clearing, bulk excavation, trenching, and compacted roadbed preparation using hydraulic backhoe machinery.",
    image: "/images/construction-jcb.jpg",
  },
];

export function buildConstructionWhatsAppUrl(message: string): string {
  return `https://wa.me/${CONSTRUCTION_CONTACT.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
