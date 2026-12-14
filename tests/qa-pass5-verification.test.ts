import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getFleetAircraftBaselineBySlug,
  getPublicAircraftCatalogue,
  getPublicCatalogueAircraftBySlug,
} from "@/content/repository";
import {
  getVerifiedExteriorHeroPhoto,
  isSuppressedGenericExteriorOrFlight,
} from "@/lib/aircraft-catalogue";
import { generateAircraftDossierPdfBytes } from "@/lib/aircraft-pdf";
import { evaluateConciergeTurn } from "@/lib/concierge/engine";
import { createEmptyTripState } from "@/lib/concierge/parser";
import {
  calculateGreatCircleKm,
  estimateIndicativeSector,
  evaluateAircraftRoute,
  findCharterAirport,
  reconcileHubRouteMetrics,
} from "@/lib/route-calculator";

describe("QA Pass 5: Verified Exterior Photos, Research Integration & Unified Estimator", () => {
  it("populates verified researchNote on all 21 published aircraft in the single catalogue", () => {
    const catalogue = getPublicAircraftCatalogue();
    expect(catalogue).toHaveLength(21);

    for (const ac of catalogue) {
      expect(ac.researchNote, `Missing researchNote on ${ac.slug}`).toBeDefined();
      expect(ac.researchNote!.sourceLabel.length).toBeGreaterThan(2);
      expect(ac.researchNote!.sourceUrl).toMatch(/^https:\/\//);
      expect(ac.researchNote!.referenceFacts.length).toBeGreaterThan(10);
      expect(ac.researchNote!.missionFit.length).toBeGreaterThan(10);
      expect(ac.researchNote!.variantCaveats.length).toBeGreaterThan(10);
    }
  });

  it("reconciles speed units (1 kt = 1.852 km/h) and variant range figures across all 21 models", () => {
    const catalogue = getPublicAircraftCatalogue();
    for (const ac of catalogue) {
      const { cruiseSpeedKt: kt, cruiseSpeedKmh: kmh } = ac.performance;
      if (kt && kmh) {
        const expectedKmh = Math.round(kt * 1.852);
        expect(
          Math.abs(expectedKmh - kmh),
          `Speed unit drift on ${ac.slug}: ${kt} kt vs ${kmh} km/h`
        ).toBeLessThanOrEqual(2);
      }
    }

    const falcon = getPublicCatalogueAircraftBySlug("dassault-falcon-2000lx")!;
    expect(falcon.performance.cruiseSpeedKt).toBe(459);
    expect(falcon.performance.cruiseSpeedKmh).toBe(850);

    const legacy = getPublicCatalogueAircraftBySlug("embraer-legacy-emb-135bj")!;
    expect(legacy.performance.cruiseSpeedKt).toBe(450);
    expect(legacy.performance.cruiseSpeedKmh).toBe(833);

    const hawker850 = getPublicCatalogueAircraftBySlug("hawker-850xp")!;
    expect(hawker850.performance.cruiseSpeedKt).toBe(430);
    expect(hawker850.performance.cruiseSpeedKmh).toBe(796);
    expect(hawker850.performance.maxRangeNm).toBe(2615);
    expect(hawker850.performance.maxRangeKm).toBe(4843);

    const atr = getPublicCatalogueAircraftBySlug("atr-72-600")!;
    expect(atr.performance.maxRangeNm).toBe(724);
    expect(atr.performance.maxRangeKm).toBe(1341);

    const a320 = getPublicCatalogueAircraftBySlug("airbus-a320-charter")!;
    expect(a320.performance.rangeLabelMetric).toContain("6,200 km (A320ceo)");
    expect(a320.performance.rangeLabelMetric).toContain("6,400 km (A320neo)");
    expect(a320.performance.rangeLabelMetric).not.toContain("6,100");
  });

  it("uses one shared estimator across route planner, hub cards, and Concierge (incl. fuel-stop & helipad guards)", () => {
    const hawker = getFleetAircraftBaselineBySlug("hawker-4000")!;
    const del = findCharterAirport("DEL")!;
    const dwc = findCharterAirport("DWC")!;
    const delDwcKm = calculateGreatCircleKm(del.lat, del.lng, dwc.lat, dwc.lng);

    const direct = estimateIndicativeSector({
      distanceKm: delDwcKm,
      maxRangeKm: hawker.performance.maxRangeKm,
      cruiseSpeedKmh: hawker.performance.cruiseSpeedKmh,
      isHelicopter: false,
    });
    const planner = evaluateAircraftRoute({
      originQuery: "DEL",
      destinationQuery: "DWC",
      aircraft: hawker,
    });
    const hubCard = reconcileHubRouteMetrics(
      "VIDP",
      {
        destination: "Dubai Al Maktoum",
        iata: "DWC",
        distanceKm: 0,
        distanceNm: 0,
        flightTimeLabel: "",
        feasibility: "nonstop",
      },
      hawker
    );

    expect(planner.flightTimeLabel).toBe(direct.flightTimeLabel);
    expect(hubCard.flightTimeLabel).toBe(direct.flightTimeLabel);
    expect(planner.feasibility).toBe(direct.feasibility);
    expect(hubCard.feasibility).toBe(direct.feasibility);

    // Beyond-range sector must return fuel-stop on hub cards too (not reserve-dependent)
    const atr = getFleetAircraftBaselineBySlug("atr-72-600")!;
    const beyondHub = reconcileHubRouteMetrics(
      "VIDP",
      {
        destination: "Dubai Al Maktoum",
        iata: "DWC",
        distanceKm: 0,
        distanceNm: 0,
        flightTimeLabel: "",
        feasibility: "reserve-dependent",
      },
      atr
    );
    expect(beyondHub.feasibility).toBe("fuel-stop");
    expect(beyondHub.suggestedStops).toBeGreaterThanOrEqual(1);

    // Fixed-wing aircraft cannot land at a helipad
    const helipadCheck = evaluateAircraftRoute({
      originQuery: "DEL",
      destinationQuery: "KED",
      aircraft: hawker,
    });
    expect(helipadCheck.feasibility).toBe("custom-verify");
    expect(helipadCheck.headline.toLowerCase()).toContain("helipad");

    // Concierge uses matching block time & research mission fit
    const catalogue = getPublicAircraftCatalogue();
    const conciergeRes = evaluateConciergeTurn({
      input: "Delhi to Dubai 4 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    const topRec = conciergeRes.recommendations[0]!;
    expect(topRec.fitReasons.some((r) => r.startsWith("Mission fit:"))).toBe(true);
    expect(topRec.unknownFlags.some((u) => u.startsWith("Variant caveat:"))).toBe(true);
  });

  it("verifies integrated commercial exterior photos on disk and excludes military/cockpit/GFDL files", () => {
    const newSlugs = [
      "embraer-legacy-emb-135bj",
      "bombardier-challenger-350",
      "bell-407",
      "sikorsky-s-76d",
      "cessna-citation-cj2-plus",
      "hawker-850xp",
      "hawker-4000",
      "bombardier-global-6000",
      "atr-72-600",
      "airbus-a320-charter",
    ];

    for (const slug of newSlugs) {
      const rec = getFleetAircraftBaselineBySlug(slug)!;
      const refItem = rec.gallery.find((g) => g.url === `/media/v1/fleet/${slug}-ref.webp`);
      expect(refItem, `Missing ref gallery item on ${slug}`).toBeDefined();
      expect(refItem?.role).toBe("exterior");
      expect(refItem?.credit.length).toBeGreaterThan(0);
      expect(refItem?.license.length).toBeGreaterThan(0);
      expect(refItem?.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(refItem?.referenceLabel).toBeTruthy();

      expect(
        fs.existsSync(path.join(process.cwd(), "public/media/v1/fleet", `${slug}-ref.webp`))
      ).toBe(true);
      expect(
        fs.existsSync(path.join(process.cwd(), "public/media/v1/fleet", `${slug}-ref.avif`))
      ).toBe(true);
    }

    const fleetJson = fs.readFileSync(
      path.join(process.cwd(), "content/fleet-aircraft.json"),
      "utf8"
    );
    expect(fleetJson).not.toMatch(
      /F-RAFD|Baggage_compartment_A320|Hawker_4000_cockpit|Bombardier_Global_6000_N835GL_cockpit|Bangkok_Airways_ATR_72-600_cabin|INAER_-_Bell_407_Cockpit/i
    );
  });

  it("includes researched source/caveats and seats-vs-inventory wording in generated PDFs", () => {
    const atr = getPublicCatalogueAircraftBySlug("atr-72-600")!;
    const bytes = generateAircraftDossierPdfBytes(atr, {
      from: "New Delhi (DEL)",
      to: "Jaipur (JAI)",
      passengers: 60,
    });
    const text = new TextDecoder("latin1").decode(bytes);
    expect(text).toContain("Technical Reference, Mission Fit & Variant Caveats");
    expect(text).toContain("live operator fleet");
    expect(text).toContain("inventory, and tail availability are unconfirmed");
    expect(text).toContain("atr-aircraft.com");
  });

  it("blocks stale numbers, unit mismatches, internal editing notes, historical fleet counts, and guaranteed claims across catalogue, PDFs, and llms-full.txt", () => {
    const catalogue = getPublicAircraftCatalogue();
    const llmsFull = fs.readFileSync(
      path.join(process.cwd(), "public", "llms-full.txt"),
      "utf8"
    );

    const stalePatternsBySlug: Record<string, RegExp> = {
      "hawker-850xp": /\b(4,893|2,642|448\s*kt|830\s*km)\b/,
      "atr-72-600": /\b(1,370|740\s*nm|1,333)\b/,
      "airbus-a320-charter": /\b(6,100|3,300)\b/,
      "dassault-falcon-2000lx": /\b35\.1\b/,
      "embraer-legacy-emb-135bj": /\b830\s*km\b/,
      "bell-206l-4-longranger": /\b(112\s*kt|207\s*km)\b/,
      "mil-mi-172": /\b(230\s*km|124\s*kt)\b/,
    };

    for (const ac of catalogue) {
      // 1. Metric <-> Imperial cabin volume conversion within 5%
      if (ac.cabin.volumeM3) {
        const cuftMatch = ac.cabin.volumeLabelImperial.match(/([\d,.]+)\s*cu\s*ft/i);
        if (cuftMatch) {
          const cuft = Number(cuftMatch[1]!.replace(/,/g, ""));
          const expected = Math.round(ac.cabin.volumeM3 * 35.3147);
          expect(
            Math.abs(cuft - expected) / expected,
            `Cabin volume drift on ${ac.slug}: ${ac.cabin.volumeM3} m3 vs ${ac.cabin.volumeLabelImperial}`
          ).toBeLessThanOrEqual(0.05);
        }
      }

      // 2. Range nm <-> km conversion within 3 km (except dual ceo/neo maxRangeKm)
      if (ac.performance.maxRangeNm && ac.performance.maxRangeKm) {
        const expectedKm = Math.round(ac.performance.maxRangeNm * 1.852);
        expect(
          Math.abs(expectedKm - ac.performance.maxRangeKm),
          `Range unit drift on ${ac.slug}`
        ).toBeLessThanOrEqual(3);
      }

      // 3. Stale numbers absent from full baseline record & PDF
      const rawRec = getFleetAircraftBaselineBySlug(ac.slug)!;
      const serialized = JSON.stringify({
        summary: rawRec.summary,
        overview: rawRec.overview,
        idealMissions: rawRec.idealMissions,
        cabin: rawRec.cabin,
        performance: rawRec.performance,
        specifications: rawRec.specifications,
        bookingPdf: rawRec.bookingPdf,
        faqs: rawRec.faqs,
        seo: rawRec.seo,
        researchNote: rawRec.researchNote,
      });

      const staleRx = stalePatternsBySlug[ac.slug];
      if (staleRx) {
        expect(serialized, `Stale value on ${ac.slug}`).not.toMatch(staleRx);
        const pdfText = new TextDecoder("latin1").decode(
          generateAircraftDossierPdfBytes(ac)
        );
        expect(pdfText, `Stale value in PDF for ${ac.slug}`).not.toMatch(staleRx);
      }

      // 4. No internal editing notes or historical fleet quantities presented as current
      const noteText = JSON.stringify(ac.researchNote ?? {});
      expect(noteText).not.toMatch(
        /Use (?:LX|LR) data only|Do not (?:import|combine|infer|apply)|The catalogue's blended|17 SA365N|four grounded/i
      );

      // 5. No guaranteed landing or unconditioned non-stop promises
      expect(serialized).not.toMatch(
        /\b(can land on|flies non-stop|operates non-stop|without stopping for fuel)\b/i
      );
    }

    // 6. Verify regenerated llms-full.txt has reconciled Falcon/Hawker 850XP/ATR/A320 numbers
    expect(llmsFull).not.toContain("Hawker 850XP (/fleet/hawker-850xp)\nMidsize twin-engine business jet | Category: midsize-jet | Verification: dgca-permit-listed\nProven 8-passenger midsize jet featuring a 1.75 m near-stand-up cabin, 4,893 km");
    expect(llmsFull).not.toContain("1,370 km (740 nm)");
    expect(llmsFull).not.toContain("6,100 km (3,300 nm)");
  });

  it("enforces zero reused generic/cross-model exterior or flight photos (SHA-256) while preserving source assets on disk", () => {
    const catalogue = getPublicAircraftCatalogue();
    const seenHashes = new Map<string, { slug: string; url: string }>();

    for (const ac of catalogue) {
      for (const g of ac.gallery) {
        expect(
          isSuppressedGenericExteriorOrFlight(g.url, ac.slug, g.role),
          `Suppressed generic/cross-model image leaked on ${ac.slug}: ${g.url}`
        ).toBe(false);

        if (g.role === "exterior" || g.role === "flight") {
          const fullPath = path.join(process.cwd(), "public", g.url.replace(/^\//, ""));
          const hash = crypto
            .createHash("sha256")
            .update(fs.readFileSync(fullPath))
            .digest("hex");
          const prev = seenHashes.get(hash);
          if (prev && prev.slug !== ac.slug) {
            throw new Error(
              `Duplicate exterior/flight SHA-256 ${hash} between ${prev.slug} (${prev.url}) and ${ac.slug} (${g.url})`
            );
          }
          seenHashes.set(hash, { slug: ac.slug, url: g.url });
        }
      }
    }

    const pendingExteriorSlugs = new Set([
      "bell-206l-4-longranger",
      "airbus-as350-b3-ecureuil",
      "airbus-as365-n3-dauphin",
      "hal-dhruv-alh",
      "mil-mi-172",
    ]);

    for (const ac of catalogue) {
      const hero = getVerifiedExteriorHeroPhoto(ac);
      if (pendingExteriorSlugs.has(ac.slug)) {
        expect(hero, `Expected null exterior hero on ${ac.slug}`).toBeNull();
      } else {
        expect(hero, `Expected verified exterior hero on ${ac.slug}`).not.toBeNull();
      }
    }

    // Confirm original source assets were NOT deleted
    for (const rel of [
      "public/media/v1/helicopter-arrival.webp",
      "public/media/v1/sky-daylight.webp",
      "public/media/v1/falcon-2000-hero.webp",
      "public/media/v1/falcon-2000-parked.webp",
      "public/media/v1/hawker-4000-parked.webp",
      "public/media/v1/hawker-4000-low-angle.webp",
    ]) {
      expect(fs.existsSync(path.join(process.cwd(), rel)), `Deleted source asset: ${rel}`).toBe(
        true
      );
    }
  });
});
