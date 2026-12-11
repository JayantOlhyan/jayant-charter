import { describe, expect, it } from "vitest";
import { getFleetAircraftBaselineBySlug } from "@/content/repository";
import {
  calculateGreatCircleKm,
  evaluateAircraftRoute,
  findCharterAirport,
} from "@/lib/route-calculator";

describe("Charter Route Feasibility Calculator", () => {
  it("resolves airports by IATA code, city name, or formatted label", () => {
    expect(findCharterAirport("DEL")?.city).toBe("New Delhi");
    expect(findCharterAirport("Mumbai (BOM)")?.icao).toBe("VABB");
    expect(findCharterAirport("London Farnborough")?.iata).toBe("FAB");
    expect(findCharterAirport("Unknown Private Helipad")).toBeUndefined();
  });

  it("computes accurate great-circle distance between Delhi and Mumbai", () => {
    const del = findCharterAirport("DEL")!;
    const bom = findCharterAirport("BOM")!;
    const km = calculateGreatCircleKm(del.lat, del.lng, bom.lat, bom.lng);
    expect(km).toBeGreaterThan(1100);
    expect(km).toBeLessThan(1200);
  });

  it("classifies nonstop, reserve-dependent, fuel-stop, and custom-verify sectors accurately", () => {
    const cj2 = getFleetAircraftBaselineBySlug("cessna-citation-cj2-plus")!;
    const global6000 = getFleetAircraftBaselineBySlug("bombardier-global-6000")!;

    // CJ2+ (2,987 km max): DEL -> BOM (~1,137 km) => nonstop
    const nonstop = evaluateAircraftRoute({
      originQuery: "New Delhi (DEL)",
      destinationQuery: "Mumbai (BOM)",
      aircraft: cj2,
    });
    expect(nonstop.feasibility).toBe("nonstop");
    expect(nonstop.distanceKm).toBeGreaterThan(1100);
    expect(nonstop.flightTimeLabel).toBeTruthy();

    // CJ2+ (2,987 km max): BLR -> DWC (~2,690 km) => reserve-dependent (>82% and <=100%)
    const reserve = evaluateAircraftRoute({
      originQuery: "Bengaluru (BLR)",
      destinationQuery: "Dubai Al Maktoum (DWC)",
      aircraft: cj2,
    });
    expect(reserve.feasibility).toBe("reserve-dependent");

    // CJ2+ (2,987 km max): DEL -> FAB (~6,720 km) => fuel-stop
    const fuelStop = evaluateAircraftRoute({
      originQuery: "DEL",
      destinationQuery: "FAB",
      aircraft: cj2,
    });
    expect(fuelStop.feasibility).toBe("fuel-stop");
    expect(fuelStop.suggestedStops).toBeGreaterThanOrEqual(1);

    // Global 6000 (11,112 km max): DEL -> FAB (~6,720 km) => nonstop
    const globalNonstop = evaluateAircraftRoute({
      originQuery: "DEL",
      destinationQuery: "FAB",
      aircraft: global6000,
    });
    expect(globalNonstop.feasibility).toBe("nonstop");

    // Custom unlisted destination => custom-verify
    const custom = evaluateAircraftRoute({
      originQuery: "New Delhi (DEL)",
      destinationQuery: "Private Estate Helipad",
      aircraft: cj2,
    });
    expect(custom.feasibility).toBe("custom-verify");
  });
});
