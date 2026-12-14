import type {
  FleetAircraftCategorySchema,
  FleetAircraftRecord,
  FleetAmenityItemSchema,
  FleetGalleryItem,
  FleetHubRoutesSchema,
  FleetVerificationStatusSchema,
} from "@/content/schemas";
import type { z } from "zod";

export const PRIORITY_AIRCRAFT_SLUGS = [
  "dassault-falcon-2000lx",
  "hawker-4000",
  "leonardo-aw139",
] as const;

export type AircraftCategory = z.infer<typeof FleetAircraftCategorySchema>;
export type VerificationStatus = z.infer<typeof FleetVerificationStatusSchema>;
export type AmenityItem = z.infer<typeof FleetAmenityItemSchema>;
export type HubRoutesGroup = z.infer<typeof FleetHubRoutesSchema>;

export type AirframeArchetype =
  | "jet-t-tail"
  | "jet-swept"
  | "jet-long"
  | "airliner"
  | "turboprop"
  | "heli-skid"
  | "heli-wheeled"
  | "heli-heavy";

export interface IllustrativeSeatNode {
  id: string;
  label: string;
  zone: string;
  /** Normalized 3D interior coordinates relative to studio fuselage */
  position: [number, number, number];
  /** Normalized SVG layout coordinates (0..100) for static fallback */
  layoutX: number;
  layoutY: number;
  detail: string;
  illustrative: true;
}

export interface HelicopterOpsProfile {
  transferModes: string[];
  accessConsiderations: string[];
  landingConsiderations: string[];
  engineSuitabilityNote: string;
}

export interface Aircraft3DProfile {
  mode: "real-glb-with-cutaway" | "procedural-3d";
  airframeArchetype: AirframeArchetype;
  desktopGlbUrl: string | null;
  mobileGlbUrl: string | null;
  parkedGlbUrl: string | null;
  environmentUrl: string;
  posterUrl: string;
  approximationLabel: string;
  has360Tour: false;
}

export interface PublicCatalogueAircraft {
  id: string;
  slug: string;
  catalogNumber: string;
  displayTitle: string;
  backdropTitle: string;
  manufacturer: string;
  model: string;
  classification: string;
  category: AircraftCategory;
  inquiryServiceKey: "private-jet" | "group-charter" | "helicopter";
  engineCategory: "single-engine" | "twin-engine";
  isHelicopter: boolean;
  isPriority: boolean;
  verificationStatus: VerificationStatus;
  statusBannerText: string;
  summary: string;
  seating: FleetAircraftRecord["seating"];
  cabin: FleetAircraftRecord["cabin"];
  baggage: FleetAircraftRecord["baggage"] & {
    indicativeSuitcasesMin: number | null;
    indicativeSuitcasesMax: number | null;
  };
  weights: FleetAircraftRecord["weights"];
  performance: FleetAircraftRecord["performance"];
  amenities: AmenityItem[];
  hubRoutes: HubRoutesGroup[];
  gallery: FleetGalleryItem[];
  assets3d: Aircraft3DProfile;
  seats: IllustrativeSeatNode[];
  helicopterOps: HelicopterOpsProfile | null;
  unknownFields: string[];
  researchNote?: FleetAircraftRecord["researchNote"];
  pdfDownloadUrl: string;
  relatedFleetSlugs: string[];
  reviewedAt: string;
}

const BACKDROP_TITLE_OVERRIDES: Record<string, string> = {
  "dassault-falcon-2000lx": "FALCON 2000",
  "hawker-4000": "HAWKER 4000",
  "leonardo-aw139": "AW139",
  "embraer-legacy-emb-135bj": "LEGACY 600",
  "bombardier-challenger-350": "CHALLENGER 350",
  "bombardier-global-6000": "GLOBAL 6000",
  "embraer-erj-135lr": "ERJ-135LR",
  "pilatus-pc-12-47e": "PILATUS PC-12",
  "cessna-citation-cj2-plus": "CITATION CJ2+",
  "hawker-850xp": "HAWKER 850XP",
  "atr-72-600": "ATR 72-600",
  "airbus-a320-charter": "AIRBUS A320",
  "bell-206l-4-longranger": "BELL 206L-4",
  "bell-407": "BELL 407",
  "airbus-as350-b3-ecureuil": "AS350 B3",
  "dauphin-2-sa365n": "DAUPHIN SA365N",
  "airbus-as365-n3-dauphin": "AS365 N3",
  "sikorsky-s-76d": "SIKORSKY S-76D",
  "hal-dhruv-alh": "HAL DHRUV",
  "mil-mi-172": "MI-172",
  "agustawestland-a109s-grand": "AW109S GRAND",
};

function resolveAirframeArchetype(record: FleetAircraftRecord): AirframeArchetype {
  switch (record.category) {
    case "single-engine-helicopter":
      return "heli-skid";
    case "twin-engine-helicopter":
      return record.slug === "bell-412-family" ? "heli-skid" : "heli-wheeled";
    case "heavy-helicopter":
      return "heli-heavy";
    case "turboprop":
      return "turboprop";
    case "chartered-airliner":
      return record.slug === "atr-72-600" ? "turboprop" : "airliner";
    case "group-jet":
      return "airliner";
    case "ultra-long-range":
      return "jet-long";
    case "light-jet":
    case "midsize-jet":
    case "business-jet":
    default:
      return record.slug === "embraer-legacy-emb-135bj" ? "jet-swept" : "jet-t-tail";
  }
}

const DETAILED_LOCAL_MODELS: Record<
  string,
  { url: string; note: string }
> = {
  "leonardo-aw139": {
    url: "/models/v1/detailed/aw139.glb",
    note: "Illustrative Leonardo AW139 3D exterior study; cabin cutaway seats and baggage bay are an illustrative schematic.",
  },
  "agustawestland-a109s-grand": {
    url: "/models/v1/detailed/agusta-a109s.glb",
    note: "Illustrative AgustaWestland A109S Grand 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "sikorsky-s-76d": {
    url: "/models/v1/detailed/sikorsky-s76d.glb",
    note: "Illustrative Sikorsky S-76D 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "dauphin-2-sa365n": {
    url: "/models/v1/detailed/dauphin-365n.glb",
    note: "Illustrative Dauphin SA365N 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "airbus-as365-n3-dauphin": {
    url: "/models/v1/detailed/dauphin-365n3.glb",
    note: "Illustrative Dauphin AS365 N3 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "bell-407": {
    url: "/models/v1/detailed/bell-407.glb",
    note: "Illustrative Bell 407 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "bell-206l-4-longranger": {
    url: "/models/v1/detailed/bell-206l4.glb",
    note: "Illustrative Bell 206L-4 LongRanger 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "airbus-as350-b3-ecureuil": {
    url: "/models/v1/detailed/as350-b3.glb",
    note: "Illustrative AS350 B3 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "hal-dhruv-alh": {
    url: "/models/v1/detailed/hal-dhruv.glb",
    note: "Illustrative HAL Dhruv 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "mil-mi-172": {
    url: "/models/v1/detailed/mil-mi172.glb",
    note: "Illustrative Mil Mi-172 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "embraer-legacy-emb-135bj": {
    url: "/models/v1/detailed/legacy-600.glb",
    note: "Illustrative Legacy 600/650 family 3D exterior study; exact cabin zone fit varies by assigned tail.",
  },
  "bombardier-challenger-350": {
    url: "/models/v1/detailed/challenger-350.glb",
    note: "Illustrative Challenger 300/350 family 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "embraer-erj-135lr": {
    url: "/models/v1/detailed/erj-135lr.glb",
    note: "Illustrative Embraer ERJ-135LR 3D exterior study; cabin seating schematic is grouped by zone.",
  },
  "pilatus-pc-12-47e": {
    url: "/models/v1/detailed/pilatus-pc12.glb",
    note: "Illustrative Pilatus PC-12 3D exterior study; cabin cutaway is an illustrative schematic.",
  },
  "cessna-citation-cj2-plus": {
    url: "/models/v1/detailed/citation-cj2.glb",
    note: "Illustrative Citation CJ2 family 3D exterior study (CJ2 reference airframe, not an exact CJ2+ tail); cabin cutaway is an illustrative schematic.",
  },
  "bombardier-global-6000": {
    url: "/models/v1/detailed/global-express.glb",
    note: "Illustrative Global Express family 3D exterior study (used as a family reference for Global 6000); cabin cutaway is an illustrative schematic.",
  },
  "hawker-850xp": {
    url: "/models/v1/detailed/hawker-850xp.glb",
    note: "Original illustrative Hawker 850XP 3D exterior model built from published reference proportions; cabin cutaway is an illustrative schematic.",
  },
  "atr-72-600": {
    url: "/models/v1/detailed/atr-72-600.glb",
    note: "Original illustrative ATR 72-600 3D exterior model built from published reference proportions; cabin cutaway is an illustrative schematic.",
  },
  "airbus-a320-charter": {
    url: "/models/v1/detailed/airbus-a320-charter.glb",
    note: "Original illustrative Airbus A320 3D exterior model built from published reference proportions; cabin cutaway is an illustrative schematic.",
  },
};

const SUPPRESSED_GENERIC_EXTERIOR_OR_FLIGHT = new Set([
  "/media/v1/helicopter-arrival.webp",
  "/media/v1/sky-daylight.webp",
]);

const CROSS_MODEL_SUPPRESSED: Record<string, Set<string>> = {
  "airbus-a320-charter": new Set(["/media/v1/falcon-2000-hero.webp"]),
  "atr-72-600": new Set(["/media/v1/falcon-2000-parked.webp"]),
  "cessna-citation-cj2-plus": new Set(["/media/v1/hawker-4000-parked.webp"]),
  "hawker-850xp": new Set(["/media/v1/hawker-4000-low-angle.webp"]),
};

export function isSuppressedGenericExteriorOrFlight(
  url: string,
  slug: string,
  role?: FleetGalleryItem["role"]
): boolean {
  if (
    (!role || role === "exterior" || role === "flight") &&
    SUPPRESSED_GENERIC_EXTERIOR_OR_FLIGHT.has(url)
  ) {
    return true;
  }
  return Boolean(CROSS_MODEL_SUPPRESSED[slug]?.has(url));
}

export function getClientGalleryItems<
  T extends { slug: string; gallery: FleetGalleryItem[] },
>(aircraft: T): FleetGalleryItem[] {
  return aircraft.gallery.filter(
    (g) => !isSuppressedGenericExteriorOrFlight(g.url, aircraft.slug, g.role)
  );
}

export function getVerifiedExteriorHeroPhoto<
  T extends { slug: string; gallery: FleetGalleryItem[] },
>(aircraft: T): FleetGalleryItem | null {
  const items = getClientGalleryItems(aircraft);
  return items.find((g) => g.role === "exterior") ?? null;
}

function resolve3DProfile(record: FleetAircraftRecord): Aircraft3DProfile {
  const posterUrl = getVerifiedExteriorHeroPhoto(record)?.url ?? "";
  const archetype = resolveAirframeArchetype(record);

  if (record.slug === "hawker-4000") {
    return {
      mode: "real-glb-with-cutaway",
      airframeArchetype: archetype,
      desktopGlbUrl: "/models/v1/hawker-4000-flight-desktop.glb",
      mobileGlbUrl: "/models/v1/hawker-4000-flight-mobile.glb",
      parkedGlbUrl: "/models/v1/hawker-4000-parked-desktop.glb",
      environmentUrl: "/models/v1/studio-env.hdr",
      posterUrl,
      approximationLabel:
        "Illustrative Hawker 4000 3D exterior study; cabin cutaway seats and baggage bay are an illustrative schematic.",
      has360Tour: false,
    };
  }

  if (record.slug === "dassault-falcon-2000lx") {
    return {
      mode: "real-glb-with-cutaway",
      airframeArchetype: archetype,
      desktopGlbUrl: "/models/v1/falcon-2000-flight-desktop.glb",
      mobileGlbUrl: "/models/v1/falcon-2000-flight-mobile.glb",
      parkedGlbUrl: "/models/v1/falcon-2000-parked-desktop.glb",
      environmentUrl: "/models/v1/studio-env.hdr",
      posterUrl,
      approximationLabel:
        "Exterior uses our Falcon 2000 Classic 3D airframe study as an illustrative Falcon 2000 family reference (not an exact LX winglet airframe); cabin cutaway is an illustrative schematic.",
      has360Tour: false,
    };
  }

  const detailed = DETAILED_LOCAL_MODELS[record.slug];
  if (detailed) {
    return {
      mode: "real-glb-with-cutaway",
      airframeArchetype: archetype,
      desktopGlbUrl: detailed.url,
      mobileGlbUrl: detailed.url,
      parkedGlbUrl: null,
      environmentUrl: "/models/v1/studio-env.hdr",
      posterUrl,
      approximationLabel: detailed.note,
      has360Tour: false,
    };
  }

  return {
    mode: "procedural-3d",
    airframeArchetype: archetype,
    desktopGlbUrl: record.model3d.enabled && record.model3d.desktopGlbUrl ? record.model3d.desktopGlbUrl : null,
    mobileGlbUrl: record.model3d.enabled && record.model3d.mobileGlbUrl ? record.model3d.mobileGlbUrl : null,
    parkedGlbUrl: null,
    environmentUrl: record.model3d.environmentUrl || "/models/v1/studio-env.hdr",
    posterUrl,
    approximationLabel:
      "Original layered 3D schematic approximation built from published reference proportions; exact livery and interior layout vary by assigned tail.",
    has360Tour: false,
  };
}

function buildIllustrativeSeats(record: FleetAircraftRecord): IllustrativeSeatNode[] {
  const maxSeats = record.seating.maxSeatsNumeric;
  const isHeli = record.inquiryServiceKey === "helicopter";

  if (isHeli) {
    const visualCount = Math.min(maxSeats, 12);
    const nodes: IllustrativeSeatNode[] = [];
    const cols = visualCount <= 6 ? 2 : 3;
    const rows = Math.ceil(visualCount / cols);
    for (let i = 0; i < visualCount; i += 1) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const zSpread = rows > 1 ? -0.45 + (row / (rows - 1)) * 0.9 : 0;
      const xSpread = cols === 2 ? (col === 0 ? -0.26 : 0.26) : (col - 1) * 0.24;
      const isFacingAft = row === 0;
      nodes.push({
        id: `seat-${i + 1}`,
        label: `Seat ${i + 1}`,
        zone: isFacingAft ? "Forward club" : "Aft cabin",
        position: [xSpread, 0.04, zSpread],
        layoutX: 20 + (row / Math.max(1, rows - 1)) * 40,
        layoutY: cols === 2 ? (col === 0 ? 36 : 64) : 28 + col * 22,
        detail: `${isFacingAft ? "Aft-facing" : "Forward-facing"} cabin seat with noise-reducing headset jack (${record.seating.seatPitchNote || "confirm exact pitch per tail"}).`,
        illustrative: true,
      });
    }
    return nodes;
  }

  // Group airliners (> 16 seats): show representative zone-grouped interactive nodes
  if (maxSeats > 16) {
    return [
      {
        id: "zone-fwd",
        label: "Forward rows",
        zone: "Forward cabin",
        position: [-0.28, 0.05, -0.75],
        layoutX: 26,
        layoutY: 38,
        detail: `Forward passenger rows near main boarding door (${record.seating.sellablePassengerRange}).`,
        illustrative: true,
      },
      {
        id: "zone-mid-left",
        label: "Mid-cabin port",
        zone: "Main cabin",
        position: [-0.28, 0.05, -0.05],
        layoutX: 46,
        layoutY: 38,
        detail: "Main aisle seating block with overhead stowage bins.",
        illustrative: true,
      },
      {
        id: "zone-mid-right",
        label: "Mid-cabin starboard",
        zone: "Main cabin",
        position: [0.28, 0.05, -0.05],
        layoutX: 46,
        layoutY: 62,
        detail: "Main aisle seating block; exact row pitch varies by operating carrier.",
        illustrative: true,
      },
      {
        id: "zone-aft",
        label: "Aft cabin rows",
        zone: "Aft cabin",
        position: [0.28, 0.05, 0.65],
        layoutX: 66,
        layoutY: 62,
        detail: "Aft passenger rows adjacent to rear lavatories and service galley.",
        illustrative: true,
      },
    ];
  }

  // Executive jets & turboprops (up to 14 seats)
  const count = Math.min(maxSeats, 14);
  const pairs = Math.ceil(count / 2);
  const nodes: IllustrativeSeatNode[] = [];
  for (let i = 0; i < count; i += 1) {
    const pairIdx = Math.floor(i / 2);
    const isPort = i % 2 === 0;
    const zNorm = pairs > 1 ? -0.95 + (pairIdx / (pairs - 1)) * 1.75 : 0;
    const xNorm = isPort ? -0.27 : 0.27;
    const zone =
      pairIdx < 2
        ? "Forward club"
        : pairIdx < 4
          ? "Mid cabin"
          : "Aft lounge";
    nodes.push({
      id: `seat-${i + 1}`,
      label: `Seat ${i + 1}`,
      zone,
      position: [xNorm, 0.05, zNorm],
      layoutX: 18 + (pairIdx / Math.max(1, pairs - 1)) * 44,
      layoutY: isPort ? 35 : 65,
      detail: `${zone} executive seat (${record.seating.seatPitchNote || "illustrative club layout"}).`,
      illustrative: true,
    });
  }
  return nodes;
}

function buildHelicopterOps(record: FleetAircraftRecord): HelicopterOpsProfile | null {
  if (record.inquiryServiceKey !== "helicopter") return null;

  const isTwin = record.engineCategory === "twin-engine";
  const isHeavy = record.category === "heavy-helicopter";

  return {
    transferModes: [
      "Airport tarmac-to-resort or city helipad shuttle",
      "Wedding venue, palace grounds, or private estate arrival",
      isHeavy
        ? "High-capacity pilgrimage, mountain shuttle, or delegation airlift"
        : "Point-to-point regional transfer bypassing road congestion",
    ],
    accessConsiderations: [
      isHeavy
        ? "Rear ramp / wide cabin door boarding with step-up clearance; ground crew briefing required."
        : "Low-step cabin door boarding; rotor-turning (hot) boarding only where operator SOP permits.",
      record.baggage.inFlightAccessible
        ? "Cabin-stowed soft duffels only when seats remain unoccupied."
        : "External aft/side baggage bay; soft-sided duffels strongly preferred over hard-shell trunks.",
    ],
    landingConsiderations: [
      "Every off-airport or temporary wedding helipad requires DGCA/local district NOC, fire-tender standby, and wind/obstacle survey.",
      "Mountain and high-altitude sectors (e.g., Kedarnath, Leh, Shimla) reduce usable payload due to density altitude.",
    ],
    engineSuitabilityNote: isTwin
      ? "Twin-engine turbine redundancy; suitable for urban helipads, VIP/wedding charters, and over-water transfers subject to operator approvals."
      : "Single-engine light helicopter; typically restricted to daylight VFR operations and clear-approach helipads.",
  };
}

function detectUnknownFields(record: FleetAircraftRecord): string[] {
  const unknowns: string[] = [];
  if (record.baggage.volumeM3 === null) {
    unknowns.push("Exact baggage volume (m3) is not published; confirm per assigned tail.");
  }
  if (record.baggage.weightLimitKg === null) {
    unknowns.push("Baggage weight limit varies with passenger count and sector fuel.");
  }
  if (record.cabin.heightM === null || record.cabin.widthM === null || record.cabin.lengthM === null) {
    unknowns.push("Exact interior cabin dimensions vary by interior completion and must be verified per tail.");
  }
  if (record.weights.mtowKg === null || record.weights.emptyWeightKg === null) {
    unknowns.push("Baseline airframe operating weights must be confirmed on the assigned registration.");
  }
  if (record.performance.takeoffDistanceM === null && record.inquiryServiceKey !== "helicopter") {
    unknowns.push("Runway takeoff distance varies with elevation, temperature, and weight.");
  }
  if (record.seating.pilotSeatCaveat) {
    unknowns.push(record.seating.pilotSeatCaveat);
  }
  if (/confirm/i.test(record.performance.rangeLabelMetric)) {
    unknowns.push("Published range depends on installed fuel system and reserve policy.");
  }
  unknowns.push("Typical seat count describes one reference aircraft cabin; live operator fleet count, inventory, and tail availability are unconfirmed until quoted.");
  return unknowns;
}

export function toPublicCatalogueAircraft(
  record: FleetAircraftRecord
): PublicCatalogueAircraft {
  const vol = record.baggage.volumeM3;
  const indicativeSuitcasesMin = vol !== null ? Math.max(2, Math.floor(vol * 2.2)) : null;
  const indicativeSuitcasesMax = vol !== null ? Math.max(3, Math.round(vol * 3.2)) : null;

  return {
    id: record.id,
    slug: record.slug,
    catalogNumber: record.catalogNumber,
    displayTitle: record.displayTitle,
    backdropTitle:
      BACKDROP_TITLE_OVERRIDES[record.slug] ?? record.model.toUpperCase(),
    manufacturer: record.manufacturer,
    model: record.model,
    classification: record.classification,
    category: record.category,
    inquiryServiceKey: record.inquiryServiceKey,
    engineCategory: record.engineCategory,
    isHelicopter: record.inquiryServiceKey === "helicopter",
    isPriority: (PRIORITY_AIRCRAFT_SLUGS as readonly string[]).includes(record.slug),
    verificationStatus: record.verificationStatus,
    statusBannerText: record.statusBannerText ?? "",
    summary: record.summary,
    seating: record.seating,
    cabin: record.cabin,
    baggage: {
      ...record.baggage,
      indicativeSuitcasesMin,
      indicativeSuitcasesMax,
    },
    weights: record.weights,
    performance: record.performance,
    amenities: record.amenities,
    hubRoutes: record.hubRoutes,
    gallery: getClientGalleryItems(record).slice(0, 4),
    assets3d: resolve3DProfile(record),
    seats: buildIllustrativeSeats(record),
    helicopterOps: buildHelicopterOps(record),
    unknownFields: detectUnknownFields(record),
    researchNote: record.researchNote,
    pdfDownloadUrl: `/api/fleet/${record.slug}/pdf`,
    relatedFleetSlugs: record.relatedFleetSlugs,
    reviewedAt: record.reviewedAt,
  };
}

export function sanitizeCompareSlugs(
  slugs: string[],
  catalogue: PublicCatalogueAircraft[]
): string[] {
  const validSet = new Set(catalogue.map((a) => a.slug));
  const out: string[] = [];
  for (const raw of slugs) {
    const clean = raw.trim().toLowerCase();
    if (clean && validSet.has(clean) && !out.includes(clean)) {
      out.push(clean);
      if (out.length >= 3) break;
    }
  }
  return out;
}

export function buildCompareSharePath(
  slugs: string[],
  catalogue: PublicCatalogueAircraft[]
): string {
  const valid = sanitizeCompareSlugs(slugs, catalogue);
  if (valid.length === 0) return "/fleet";
  return `/fleet?compare=${valid.join(",")}`;
}
