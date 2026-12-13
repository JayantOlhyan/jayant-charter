import { describe, expect, it } from "vitest";
import {
  getFleetAircraftBaselineBySlug,
  getPublicAircraftCatalogue,
  getPublicCatalogueAircraftBySlug,
} from "@/content/repository";
import { createEmptyTripState } from "@/lib/concierge/parser";
import { evaluateConciergeTurn } from "@/lib/concierge/engine";
import { generateAircraftDossierPdfBytes } from "@/lib/aircraft-pdf";
import { evaluateAircraftRoute } from "@/lib/route-calculator";

const catalogue = getPublicAircraftCatalogue();

describe("QA Pass 2 — Reproduced Regressions", () => {
  it("clears inconsistent adults/children split on total correction and clarifies bare ambiguous numbers", () => {
    const turn1 = evaluateConciergeTurn({
      input: "Delhi to Mumbai for 4 adults and 2 children",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(turn1.trip.adults).toBe(4);
    expect(turn1.trip.children).toBe(2);
    expect(turn1.trip.totalPassengers).toBe(6);

    // When only passengers exist, "actually make it 8" updates totalPassengers to 8 and clears stale 4+2 split
    const turn2 = evaluateConciergeTurn({
      input: "actually make it 8",
      previousTrip: turn1.trip,
      catalogue,
    });
    expect(turn2.trip.totalPassengers).toBe(8);
    expect(turn2.trip.adults).toBeNull();
    expect(turn2.trip.children).toBeNull();

    // When BOTH passengers and bags exist, bare "actually make it 8" must clarify before recommending
    const withBags = evaluateConciergeTurn({
      input: "Delhi to Mumbai for 6 passengers and 5 bags",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    const ambiguous = evaluateConciergeTurn({
      input: "actually make it 8",
      previousTrip: withBags.trip,
      catalogue,
    });
    expect(ambiguous.outcome).toBe("clarify");
    expect(ambiguous.recommendations).toHaveLength(0);
    expect(ambiguous.clarifyingQuestions[0]).toMatch(/8 passengers or 8 bags/i);
  });

  it("normalizes Devanagari numerals and Hindi city aliases without retaining stale 22 pax or polluting destination", () => {
    const turn1 = evaluateConciergeTurn({
      input: "Delhi se Goa 22 log",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(turn1.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
    expect(turn1.trip.legs[0]?.toAirport?.iata).toBe("GOI");
    expect(turn1.trip.unknownCities).toEqual([]);
    expect(turn1.trip.totalPassengers).toBe(22);
    expect(turn1.outcome).toBe("group-charter");

    const turn2 = evaluateConciergeTurn({
      input: "दिल्ली से मुंबई ६ यात्री",
      previousTrip: turn1.trip,
      catalogue,
    });
    expect(turn2.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
    expect(turn2.trip.legs[0]?.toAirport?.iata).toBe("BOM");
    expect(turn2.trip.unknownCities).toEqual([]);
    expect(turn2.trip.totalPassengers).toBe(6);
    expect(turn2.outcome).toBe("matches");
  });

  it("distinguishes '3 bags' data input from 'show baggage' scene command on detail pages", () => {
    const bagsTurn = evaluateConciergeTurn({
      input: "3 bags",
      previousTrip: createEmptyTripState(),
      catalogue,
      currentAircraftSlug: "hawker-4000",
    });
    expect(bagsTurn.outcome).not.toBe("scene-command");
    expect(bagsTurn.sceneCommand).toBeNull();
    expect(bagsTurn.trip.bags).toBe(3);

    const cmdTurn = evaluateConciergeTurn({
      input: "show baggage",
      previousTrip: bagsTurn.trip,
      catalogue,
      currentAircraftSlug: "hawker-4000",
    });
    expect(cmdTurn.outcome).toBe("scene-command");
    expect(cmdTurn.sceneCommand).toEqual({
      scene: "cutaway",
      focus: "baggage",
      label: "Cabin cutaway · Baggage",
    });
  });

  it("uses indicative route estimates, reconciles DEL-XSP, and removes GLB/admin/GST jargon from catalogue & PDF", async () => {
    const hawkerRaw = getFleetAircraftBaselineBySlug("hawker-4000")!;
    const routeEval = evaluateAircraftRoute({
      originQuery: "New Delhi (DEL)",
      destinationQuery: "Singapore Seletar (XSP)",
      aircraft: hawkerRaw,
    });
    expect(routeEval.distanceKm).toBe(4144);
    expect(routeEval.distanceNm).toBe(2238);
    expect(routeEval.detail).not.toMatch(/comfortable IFR/i);
    expect(routeEval.headline).toMatch(/indicative/i);

    const routeCalc = (await import("@/lib/route-calculator")) as {
      reconcileHubRouteMetrics?: (
        hubCode: string,
        route: (typeof hawkerRaw.hubRoutes)[number]["routes"][number],
        aircraft: typeof hawkerRaw
      ) => { distanceKm: number; distanceNm: number; flightTimeLabel: string };
    };
    expect(typeof routeCalc.reconcileHubRouteMetrics).toBe("function");
    const vidpXsp = hawkerRaw.hubRoutes
      .find((h) => h.hubCode === "VIDP")!
      .routes.find((r) => r.iata === "XSP")!;
    const reconciled = routeCalc.reconcileHubRouteMetrics!(
      "VIDP",
      vidpXsp,
      hawkerRaw
    );
    expect(reconciled.distanceKm).toBe(routeEval.distanceKm);
    expect(reconciled.distanceNm).toBe(routeEval.distanceNm);
    expect(reconciled.flightTimeLabel).toBe(routeEval.flightTimeLabel);

    const hawkerPub = getPublicCatalogueAircraftBySlug("hawker-4000")!;
    expect(hawkerPub.assets3d.approximationLabel).not.toMatch(/\bGLB\b/);
    const pdfText = new TextDecoder("latin1").decode(
      generateAircraftDossierPdfBytes(hawkerPub)
    );
    expect(pdfText).not.toMatch(/4150 km/);
    expect(pdfText).not.toMatch(/\bGLB\b/);
    expect(pdfText).not.toMatch(/\/admin\/fleet|\/pdfs\/fleet|18% GST/);
  });

  it("maps visually validated detailed GLB for AW139 while preserving Hawker 4000 and Falcon 2000", () => {
    const aw139 = getPublicCatalogueAircraftBySlug("leonardo-aw139")!;
    const hawker = getPublicCatalogueAircraftBySlug("hawker-4000")!;
    const falcon = getPublicCatalogueAircraftBySlug("dassault-falcon-2000lx")!;

    expect(aw139.assets3d.mode).toBe("real-glb-with-cutaway");
    expect(aw139.assets3d.desktopGlbUrl).toBe("/models/v1/detailed/aw139.glb");
    expect(hawker.assets3d.desktopGlbUrl).toBe(
      "/models/v1/hawker-4000-flight-desktop.glb"
    );
    expect(falcon.assets3d.desktopGlbUrl).toBe(
      "/models/v1/falcon-2000-flight-desktop.glb"
    );
  });
});
