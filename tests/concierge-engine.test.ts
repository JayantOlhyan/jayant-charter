import { describe, expect, it, vi } from "vitest";
import { getPublicAircraftCatalogue } from "@/content/repository";
import { createEmptyTripState } from "@/lib/concierge/parser";
import { evaluateConciergeTurn } from "@/lib/concierge/engine";

const catalogue = getPublicAircraftCatalogue();

describe("Jayant Concierge Offline Decision Engine", () => {
  it("handles Delhi-Dubai 8 adults + 2 children and 10 bags with zero incompatible recommendations", () => {
    const res = evaluateConciergeTurn({
      input: "Delhi to Dubai, 8 adults + 2 children, 10 bags",
      previousTrip: createEmptyTripState(),
      catalogue,
    });

    expect(res.outcome).toBe("matches");
    expect(res.trip.adults).toBe(8);
    expect(res.trip.children).toBe(2);
    expect(res.trip.totalPassengers).toBe(10);
    expect(res.trip.bags).toBe(10);
    expect(res.trip.legs).toHaveLength(1);
    expect(res.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
    expect(res.trip.legs[0]?.toAirport?.iata).toBe("DWC");
    expect(res.recommendations.length).toBeGreaterThan(0);
    expect(res.recommendations.length).toBeLessThanOrEqual(3);

    // Falcon 2000LX has 9 max seats, so it must NOT be recommended for 10 pax
    expect(
      res.recommendations.some((r) => r.slug === "dassault-falcon-2000lx")
    ).toBe(false);

    // All recommended aircraft must have >= 10 seats
    for (const rec of res.recommendations) {
      const ac = catalogue.find((a) => a.slug === rec.slug)!;
      expect(ac.seating.maxSeatsNumeric).toBeGreaterThanOrEqual(10);
    }
  });

  it("escalates 22 passengers to group charter and never recommends midsize jets", () => {
    const res = evaluateConciergeTurn({
      input: "Mumbai to Goa for 22 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });

    expect(res.outcome).toBe("group-charter");
    expect(res.trip.totalPassengers).toBe(22);
    expect(res.recommendations.length).toBeGreaterThan(0);
    expect(
      res.recommendations.every(
        (r) =>
          r.slug !== "hawker-4000" &&
          r.slug !== "dassault-falcon-2000lx"
      )
    ).toBe(true);
    expect(
      res.recommendations.some((r) => r.inquiryServiceKey === "group-charter")
    ).toBe(true);
  });

  it("parses Hinglish wedding helicopter query and flags helipad requirements", () => {
    const res = evaluateConciergeTurn({
      input: "Jaipur shaadi ke liye 5 log helicopter chahiye",
      previousTrip: createEmptyTripState(),
      catalogue,
    });

    expect(res.outcome).toBe("matches");
    expect(res.trip.purpose).toBe("wedding");
    expect(res.trip.totalPassengers).toBe(5);
    expect(res.trip.preferences.helicopterOnly).toBe(true);
    expect(res.recommendations.length).toBeGreaterThan(0);
    for (const rec of res.recommendations) {
      expect(rec.inquiryServiceKey).toBe("helicopter");
      expect(
        rec.unknownFlags.some((f) => /helipad|noc/i.test(f))
      ).toBe(true);
    }
  });

  it("supports Hindi Devanagari city aliases and multi-leg itineraries", () => {
    const hindiRes = evaluateConciergeTurn({
      input: "दिल्ली से मुंबई 6 log",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(hindiRes.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
    expect(hindiRes.trip.legs[0]?.toAirport?.iata).toBe("BOM");
    expect(hindiRes.trip.totalPassengers).toBe(6);

    const multiLeg = evaluateConciergeTurn({
      input: "Delhi to Jaipur to Udaipur to Mumbai for 7 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(multiLeg.trip.tripType).toBe("multi-stop");
    expect(multiLeg.trip.legs).toHaveLength(3);
    expect(multiLeg.trip.legs.map((l) => l.toAirport?.iata)).toEqual([
      "JAI",
      "UDR",
      "BOM",
    ]);
  });

  it("flags unknown routes for operator review without fabricating distance", () => {
    const res = evaluateConciergeTurn({
      input: "Delhi to Kumbhalgarh Fort for 4 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });

    expect(res.trip.unknownCities).toContain("Kumbhalgarh Fort");
    expect(res.trip.legs[0]?.distanceKm).toBeNull();
    expect(
      res.unknownFlags.some((f) => f.includes("Kumbhalgarh Fort"))
    ).toBe(true);
  });

  it("preserves session memory across corrections", () => {
    const turn1 = evaluateConciergeTurn({
      input: "Delhi to Dubai, 8 adults + 2 children, 10 bags",
      previousTrip: createEmptyTripState(),
      catalogue,
    });

    const turn2 = evaluateConciergeTurn({
      input: "Actually make it 6 passengers and 5 bags",
      previousTrip: turn1.trip,
      catalogue,
    });

    expect(turn2.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
    expect(turn2.trip.legs[0]?.toAirport?.iata).toBe("DWC");
    expect(turn2.trip.totalPassengers).toBe(6);
    expect(turn2.trip.bags).toBe(5);
    expect(
      turn2.recommendations.some((r) => r.slug === "dassault-falcon-2000lx")
    ).toBe(true);
  });

  it("returns honest no-match when constraints are impossible", () => {
    const heliLondon = evaluateConciergeTurn({
      input: "Nonstop helicopter from Delhi to London for 4 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(heliLondon.outcome).toBe("no-match");
    expect(heliLondon.recommendations).toHaveLength(0);
    expect(heliLondon.rejectionSummary.length).toBeGreaterThan(0);

    const hugeGroup = evaluateConciergeTurn({
      input: "Delhi to Mumbai for 350 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(hugeGroup.outcome).toBe("no-match");
    expect(hugeGroup.recommendations).toHaveLength(0);
  });

  it("activates detail-page scene commands and executes 100% offline with zero fetch calls", () => {
    const fetchSpy = vi.fn(() => {
      throw new Error("Network call forbidden in offline Concierge");
    });
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    try {
      const seatCmd = evaluateConciergeTurn({
        input: "show seating",
        previousTrip: createEmptyTripState(),
        catalogue,
        currentAircraftSlug: "hawker-4000",
      });
      expect(seatCmd.outcome).toBe("scene-command");
      expect(seatCmd.sceneCommand).toEqual({
        scene: "cutaway",
        focus: "seating",
        label: "Cabin cutaway · Seating",
      });

      const bagCmd = evaluateConciergeTurn({
        input: "baggage dikhao",
        previousTrip: createEmptyTripState(),
        catalogue,
        currentAircraftSlug: "hawker-4000",
      });
      expect(bagCmd.outcome).toBe("scene-command");
      expect(bagCmd.sceneCommand?.focus).toBe("baggage");

      const rangeCmd = evaluateConciergeTurn({
        input: "show range",
        previousTrip: createEmptyTripState(),
        catalogue,
        currentAircraftSlug: "leonardo-aw139",
      });
      expect(rangeCmd.outcome).toBe("scene-command");
      expect(rangeCmd.sceneCommand?.scene).toBe("flight");

      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
