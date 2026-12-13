import siteSettingsRaw from "@content/site-settings.json";
import mediaRaw from "@content/media.json";
import servicesRaw from "@content/services.json";
import aircraftRaw from "@content/aircraft.json";
import faqsRaw from "@content/faqs.json";
import scenesRaw from "@content/scenes.json";
import fleetAircraftRaw from "@content/fleet-aircraft.json";
import destinationsRaw from "@content/destinations.json";
import routesRaw from "@content/routes.json";
import glossaryRaw from "@content/glossary.json";
import charterCatalogRaw from "@content/charter-catalog.json";

import {
  AircraftSchema,
  CharterCatalogSchema,
  FaqItemSchema,
  FleetAircraftSchema,
  GlobalDestinationSchema,
  GlobalRouteSchema,
  GlossaryTermSchema,
  MediaAssetSchema,
  SceneSchema,
  ServiceSchema,
  SiteSettingsSchema,
  type AircraftPreferenceOption,
  type AircraftRecord,
  type CharterCatalog,
  type FaqItem,
  type FleetAircraftRecord,
  type GlobalDestination,
  type GlobalRoute,
  type GlossaryTerm,
  type MediaAsset,
  type SceneRecord,
  type ServiceRecord,
  type SiteSettings,
} from "./schemas";
import { z } from "zod";
import {
  toPublicCatalogueAircraft,
  type PublicCatalogueAircraft,
} from "@/lib/aircraft-catalogue";

const siteSettings: SiteSettings = SiteSettingsSchema.parse(siteSettingsRaw);
const mediaList: MediaAsset[] = z.array(MediaAssetSchema).parse(mediaRaw);
const servicesList: ServiceRecord[] = z.array(ServiceSchema).parse(servicesRaw);
const aircraftList: AircraftRecord[] = z.array(AircraftSchema).parse(aircraftRaw);
const fleetAircraftList: FleetAircraftRecord[] = z
  .array(FleetAircraftSchema)
  .parse(fleetAircraftRaw);
const faqsList: FaqItem[] = z.array(FaqItemSchema).parse(faqsRaw);
const scenesList: SceneRecord[] = z.array(SceneSchema).parse(scenesRaw);
const globalDestinationsList: GlobalDestination[] = z
  .array(GlobalDestinationSchema)
  .parse(destinationsRaw);
const globalRoutesList: GlobalRoute[] = z.array(GlobalRouteSchema).parse(routesRaw);
const glossaryList: GlossaryTerm[] = z.array(GlossaryTermSchema).parse(glossaryRaw);
const charterCatalog: CharterCatalog = CharterCatalogSchema.parse(charterCatalogRaw);

const mediaById = new Map<string, MediaAsset>(mediaList.map((m) => [m.id, m]));
const faqById = new Map<string, FaqItem>(faqsList.map((f) => [f.id, f]));
const sceneById = new Map<string, SceneRecord>(scenesList.map((s) => [s.id, s]));

export function getSceneById(id: string): SceneRecord {
  const scene = sceneById.get(id);
  if (!scene) {
    throw new Error(`Missing scene definition: ${id}`);
  }
  return scene;
}

export function getSiteSettings(): SiteSettings {
  return siteSettings;
}

export function getMediaAsset(id: string): MediaAsset {
  const asset = mediaById.get(id);
  if (!asset) {
    throw new Error(`Missing media asset reference: ${id}`);
  }
  return asset;
}

export function getPublishedServices(): ServiceRecord[] {
  return servicesList
    .filter((s) => s.status === "published")
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
}

export function getServiceBySlug(slug: string): ServiceRecord | undefined {
  return servicesList.find((s) => s.slug === slug && s.status === "published");
}

export function getPublishedAircraft(): AircraftRecord[] {
  return aircraftList
    .filter((a) => a.status === "published")
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
}

export function getAircraftBySlug(slug: string): AircraftRecord | undefined {
  return aircraftList.find((a) => a.slug === slug && a.status === "published");
}

export function getAircraftById(id: string): AircraftRecord | undefined {
  return aircraftList.find((a) => a.id === id && a.status === "published");
}

export function getAllFleetAircraftBaseline(): FleetAircraftRecord[] {
  return fleetAircraftList.toSorted((a, b) => a.featuredOrder - b.featuredOrder);
}

export function getPublishedFleetAircraftBaseline(): FleetAircraftRecord[] {
  return fleetAircraftList
    .filter((a) => a.status === "published")
    .toSorted((a, b) => a.featuredOrder - b.featuredOrder);
}

export function getFleetAircraftBaselineBySlug(
  slug: string
): FleetAircraftRecord | undefined {
  return fleetAircraftList.find((a) => a.slug === slug);
}

/**
 * Unified lightweight list of all published 3D showcase + 17-aircraft fleet options
 * for inquiry pre-selection badges without inflating serialized Client Component props.
 */
export function getUnifiedAircraftPreferenceOptions(): AircraftPreferenceOption[] {
  const map = new Map<string, AircraftPreferenceOption>();
  for (const a of getPublishedAircraft()) {
    map.set(a.id, {
      id: a.id,
      slug: a.slug,
      displayTitle: a.displayTitle,
      category: a.category,
    });
  }
  for (const f of getPublishedFleetAircraftBaseline()) {
    if (!map.has(f.id)) {
      map.set(f.id, {
        id: f.id,
        slug: f.slug,
        displayTitle: f.displayTitle,
        category: f.category,
      });
    }
  }
  return Array.from(map.values());
}

export function getFaqsByScope(scope: FaqItem["scopes"][number]): FaqItem[] {
  return faqsList.filter((f) => f.scopes.includes(scope));
}

export function getAllFaqs(): FaqItem[] {
  return faqsList;
}

export function getCharterCatalog(): CharterCatalog {
  return charterCatalog;
}

export function getFaqsByIds(ids: string[]): FaqItem[] {
  return ids.map((id) => faqById.get(id)).filter((item): item is FaqItem => Boolean(item));
}

export function getPublishedGlobalDestinations(): GlobalDestination[] {
  return globalDestinationsList.filter((d) => d.status === "published");
}

export function getGlobalDestinationBySlug(slug: string): GlobalDestination | undefined {
  return getPublishedGlobalDestinations().find((d) => d.slug === slug);
}

export function getPublishedGlobalRoutes(): GlobalRoute[] {
  return globalRoutesList.filter((r) => r.status === "published");
}

export function getPublishedGlossaryTerms(): GlossaryTerm[] {
  return glossaryList.filter((g) => g.status === "published");
}

export function getGlobalRouteBySlug(slug: string): GlobalRoute | undefined {
  return getPublishedGlobalRoutes().find((r) => r.slug === slug);
}

const publicAircraftCatalogue: PublicCatalogueAircraft[] =
  getPublishedFleetAircraftBaseline().map(toPublicCatalogueAircraft);

export function getPublicAircraftCatalogue(): PublicCatalogueAircraft[] {
  return publicAircraftCatalogue;
}

export function getPublicCatalogueAircraftBySlug(
  slug: string
): PublicCatalogueAircraft | undefined {
  return publicAircraftCatalogue.find((item) => item.slug === slug);
}
