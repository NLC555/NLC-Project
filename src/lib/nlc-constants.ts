export type WorldMode = "dark" | "light";
export type ParticlePhase = "vortex" | "emblem" | "corridor";

export const NLC_ASSETS = {
  logoOriginal: "/images/nlc-logo.png",
  logoDark: "/images/nlc-logo-dark.png",
  logoLight: "/images/nlc-logo-cutout.png",
  logisticsFrame: "/images/logistics-frame.jpg",
  constructionFrame: "/images/construction-frame.jpg",
  logisticsTruck: "/images/logistics-truck.jpg",
  logisticsPickup: "/images/logistics-pickup.jpg",
  logisticsContainer: "/images/logistics-container.jpg",
  logisticsClosedBody: "/images/logistics-closed-body.jpg",
  constructionBuilding: "/images/construction-building.jpg",
  constructionInfrastructure: "/images/construction-infrastructure.jpg",
  constructionJcb: "/images/construction-jcb.jpg",
  equipmentWheelLoader: "/images/equipment-wheel-loader.jpg",
  equipmentTowerCrane: "/images/equipment-tower-crane.jpg",
  equipmentBoomPump: "/images/equipment-boom-pump.jpg",
  logisticsVideo: "/videos/logistics-bg.mp4",
  constructionVideo: "/videos/construction-bg.mp4",
} as const;

export const NLC_PALETTE = {
  dark: {
    bg: "#050507",
    elevated: "#0A0A0B",
    surface: "#16171A",
    fog: "#050507",
    floor: "#08090C",
    grid: "#D8920A",
  },
  light: {
    bg: "#F6F4EF",
    elevated: "#ECEAE4",
    surface: "#FFFFFF",
    fog: "#F6F4EF",
    floor: "#E9E5DC",
    grid: "#9A5E00",
  },
  gold: "#D8920A",
  goldBright: "#F0A818",
  goldDeep: "#9A5E00",
  steelBlue: "#164875",
  ochreBronze: "#B56B00",
} as const;

export interface GalleryCardSpec {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  division: "parent" | "logistics" | "construction";
  srcDark: string;
  srcLight: string;
  aspect: number;
  uvOffset: [number, number];
  uvScale: [number, number];
  alt: string;
  isEmblemCutout?: boolean;
}

export const GALLERY_CARDS: GalleryCardSpec[] = [
  {
    id: "emblem-master",
    indexLabel: "01",
    title: "NLC MASTER EMBLEM",
    subtitle: "Narayana — Unified Brand Identity",
    division: "parent",
    srcDark: NLC_ASSETS.logoDark,
    srcLight: NLC_ASSETS.logoLight,
    aspect: 1.5,
    uvOffset: [0, 0],
    uvScale: [1, 1],
    alt: "NLC Narayana Logistics & Construction complete brand emblem",
    isEmblemCutout: true,
  },
  {
    id: "logistics-truck",
    indexLabel: "02",
    title: "MULTI-AXLE FREIGHT",
    subtitle: "All-India Permit Highway Cargo Carrier",
    division: "logistics",
    srcDark: NLC_ASSETS.logisticsTruck,
    srcLight: NLC_ASSETS.logisticsTruck,
    aspect: 1.777,
    uvOffset: [0, 0],
    uvScale: [1, 1],
    alt: "Multi-axle Tata goods carrier truck with All India Permit loaded under blue tarpaulin on an open multi-lane highway",
  },
  {
    id: "logistics-pickup",
    indexLabel: "03",
    title: "REGIONAL DISPATCH",
    subtitle: "Light Commercial Utility Pickup Operations",
    division: "logistics",
    srcDark: NLC_ASSETS.logisticsPickup,
    srcLight: NLC_ASSETS.logisticsPickup,
    aspect: 1.777,
    uvOffset: [0, 0],
    uvScale: [1, 1],
    alt: "White Mahindra Bolero Pickup light commercial utility truck parked outside a logistics warehouse bay",
  },
  {
    id: "construction-building",
    indexLabel: "04",
    title: "STRUCTURAL BUILDING",
    subtitle: "Multi-Story RCC & Tower Crane Execution",
    division: "construction",
    srcDark: NLC_ASSETS.constructionBuilding,
    srcLight: NLC_ASSETS.constructionBuilding,
    aspect: 1.5,
    uvOffset: [0, 0],
    uvScale: [1, 1],
    alt: "Multi-story reinforced concrete building construction site with tower crane, rebar columns, brick stacks, cement bags, mixer, and crew",
  },
  {
    id: "construction-infrastructure",
    indexLabel: "05",
    title: "CIVIL INFRASTRUCTURE",
    subtitle: "Elevated Flyover & Highway Engineering",
    division: "construction",
    srcDark: NLC_ASSETS.constructionInfrastructure,
    srcLight: NLC_ASSETS.constructionInfrastructure,
    aspect: 1.5,
    uvOffset: [0, 0],
    uvScale: [1, 1],
    alt: "Elevated flyover bridge and highway civil infrastructure project at golden hour with tower cranes, boom pump, concrete mixers, dump truck, and bulldozer",
  },
  {
    id: "construction-jcb",
    indexLabel: "06",
    title: "EARTHMOVING WORKS",
    subtitle: "Excavation & Road Corridor Grading",
    division: "construction",
    srcDark: NLC_ASSETS.constructionJcb,
    srcLight: NLC_ASSETS.constructionJcb,
    aspect: 1.777,
    uvOffset: [0, 0],
    uvScale: [1, 1],
    alt: "Yellow JCB 3DX backhoe loader digging red earth along a road construction corridor",
  },
];
