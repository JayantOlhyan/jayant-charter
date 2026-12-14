import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";
import {
  estimateIndicativeSector,
  INDICATIVE_NONSTOP_RANGE_RATIO,
} from "@/lib/route-calculator";
import { detectSceneCommand, mergeTripWithInput } from "./parser";
import type {
  ConciergeRecommendation,
  ConciergeResponse,
  ConciergeTripState,
} from "./types";

const CONCIERGE_DISCLAIMER =
  "Illustrative guidance from bundled local reference specs only. No guaranteed aircraft availability, route feasibility, or pricing; licensed air carriers confirm everything in writing.";

interface EvaluateConciergeParams {
  input: string;
  previousTrip: ConciergeTripState;
  catalogue: PublicCatalogueAircraft[];
  currentAircraftSlug?: string | null;
}

export function evaluateConciergeTurn({
  input,
  previousTrip,
  catalogue,
  currentAircraftSlug = null,
}: EvaluateConciergeParams): ConciergeResponse {
  // 1. Check detail-page scene commands first
  const sceneCommand = detectSceneCommand(input, Boolean(currentAircraftSlug));
  if (sceneCommand && currentAircraftSlug) {
    return {
      outcome: "scene-command",
      reply: `Activating ${sceneCommand.label} on the aircraft studio stage.`,
      trip: previousTrip,
      recommendations: [],
      clarifyingQuestions: [],
      unknownFlags: [],
      rejectionSummary: [],
      sceneCommand,
      disclaimer: CONCIERGE_DISCLAIMER,
    };
  }

  // 2. Parse & merge into session trip state
  const {
    trip,
    isCorrection,
    ambiguousBareNumber,
    invalidPassengerReason,
    identicalEndpointLeg,
  } = mergeTripWithInput(previousTrip, input);

  if (invalidPassengerReason) {
    return {
      outcome: "clarify",
      reply: `${invalidPassengerReason} Please provide a valid passenger count so I can match suitable aircraft.`,
      trip,
      recommendations: [],
      clarifyingQuestions: [
        "How many passengers (1 or more, whole number) will be travelling?",
      ],
      unknownFlags: [],
      rejectionSummary: [],
      sceneCommand: null,
      disclaimer: CONCIERGE_DISCLAIMER,
    };
  }

  if (identicalEndpointLeg) {
    return {
      outcome: "clarify",
      reply: `Origin and destination on that leg both resolve to ${identicalEndpointLeg.from}. Please enter a distinct destination city or airport.`,
      trip,
      recommendations: [],
      clarifyingQuestions: [
        "Which distinct destination city or airport are you flying to? (For round-trips, write e.g. 'Delhi to Mumbai return'.)",
      ],
      unknownFlags: [],
      rejectionSummary: [],
      sceneCommand: null,
      disclaimer: CONCIERGE_DISCLAIMER,
    };
  }

  if (ambiguousBareNumber !== null) {
    return {
      outcome: "clarify",
      reply: `Could you clarify what ${ambiguousBareNumber} refers to before I update your matches?`,
      trip,
      recommendations: [],
      clarifyingQuestions: [
        `Did you mean ${ambiguousBareNumber} passengers or ${ambiguousBareNumber} bags?`,
      ],
      unknownFlags: [],
      rejectionSummary: [],
      sceneCommand: null,
      disclaimer: CONCIERGE_DISCLAIMER,
    };
  }

  // Determine longest known leg distance
  const legDistances = trip.legs
    .map((l) => l.distanceKm)
    .filter((d): d is number => typeof d === "number" && d > 0);
  const longestLegKm =
    legDistances.length > 0 ? Math.max(...legDistances) : null;

  const totalPax = trip.totalPassengers;
  const bags = trip.bags;

  const globalUnknownFlags: string[] = [];
  if (trip.unknownCities.length > 0) {
    globalUnknownFlags.push(
      `Unrecognized location(s) (${trip.unknownCities.join(", ")}): track distance and runway/helipad clearance require operator verification.`
    );
  }
  if (!trip.dateLabel) {
    globalUnknownFlags.push(
      "Travel date not specified; seasonal weather, slots, and aircraft positioning are unverified."
    );
  }

  // Check if we need clarification before scoring
  if (
    trip.legs.length === 0 &&
    totalPax === null &&
    !trip.preferences.helicopterOnly &&
    !trip.purpose
  ) {
    return {
      outcome: "clarify",
      reply:
        "Tell me your route (e.g. Delhi to Dubai or Jaipur shaadi), passenger count (including children), and any luggage or cabin preferences.",
      trip,
      recommendations: [],
      clarifyingQuestions: [
        "Which departure and destination cities or helipads are you planning?",
        "How many adults and children will travel, and roughly how many bags?",
      ],
      unknownFlags: globalUnknownFlags,
      rejectionSummary: [],
      sceneCommand: null,
      disclaimer: CONCIERGE_DISCLAIMER,
    };
  }

  // 3. Hard incompatibility filtering BEFORE preference scoring
  const rejectionReasons = new Map<string, number>();
  const addRejection = (reason: string) => {
    rejectionReasons.set(reason, (rejectionReasons.get(reason) ?? 0) + 1);
  };

  interface CandidateEval {
    aircraft: PublicCatalogueAircraft;
    fitReasons: string[];
    unknownFlags: string[];
    tradeoffs: string[];
    score: number;
  }

  const compatible: CandidateEval[] = [];

  for (const ac of catalogue) {
    // 3a. Seat capacity check
    if (totalPax !== null && ac.seating.maxSeatsNumeric < totalPax) {
      addRejection(
        `Seat capacity below ${totalPax} passengers (e.g. ${ac.seating.maxSeatsNumeric} max)`
      );
      continue;
    }

    // 3b. Airframe mode check
    if (trip.preferences.helicopterOnly && !ac.isHelicopter) {
      addRejection("Fixed-wing aircraft excluded for helicopter request");
      continue;
    }
    if (trip.preferences.fixedWingOnly && ac.isHelicopter) {
      addRejection("Helicopters excluded for private jet request");
      continue;
    }
    if (
      !trip.preferences.helicopterOnly &&
      longestLegKm !== null &&
      longestLegKm > 1100 &&
      ac.isHelicopter
    ) {
      addRejection("Helicopters excluded for long-sector fixed-wing routes");
      continue;
    }

    // 3c. Group charter boundary: >= 20 passengers should not recommend small 6-14 seat private jets
    if (
      totalPax !== null &&
      totalPax >= 20 &&
      ac.inquiryServiceKey === "private-jet"
    ) {
      addRejection("Private jets below 20-passenger group threshold");
      continue;
    }

    // 3d. Engine & hard cabin preferences
    if (trip.preferences.twinEngine && ac.engineCategory !== "twin-engine") {
      addRejection("Single-engine models excluded by twin-engine preference");
      continue;
    }
    if (
      trip.preferences.standUpCabin &&
      ac.cabin.heightM !== null &&
      ac.cabin.heightM < 1.75
    ) {
      addRejection("Non-stand-up cabins excluded");
      continue;
    }
    if (trip.preferences.enclosedLavatory) {
      const lav = ac.amenities.find((a) => a.key === "lavatory");
      if (lav?.status === "not-fitted") {
        addRejection("Aircraft without enclosed lavatory excluded");
        continue;
      }
    }
    if (trip.preferences.inFlightBaggage && !ac.baggage.inFlightAccessible) {
      addRejection("External-only baggage holds excluded");
      continue;
    }

    // 3e. Range compatibility check
    const maxRangeKm = ac.performance.maxRangeKm;
    const fitReasons: string[] = [];
    const unknownFlags: string[] = [];
    const tradeoffs: string[] = [];

    if (longestLegKm !== null && maxRangeKm !== null) {
      const sectorEstimate = estimateIndicativeSector({
        distanceKm: longestLegKm,
        maxRangeKm,
        cruiseSpeedKmh: ac.performance.cruiseSpeedKmh,
        isHelicopter: ac.isHelicopter,
      });

      if (ac.isHelicopter && longestLegKm > maxRangeKm * 1.15) {
        addRejection(
          `Helicopter range (~${maxRangeKm} km) below ${longestLegKm} km sector`
        );
        continue;
      }
      if (trip.preferences.nonstopPreferred && longestLegKm > maxRangeKm) {
        addRejection(
          `Published range (${maxRangeKm} km) below non-stop ${longestLegKm} km sector`
        );
        continue;
      }
      if (!ac.isHelicopter && longestLegKm > maxRangeKm * 1.6) {
        addRejection(
          `Published range (${maxRangeKm} km) requires multiple stops for ${longestLegKm} km sector`
        );
        continue;
      }

      const timeSuffix = sectorEstimate.flightTimeLabel
        ? ` | Est. ${sectorEstimate.flightTimeLabel}`
        : "";
      if (sectorEstimate.feasibility === "nonstop") {
        fitReasons.push(
          `Within published reference range (~${longestLegKm.toLocaleString("en-IN")} km great-circle vs ${ac.performance.rangeLabelMetric} max${timeSuffix}; operator confirms payload, winds & reserves)`
        );
      } else if (sectorEstimate.feasibility === "reserve-dependent") {
        fitReasons.push(
          `Near reference range (${ac.performance.rangeLabelMetric} max vs ~${longestLegKm.toLocaleString("en-IN")} km leg${timeSuffix})`
        );
        unknownFlags.push(
          "Sector uses >85% of published reference range; confirm payload, winds, and IFR reserves."
        );
      } else {
        tradeoffs.push(
          `Requires est. ${sectorEstimate.suggestedStops} technical fuel stop${sectorEstimate.suggestedStops > 1 ? "s" : ""} (~${longestLegKm.toLocaleString("en-IN")} km sector vs ${ac.performance.rangeLabelMetric} max range)`
        );
      }
    } else if (longestLegKm === null && trip.unknownCities.length > 0) {
      unknownFlags.push(
        "Destination distance unknown; operator will verify track range and runway/helipad clearance."
      );
    }

    // 3f. Baggage compatibility check
    if (bags === 0) {
      fitReasons.push("Confirmed 0 bags (no checked luggage)");
    } else if (bags !== null && bags > 0) {
      const vol = ac.baggage.volumeM3;
      if (vol !== null) {
        // Conservative threshold: < 0.08 m3 per bag is physically incompatible
        if (vol < bags * 0.08) {
          addRejection(
            `Baggage hold (${ac.baggage.volumeLabelMetric}) too small for ${bags} bags`
          );
          continue;
        }
        if (vol < bags * 0.18) {
          tradeoffs.push(
            `Tight baggage margin for ${bags} bags (${ac.baggage.volumeLabelMetric}); soft duffels advised.`
          );
        } else {
          fitReasons.push(
            `Suitable baggage hold (${ac.baggage.volumeLabelMetric}) for ${bags} bags`
          );
        }
      } else {
        unknownFlags.push(
          `Exact baggage volume is not published for ${ac.displayTitle}; confirm ${bags} bags with operator.`
        );
      }

      if (ac.baggage.weightLimitKg === null) {
        unknownFlags.push(
          "Baggage weight limit varies with passenger load and sector fuel; confirm per tail."
        );
      }
    }

    // Seats fit note (distinguish reference seats per aircraft from unknown operator inventory)
    if (totalPax !== null) {
      fitReasons.push(
        `Accommodates ${totalPax} passengers (${ac.seating.sellablePassengerRange} typical per aircraft; availability subject to operator confirmation)`
      );
    } else {
      fitReasons.push(
        `Typical reference cabin: ${ac.seating.sellablePassengerRange} (availability subject to operator confirmation)`
      );
    }

    if (ac.researchNote) {
      fitReasons.push(`Mission fit: ${ac.researchNote.missionFit}`);
      unknownFlags.push(`Variant caveat: ${ac.researchNote.variantCaveats}`);
    }

    if (ac.isHelicopter && ac.helicopterOps) {
      unknownFlags.push(
        "Helipad NOC, landing surface, and daylight/weather minimums must be verified per site by the licensed operator."
      );
    } else {
      unknownFlags.push(
        "Operates from licensed airports only (no helipad landings); runway and slot availability confirmed by operator."
      );
    }

    // 4. Preference Scoring (ONLY on compatible candidates)
    let score = 50;

    // Right-size capacity efficiency (avoid putting 4 pax in a 180-seat A320 unless needed)
    if (totalPax !== null) {
      const slack = ac.seating.maxSeatsNumeric - totalPax;
      score += Math.max(0, 24 - slack * 1.4);
    }

    // Range margin bonus
    if (longestLegKm !== null && maxRangeKm !== null) {
      if (longestLegKm <= maxRangeKm * INDICATIVE_NONSTOP_RANGE_RATIO) score += 20;
      else if (longestLegKm <= maxRangeKm) score += 10;
      else score -= 12;
    }

    // Cabin stand-up bonus on long sectors (> 1500 km)
    if (longestLegKm !== null && longestLegKm > 1500) {
      if (ac.cabin.standUpFitCategory === "full-stand-up") score += 14;
    }

    // Baggage comfort bonus
    if (bags !== null && ac.baggage.volumeM3 !== null) {
      if (ac.baggage.volumeM3 >= bags * 0.25) score += 10;
    }

    // Purpose matching
    if (trip.purpose === "wedding" && ac.isHelicopter) {
      if (ac.engineCategory === "twin-engine") score += 16;
      else score += 6;
    }
    if (trip.purpose === "vip-political" && ac.engineCategory === "twin-engine") {
      score += 14;
    }
    if (trip.purpose === "business" && !ac.isHelicopter) {
      if (ac.cabin.standUpFitCategory === "full-stand-up") score += 8;
    }

    // Budget tier preference
    if (trip.preferences.budgetTier === "value") {
      if (
        ac.category === "light-jet" ||
        ac.category === "turboprop" ||
        ac.category === "single-engine-helicopter" ||
        ac.category === "midsize-jet"
      ) {
        score += 12;
      }
    } else if (trip.preferences.budgetTier === "flagship") {
      if (
        ac.category === "ultra-long-range" ||
        ac.category === "business-jet" ||
        ac.slug === "leonardo-aw139"
      ) {
        score += 12;
      }
    }

    // Priority reference tie-break
    if (ac.isPriority) score += 6;

    compatible.push({
      aircraft: ac,
      fitReasons,
      unknownFlags: [...new Set([...unknownFlags, ...globalUnknownFlags])],
      tradeoffs,
      score,
    });
  }

  compatible.sort((a, b) => b.score - a.score);
  const topMatches: ConciergeRecommendation[] = compatible
    .slice(0, 3)
    .map((c) => ({
      slug: c.aircraft.slug,
      id: c.aircraft.id,
      displayTitle: c.aircraft.displayTitle,
      classification: c.aircraft.classification,
      inquiryServiceKey: c.aircraft.inquiryServiceKey,
      score: Math.round(c.score),
      fitReasons: c.fitReasons,
      unknownFlags: c.unknownFlags,
      tradeoffs: c.tradeoffs,
    }));

  const rejectionSummary = Array.from(rejectionReasons.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([reason, count]) => `${reason} (${count} models)`);

  // Determine outcome
  if (topMatches.length === 0) {
    return {
      outcome: "no-match",
      reply:
        "No single catalogued aircraft meets all of those constraints simultaneously. Review the exclusions below or carry your trip brief to Jayant for multi-aircraft or custom operator sourcing.",
      trip,
      recommendations: [],
      clarifyingQuestions: [
        "Would you like to relax non-stop range, luggage count, or split across two aircraft?",
      ],
      unknownFlags: globalUnknownFlags,
      rejectionSummary,
      sceneCommand: null,
      disclaimer: CONCIERGE_DISCLAIMER,
    };
  }

  const isGroup =
    totalPax !== null &&
    totalPax >= 20 &&
    topMatches.some((m) => m.inquiryServiceKey === "group-charter");

  const prefix = isCorrection ? "Updated your trip summary. " : "";
  const reply = isGroup
    ? `${prefix}For ${totalPax} passengers, group charter airliners are required rather than executive jets. Here are ${topMatches.length} matching reference options.`
    : `${prefix}Matched ${topMatches.length} compatible reference option${topMatches.length > 1 ? "s" : ""} after filtering out incompatible seat, range, or luggage profiles.`;

  return {
    outcome: isGroup ? "group-charter" : "matches",
    reply,
    trip,
    recommendations: topMatches,
    clarifyingQuestions:
      !trip.dateLabel || trip.legs.length === 0
        ? [
            ...(trip.legs.length === 0
              ? ["Which departure and arrival cities should we verify?"]
              : []),
            ...(!trip.dateLabel
              ? ["What departure date or window are you considering?"]
              : []),
          ]
        : [],
    unknownFlags: globalUnknownFlags,
    rejectionSummary,
    sceneCommand: null,
    disclaimer: CONCIERGE_DISCLAIMER,
  };
}
