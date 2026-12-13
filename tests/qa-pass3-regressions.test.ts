import { describe, expect, it } from "vitest";
import { getPublicAircraftCatalogue } from "@/content/repository";
import { createEmptyTripState } from "@/lib/concierge/parser";
import { evaluateConciergeTurn } from "@/lib/concierge/engine";

const catalogue = getPublicAircraftCatalogue();

describe("QA Pass 3 — Reproduced Concierge Regressions", () => {
  it("clears bags to 0 on 'no bags' / 'zero bags' both globally and on hawker-4000 without triggering cutaway", () => {
    for (const slug of [null, "hawker-4000"]) {
      const turn1 = evaluateConciergeTurn({
        input: "Delhi to Mumbai 6 passengers 3 bags",
        previousTrip: createEmptyTripState(),
        catalogue,
        currentAircraftSlug: slug,
      });
      expect(turn1.trip.bags).toBe(3);
      expect(turn1.recommendations.length).toBeGreaterThan(0);

      const turn2 = evaluateConciergeTurn({
        input: "no bags",
        previousTrip: turn1.trip,
        catalogue,
        currentAircraftSlug: slug,
      });
      expect(turn2.outcome).toBe("matches");
      expect(turn2.sceneCommand).toBeNull();
      expect(turn2.trip.bags).toBe(0);
      expect(JSON.stringify(turn2.recommendations)).not.toContain("3 bags");
    }
  });

  it("rejects zero, negative, and fractional passenger counts with clarification and zero stale matches, then recovers", () => {
    for (const slug of [null, "hawker-4000"]) {
      const base = evaluateConciergeTurn({
        input: "Delhi to Mumbai 6 passengers 3 bags",
        previousTrip: createEmptyTripState(),
        catalogue,
        currentAircraftSlug: slug,
      });
      expect(base.trip.totalPassengers).toBe(6);

      for (const badInput of [
        "0 passengers",
        "-2 passengers",
        "2.5 passengers",
        "0 adults and 0 children",
      ]) {
        const invalidRes = evaluateConciergeTurn({
          input: badInput,
          previousTrip: base.trip,
          catalogue,
          currentAircraftSlug: slug,
        });
        expect(invalidRes.outcome).toBe("clarify");
        expect(invalidRes.recommendations).toEqual([]);
        expect(invalidRes.trip.totalPassengers).toBeNull();
      }

      // Recovery after invalid input
      const recovered = evaluateConciergeTurn({
        input: "4 passengers",
        previousTrip: { ...base.trip, totalPassengers: null, adults: null, children: null },
        catalogue,
        currentAircraftSlug: slug,
      });
      expect(recovered.outcome).toBe("matches");
      expect(recovered.trip.totalPassengers).toBe(4);
      expect(recovered.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
      expect(recovered.trip.legs[0]?.toAirport?.iata).toBe("BOM");
      expect(recovered.recommendations.length).toBeGreaterThan(0);
    }
  });

  it("rejects identical endpoints after alias resolution per leg while allowing valid returns", () => {
    for (const badRoute of [
      "Delhi to Delhi 4 passengers",
      "New Delhi to Dilli 4 passengers",
      "Mumbai to Bombay 4 passengers",
      "दिल्ली से Delhi 4 passengers",
      "Delhi to Mumbai to Mumbai to Goa 4 passengers",
    ]) {
      const res = evaluateConciergeTurn({
        input: badRoute,
        previousTrip: createEmptyTripState(),
        catalogue,
      });
      expect(res.outcome).toBe("clarify");
      expect(res.recommendations).toEqual([]);
      expect(res.trip.legs).toEqual([]);
    }

    // Recovery after invalid route preserves 4 passengers
    const invalidTurn = evaluateConciergeTurn({
      input: "Delhi to Delhi 4 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    const recoveredRoute = evaluateConciergeTurn({
      input: "Delhi to Jaipur",
      previousTrip: invalidTurn.trip,
      catalogue,
    });
    expect(recoveredRoute.outcome).toBe("matches");
    expect(recoveredRoute.trip.totalPassengers).toBe(4);
    expect(recoveredRoute.trip.legs[0]?.toAirport?.iata).toBe("JAI");

    // Valid return itineraries MUST succeed
    const returnKeyword = evaluateConciergeTurn({
      input: "Delhi to Mumbai return 4 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(returnKeyword.outcome).toBe("matches");
    expect(returnKeyword.trip.tripType).toBe("return");
    expect(returnKeyword.trip.legs[0]?.fromAirport?.iata).toBe("DEL");
    expect(returnKeyword.trip.legs[0]?.toAirport?.iata).toBe("BOM");
    expect(returnKeyword.trip.unknownCities).toEqual([]);

    const roundTrip = evaluateConciergeTurn({
      input: "Delhi to Mumbai to Delhi 4 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(roundTrip.outcome).toBe("matches");
    expect(roundTrip.trip.legs).toHaveLength(2);
    expect(roundTrip.trip.legs[0]?.toAirport?.iata).toBe("BOM");
    expect(roundTrip.trip.legs[1]?.toAirport?.iata).toBe("DEL");
    expect(roundTrip.recommendations.length).toBeGreaterThan(0);
  });

  it("handles group capacity (22 passengers) and recovery after invalid passenger input", () => {
    const groupTurn = evaluateConciergeTurn({
      input: "Delhi to Mumbai 22 passengers",
      previousTrip: createEmptyTripState(),
      catalogue,
    });
    expect(groupTurn.outcome).toBe("group-charter");
    for (const rec of groupTurn.recommendations) {
      const ac = catalogue.find((a) => a.slug === rec.slug)!;
      expect(ac.seating.maxSeatsNumeric).toBeGreaterThanOrEqual(22);
    }

    const badTurn = evaluateConciergeTurn({
      input: "0 passengers",
      previousTrip: groupTurn.trip,
      catalogue,
    });
    expect(badTurn.outcome).toBe("clarify");
    expect(badTurn.recommendations).toEqual([]);

    const recoveredGroup = evaluateConciergeTurn({
      input: "22 passengers",
      previousTrip: badTurn.trip,
      catalogue,
    });
    expect(recoveredGroup.outcome).toBe("group-charter");
    expect(recoveredGroup.recommendations.length).toBeGreaterThan(0);
  });
});
