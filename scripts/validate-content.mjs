import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const contentDir = path.join(root, "content");

const FORBIDDEN_PUBLIC_TERMS = [/\bsumit\b/i, /\btransworld\b/i, /\bour fleet\b/i];

function readJson(fileName) {
  const fullPath = path.join(contentDir, fileName);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

const errors = [];

const files = [
  "site-settings.json",
  "media.json",
  "services.json",
  "aircraft.json",
  "scenarios.json",
  "faqs.json",
  "claim-evidence.json",
  "case-studies.json",
  "testimonials.json",
  "editorial.json",
  "campaigns.json",
  "scenes.json",
  "destinations.json",
  "routes.json",
  "glossary.json",
  "charter-catalog.json",
  "fleet-aircraft.json",
];

// 1. Check JSON validity and forbidden private/unapproved copy across all content files
for (const file of files) {
  const fullPath = path.join(contentDir, file);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing content file: content/${file}`);
    continue;
  }
  const raw = fs.readFileSync(fullPath, "utf8");
  for (const pattern of FORBIDDEN_PUBLIC_TERMS) {
    if (pattern.test(raw)) {
      errors.push(`Forbidden term matched (${pattern}) in content/${file}`);
    }
  }
  if (raw.includes("\u2014") || raw.includes("\u2013")) {
    errors.push(`Em/en dash detected in content/${file}; replace with standard punctuation.`);
  }
  try {
    JSON.parse(raw);
  } catch (err) {
    errors.push(`Invalid JSON in content/${file}: ${err.message}`);
  }
}

if (errors.length === 0) {
  const site = readJson("site-settings.json");
  const media = readJson("media.json");
  const services = readJson("services.json");
  const aircraft = readJson("aircraft.json");
  const scenarios = readJson("scenarios.json");
  const faqs = readJson("faqs.json");
  const caseStudies = readJson("case-studies.json");
  const destinations = readJson("destinations.json");
  const routes = readJson("routes.json");
  const glossary = readJson("glossary.json");
  const charterCatalog = readJson("charter-catalog.json");
  const fleetAircraft = readJson("fleet-aircraft.json");

  const mediaIds = new Set(media.map((m) => m.id));
  const serviceIds = new Set(services.map((s) => s.id));
  const serviceSlugs = new Set(services.map((s) => s.slug));
  const aircraftIds = new Set(aircraft.map((a) => a.id));
  const aircraftSlugs = new Set(aircraft.map((a) => a.slug));
  const fleetSlugs = new Set(fleetAircraft.map((f) => f.slug));
  const faqIds = new Set(faqs.map((f) => f.id));
  const destinationSlugs = new Set(destinations.map((d) => d.slug));
  const routeSlugs = new Set(routes.map((r) => r.slug));

  if (!mediaIds.has(site.defaultSeo.ogImageId)) {
    errors.push(`site-settings defaultSeo.ogImageId missing: ${site.defaultSeo.ogImageId}`);
  }

  for (const service of services) {
    if (!mediaIds.has(service.heroMediaId)) {
      errors.push(`Service ${service.id} references missing heroMediaId: ${service.heroMediaId}`);
    }
    if (!mediaIds.has(service.seo.ogImageId)) {
      errors.push(`Service ${service.id} references missing seo.ogImageId: ${service.seo.ogImageId}`);
    }
    if (/\|\s*Jayant Charter\s*$/i.test(service.seo.title)) {
      errors.push(`Service ${service.id} seo.title must not repeat "| Jayant Charter".`);
    }
    for (const acId of service.relatedAircraftIds) {
      if (!aircraftIds.has(acId)) {
        errors.push(`Service ${service.id} references missing aircraft: ${acId}`);
      }
    }
    for (const fId of service.faqIds) {
      if (!faqIds.has(fId)) {
        errors.push(`Service ${service.id} references missing FAQ: ${fId}`);
      }
    }
    for (const relSvc of service.relatedServiceSlugs || []) {
      if (!serviceSlugs.has(relSvc)) {
        errors.push(`Service ${service.id} references missing relatedServiceSlug: ${relSvc}`);
      }
    }
    for (const relDest of service.relatedDestinationSlugs || []) {
      if (!destinationSlugs.has(relDest)) {
        errors.push(`Service ${service.id} references missing relatedDestinationSlug: ${relDest}`);
      }
    }
    for (const relRoute of service.relatedRouteSlugs || []) {
      if (!routeSlugs.has(relRoute)) {
        errors.push(`Service ${service.id} references missing relatedRouteSlug: ${relRoute}`);
      }
    }
    // Enforce PRD 7.2: Hawker/Falcon must not be presented as 22-passenger group aircraft
    if (service.slug === "group-charter" && service.relatedAircraftIds.length > 0) {
      errors.push(`Group charter must not link mid-size jets as group fleet examples.`);
    }
  }

  for (const dest of destinations) {
    if (!mediaIds.has(dest.heroMediaId)) {
      errors.push(`Destination ${dest.id} references missing heroMediaId: ${dest.heroMediaId}`);
    }
    if (!mediaIds.has(dest.seo.ogImageId)) {
      errors.push(`Destination ${dest.id} references missing seo.ogImageId: ${dest.seo.ogImageId}`);
    }
    if (/\|\s*Jayant Charter\s*$/i.test(dest.seo.title)) {
      errors.push(`Destination ${dest.id} seo.title must not repeat "| Jayant Charter".`);
    }
    for (const rSlug of dest.connectedRouteSlugs) {
      if (!routeSlugs.has(rSlug)) {
        errors.push(`Destination ${dest.id} references missing connectedRouteSlug: ${rSlug}`);
      }
    }
    for (const sSlug of dest.recommendedServiceSlugs) {
      if (!serviceSlugs.has(sSlug)) {
        errors.push(`Destination ${dest.id} references missing recommendedServiceSlug: ${sSlug}`);
      }
    }
  }

  for (const route of routes) {
    if (!mediaIds.has(route.heroMediaId)) {
      errors.push(`Route ${route.id} references missing heroMediaId: ${route.heroMediaId}`);
    }
    if (!mediaIds.has(route.seo.ogImageId)) {
      errors.push(`Route ${route.id} references missing seo.ogImageId: ${route.seo.ogImageId}`);
    }
    if (/\|\s*Jayant Charter\s*$/i.test(route.seo.title)) {
      errors.push(`Route ${route.id} seo.title must not repeat "| Jayant Charter".`);
    }
    if (!destinationSlugs.has(route.originDestinationSlug)) {
      errors.push(`Route ${route.id} references missing originDestinationSlug: ${route.originDestinationSlug}`);
    }
    if (!destinationSlugs.has(route.destinationDestinationSlug)) {
      errors.push(`Route ${route.id} references missing destinationDestinationSlug: ${route.destinationDestinationSlug}`);
    }
    for (const sSlug of route.recommendedServiceSlugs) {
      if (!serviceSlugs.has(sSlug)) {
        errors.push(`Route ${route.id} references missing recommendedServiceSlug: ${sSlug}`);
      }
    }
  }

  for (const ac of aircraft) {
    if (!mediaIds.has(ac.posterId)) {
      errors.push(`Aircraft ${ac.id} references missing posterId: ${ac.posterId}`);
    }
    for (const detailId of ac.detailMediaIds) {
      if (!mediaIds.has(detailId)) {
        errors.push(`Aircraft ${ac.id} references missing detailMediaId: ${detailId}`);
      }
    }
    for (const cfg of ac.configurations) {
      if (!mediaIds.has(cfg.posterId)) {
        errors.push(`Aircraft ${ac.id} config ${cfg.id} references missing posterId: ${cfg.posterId}`);
      }
    }
    if (ac.id === "falcon-2000-classic") {
      if (!/classic/i.test(ac.displayTitle) || !/classic/i.test(ac.variant)) {
        errors.push(`Falcon 2000 Classic identity rule violated: title/variant must clearly state Classic.`);
      }
      if (/\b(EX|LX|LXS)\b/.test(ac.displayTitle)) {
        errors.push(`Falcon 2000 Classic must never be titled EX, LX, or LXS.`);
      }
    }
  }

  for (const sc of scenarios) {
    if (!serviceIds.has(sc.serviceId)) {
      errors.push(`Scenario ${sc.id} references missing serviceId: ${sc.serviceId}`);
    }
    if (sc.kind !== "example-itinerary-scenario") {
      errors.push(`Scenario ${sc.id} must use kind "example-itinerary-scenario".`);
    }
  }

  for (const cs of caseStudies) {
    if (cs.status === "published" && !cs.anonymizationVerified) {
      errors.push(`Published case study ${cs.id} must have anonymizationVerified: true.`);
    }
  }

  for (const term of glossary) {
    for (const sSlug of term.relatedServiceSlugs || []) {
      if (!serviceSlugs.has(sSlug)) {
        errors.push(`Glossary ${term.id} references missing relatedServiceSlug: ${sSlug}`);
      }
    }
    for (const dSlug of term.relatedDestinationSlugs || []) {
      if (!destinationSlugs.has(dSlug)) {
        errors.push(`Glossary ${term.id} references missing relatedDestinationSlug: ${dSlug}`);
      }
    }
  }

  for (const cat of charterCatalog.fleetCategories || []) {
    if (!mediaIds.has(cat.mediaId)) {
      errors.push(`Charter catalog fleetCategory ${cat.id} references missing mediaId: ${cat.mediaId}`);
    }
    if (!serviceSlugs.has(cat.serviceSlug)) {
      errors.push(`Charter catalog fleetCategory ${cat.id} references missing serviceSlug: ${cat.serviceSlug}`);
    }
  }

  for (const tab of charterCatalog.whoWeFly || []) {
    if (!mediaIds.has(tab.mediaId)) {
      errors.push(`Charter catalog whoWeFly ${tab.id} references missing mediaId: ${tab.mediaId}`);
    }
    if (!serviceSlugs.has(tab.serviceSlug)) {
      errors.push(`Charter catalog whoWeFly ${tab.id} references missing serviceSlug: ${tab.serviceSlug}`);
    }
  }

  for (const fa of fleetAircraft) {
    if (!mediaIds.has(fa.heroMediaId)) {
      errors.push(`Fleet aircraft ${fa.id} references missing heroMediaId: ${fa.heroMediaId}`);
    }
    if (!mediaIds.has(fa.seo.ogImageId)) {
      errors.push(`Fleet aircraft ${fa.id} references missing seo.ogImageId: ${fa.seo.ogImageId}`);
    }
    if (/\|\s*Jayant Charter\s*$/i.test(fa.seo.title)) {
      errors.push(`Fleet aircraft ${fa.id} seo.title must not repeat "| Jayant Charter".`);
    }
    for (const g of fa.gallery || []) {
      if (g.mediaId && !mediaIds.has(g.mediaId)) {
        errors.push(`Fleet aircraft ${fa.id} gallery item references missing mediaId: ${g.mediaId}`);
      }
      if (g.url.startsWith("/media/")) {
        const assetFile = path.join(root, "public", g.url.replace(/^\//, ""));
        if (!fs.existsSync(assetFile)) {
          errors.push(`Fleet aircraft ${fa.id} gallery file missing on disk: public/${g.url.replace(/^\//, "")}`);
        }
      }
    }
    for (const rSlug of fa.relatedFleetSlugs || []) {
      if (!fleetSlugs.has(rSlug)) {
        errors.push(`Fleet aircraft ${fa.id} references missing relatedFleetSlug: ${rSlug}`);
      }
    }
    if (fa.related3dShowroomSlug && !aircraftSlugs.has(fa.related3dShowroomSlug)) {
      errors.push(`Fleet aircraft ${fa.id} references missing related3dShowroomSlug: ${fa.related3dShowroomSlug}`);
    }
    if (fa.bookingPdf?.url && fa.bookingPdf.url.startsWith("/pdfs/")) {
      const pdfFile = path.join(root, "public", fa.bookingPdf.url.replace(/^\//, ""));
      if (!fs.existsSync(pdfFile)) {
        errors.push(`Fleet aircraft ${fa.id} bookingPdf file missing on disk: public/${fa.bookingPdf.url.replace(/^\//, "")}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("Content validation FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("Content validation PASSED (all schemas, cross-references, identity & privacy rules verified).");
