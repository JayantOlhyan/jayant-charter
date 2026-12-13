import {
  estimateLegDistanceKm,
  normalizeIndicNumerals,
  resolveCityQuery,
} from "./cities";
import type {
  ConciergeLeg,
  ConciergePurpose,
  ConciergeSceneCommand,
  ConciergeTripState,
} from "./types";

export function createEmptyTripState(): ConciergeTripState {
  return {
    legs: [],
    tripType: "one-way",
    dateLabel: null,
    returnDateLabel: null,
    adults: null,
    children: null,
    totalPassengers: null,
    bags: null,
    purpose: null,
    preferences: {
      helicopterOnly: false,
      fixedWingOnly: false,
      twinEngine: false,
      standUpCabin: false,
      enclosedLavatory: false,
      nonstopPreferred: false,
      inFlightBaggage: false,
      budgetTier: null,
      budgetNote: null,
    },
    unknownCities: [],
    notes: [],
  };
}

export function detectSceneCommand(
  input: string,
  hasCurrentAircraft: boolean
): ConciergeSceneCommand | null {
  const clean = normalizeIndicNumerals(input).trim().toLowerCase();
  if (!clean) return null;

  // Never treat numeric quantities, routes, zero-luggage statements, or trip corrections as scene commands
  if (
    /\d/.test(clean) ||
    /\b(?:to|se)\b|से|->/.test(clean) ||
    /\b(no|zero|without|remove|clear|nahi)\b|नहीं/.test(clean) ||
    /\b(actually|make it|change|instead|passengers?|pax|log|adults?|children|kids?)\b|लोग|यात्री/.test(
      clean
    )
  ) {
    return null;
  }

  const explicitShow =
    /\b(show|open|view|switch|go to|inspect|dikhao|dikhaye|batao)\b|दिखाओ|खोलो/.test(
      clean
    );
  const pureCommandPhrase =
    hasCurrentAircraft &&
    /^(?:cabin\s+)?(?:seat|seating|seats|seat\s*map|cabin\s*layout|floorplan|सीट|baggage|baggage\s*bay|luggage|amenities|lavatory|galley|range|range\s*map|flight\s*view|side\s*view|profile|exterior|cutaway|reassemble)$/.test(
      clean
    );

  if (!explicitShow && !pureCommandPhrase) return null;

  if (/\b(seat|seating|seats|cabin layout|floorplan)\b|सीट/.test(clean)) {
    return { scene: "cutaway", focus: "seating", label: "Cabin cutaway · Seating" };
  }
  if (/\b(bag|bags|baggage|luggage|suitcase|hold)\b|सामान/.test(clean)) {
    return { scene: "cutaway", focus: "baggage", label: "Cabin cutaway · Baggage" };
  }
  if (/\b(amenity|amenities|lavatory|washroom|toilet|galley|wifi)\b/.test(clean)) {
    return { scene: "cutaway", focus: "amenities", label: "Cabin cutaway · Amenities" };
  }
  if (/\b(range|map|flight view|radius|reach)\b|रेंज/.test(clean)) {
    return { scene: "flight", label: "Flight view & local range map" };
  }
  if (/\b(side view|profile|broadside|side)\b/.test(clean)) {
    return { scene: "profile", label: "Side profile view" };
  }
  if (/\b(reassemble|close cabin|assemble|departure)\b/.test(clean)) {
    return { scene: "reassembly", label: "Reassembled exterior" };
  }
  if (/\b(exterior|3d|three quarter|studio)\b/.test(clean)) {
    return { scene: "exterior", label: "3/4 studio exterior" };
  }

  return null;
}

function parsePassengers(text: string): {
  adults: number | null;
  children: number | null;
  total: number | null;
  explicitTotalOnly: boolean;
} {
  const lower = normalizeIndicNumerals(text).toLowerCase();
  const adultMatch = lower.match(
    /(\d{1,3})\s*(?:adults?|adult|bade|बड़े|grown[\s-]*ups?)/i
  );
  const childMatch = lower.match(
    /(\d{1,3})\s*(?:children|child|kids?|kid|bacche|बच्चे)/i
  );

  if (adultMatch || childMatch) {
    const adults = adultMatch ? Number(adultMatch[1]) : null;
    const children = childMatch ? Number(childMatch[1]) : null;
    const total = (adults ?? 0) + (children ?? 0);
    return {
      adults,
      children,
      total: total > 0 ? total : null,
      explicitTotalOnly: false,
    };
  }

  const totalMatch = lower.match(
    /(?:for|of|with|around|approx|make it|update to|change to)?\s*(\d{1,3})\s*(?:passengers?|pax|people|persons?|guests?|travellers?|travelers?|log|लोग|यात्री|seats?|seater)/i
  );
  if (totalMatch?.[1]) {
    const n = Number(totalMatch[1]);
    if (n > 0 && n <= 500) {
      return {
        adults: null,
        children: null,
        total: n,
        explicitTotalOnly: true,
      };
    }
  }

  return {
    adults: null,
    children: null,
    total: null,
    explicitTotalOnly: false,
  };
}

function detectInvalidPassengerInput(
  normalizedText: string,
  previous: ConciergeTripState
): string | null {
  const lower = normalizedText.toLowerCase();

  // Negative passenger count (e.g. "-2 passengers", "make it -3")
  if (
    /(?:^|[\s,(])-\s*\d+(?:\.\d+)?\s*(?:passengers?|pax|people|persons?|guests?|travellers?|travelers?|log|लोग|यात्री|adults?|children|kids?|bade|bacche|seats?|seater)\b/i.test(
      lower
    ) ||
    /(?:make it|change to|update to|actually)\s*-\s*\d+(?:\.\d+)?\s*$/i.test(
      lower
    )
  ) {
    return "Passenger count cannot be negative.";
  }

  // Fractional passenger count (e.g. "2.5 passengers", "make it 1.5")
  if (
    /\d+\.\d+\s*(?:passengers?|pax|people|persons?|guests?|travellers?|travelers?|log|लोग|यात्री|adults?|children|kids?|bade|bacche|seats?|seater)\b/i.test(
      lower
    ) ||
    /(?:make it|change to|update to|actually)\s*\d+\.\d+\s*$/i.test(lower)
  ) {
    return "Passenger count must be a whole number.";
  }

  // Explicit zero total passengers (e.g. "0 passengers", "no passengers", "zero pax")
  if (
    /(?:^|[\s,(])(?:0|zero|no)\s*(?:passengers?|pax|people|persons?|guests?|travellers?|travelers?|log|लोग|यात्री|seats?|seater)\b/i.test(
      lower
    ) ||
    (previous.totalPassengers !== null &&
      /(?:make it|change to|update to|actually)\s*(?:0|zero)\s*$/i.test(lower))
  ) {
    return "Passenger count must be at least 1.";
  }

  // "0 adults and 0 children" (or "0 adults" with no positive children)
  const adultM = lower.match(/(\d{1,3})\s*(?:adults?|adult|bade|बड़े)/i);
  const childM = lower.match(/(\d{1,3})\s*(?:children|child|kids?|kid|bacche|बच्चे)/i);
  if (adultM || childM) {
    const a = adultM ? Number(adultM[1]) : 0;
    const c = childM ? Number(childM[1]) : 0;
    if (a + c <= 0) {
      return "Total passengers (adults + children) must be at least 1.";
    }
  }

  return null;
}

function parseBags(text: string): number | null {
  const normalized = normalizeIndicNumerals(text);
  if (
    /\b(?:no|zero|without|none)\s+(?:checked\s+)?(?:bags?|suitcases?|luggage|baggage|trolleys?|duffels?)\b|\b(?:baggage|bags?|luggage)\s+nahi\b|कोई\s*(?:बैग|सामान)\s*नहीं|बिना\s*(?:बैग|सामान)/i.test(
      normalized
    )
  ) {
    return 0;
  }
  const m = normalized.match(
    /(\d{1,3})\s*(?:bags?|suitcases?|luggage|trolleys?|duffels?|pieces?|बैक|बैग)/i
  );
  if (m?.[1]) {
    const n = Number(m[1]);
    if (n >= 0 && n <= 500) return n;
  }
  return null;
}

function parseBareCorrectionNumber(text: string): number | null {
  const normalized = normalizeIndicNumerals(text).toLowerCase().trim();
  const hasCorrectionCue =
    /\b(actually|make it|change|instead|nahi|badal|update|correct)\b|नहीं/.test(
      normalized
    );
  if (!hasCorrectionCue) return null;
  const bare = normalized.match(/(?:make it|change to|update to|actually|instead|nahi|नहीं)\s*(\d{1,3})\s*$/);
  if (bare?.[1]) {
    const n = Number(bare[1]);
    if (n > 0 && n <= 500) return n;
  }
  return null;
}

function parsePurpose(text: string): ConciergePurpose {
  const lower = text.toLowerCase();
  if (/\b(wedding|shaadi|shadi|baraat|vidai|bride|groom)\b|शादी|बारात/.test(lower)) {
    return "wedding";
  }
  if (/\b(medevac|medical|ambulance|patient|icu|stretcher)\b/.test(lower)) {
    return "medevac";
  }
  if (/\b(pilgrimage|kedarnath|badrinath|char dham|yatra|darshan|tirupati)\b|यात्रा|केदारनाथ/.test(lower)) {
    return "pilgrimage";
  }
  if (/\b(rally|election|political|campaign|minister|vip)\b/.test(lower)) {
    return "vip-political";
  }
  if (/\b(business|executive|board|corporate|meeting|office|kaam)\b/.test(lower)) {
    return "business";
  }
  if (/\b(family|holiday|vacation|leisure|weekend|parivar)\b|परिवार/.test(lower)) {
    return "family-leisure";
  }
  if (/\b(group|delegation|team|conference|offsite)\b/.test(lower)) {
    return "group";
  }
  if (/\b(transfer|shuttle|helipad|resort|estate)\b/.test(lower)) {
    return "transfer";
  }
  return null;
}

function parseDateHints(text: string): {
  dateLabel: string | null;
  returnDateLabel: string | null;
  isReturn: boolean;
} {
  const normalized = normalizeIndicNumerals(text);
  const isoMatches = normalized.match(/\b\d{4}-\d{2}-\d{2}\b/g);
  const monthMatch = normalized.match(
    /\b(?:\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{1,2})\b/i
  );
  const relMatch = normalized.match(
    /\b(today|tomorrow|kal|aaj|next week|this weekend|flexible)\b/i
  );

  const dateLabel =
    isoMatches?.[0] ?? monthMatch?.[0] ?? relMatch?.[0] ?? null;
  const returnDateLabel = isoMatches?.[1] ?? null;
  const isReturn = /\b(return|round[\s-]*trip|both ways|wapsi|aana jaana)\b/i.test(
    normalized
  );

  return { dateLabel, returnDateLabel, isReturn };
}

function cleanCityToken(raw: string): string {
  return raw
    .replace(
      /\b(from|fly|flying|flight|charter|trip|travel|going|jaana|jana|chahiye|need|want|book|for|please|helicopter|chopper|jet|nonstop|non-stop|mein|me|ka|ki|ke)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

function extractRouteLegs(text: string): {
  legs: ConciergeLeg[];
  unknownCities: string[];
  identicalEndpointLeg: { from: string; to: string } | null;
} {
  const legs: ConciergeLeg[] = [];
  const unknownCities: string[] = [];

  const normalized = normalizeIndicNumerals(text);
  // Strip trailing passenger/bag/date/purpose/return clauses before extracting city chain
  const routeSegment = (
    normalized.split(
      /(?:,|\d+|\b(?:for|with|on|date|return|round[\s-]*trip|wapsi|passengers?|pax|log|people|adults?|kids?|children|bags?|suitcases?|shaadi|wedding|group|charter|chahiye|ke liye)\b|(?:के लिए|यात्री|लोग|बच्चे|बड़े|बैग|चाहिए|शादी))/i
    )[0] ?? normalized
  ).trim();

  const chainMatch = routeSegment.match(
    /([A-Za-z\u0900-\u097F\s]{2,36}?)(?:\s+(?:to|se)\s+|\s*से\s*|\s*->\s*|\s+-\s+)([A-Za-z\u0900-\u097F\s->\-]{2,90})/i
  );

  if (!chainMatch) {
    return { legs, unknownCities, identicalEndpointLeg: null };
  }

  const combined = `${chainMatch[1]} -> ${chainMatch[2]}`;
  const rawNodes = combined
    .split(/\s*(?:->|\bto\b|\bse\b|से|\s+-\s+)\s*/i)
    .map(cleanCityToken)
    .filter((s) => s.length >= 2);

  let identicalEndpointLeg: { from: string; to: string } | null = null;
  const nodes = rawNodes.slice(0, 5);
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const fromRaw = nodes[i]!;
    const toRaw = nodes[i + 1]!;
    const fromRes = resolveCityQuery(fromRaw);
    const toRes = resolveCityQuery(toRaw);

    const sameAirport = Boolean(
      fromRes.airport &&
        toRes.airport &&
        fromRes.airport.iata === toRes.airport.iata
    );
    const sameUnknown =
      !fromRes.airport &&
      !toRes.airport &&
      fromRes.normalizedLabel.toLowerCase() ===
        toRes.normalizedLabel.toLowerCase();

    if (sameAirport || sameUnknown) {
      identicalEndpointLeg = {
        from: fromRes.normalizedLabel || fromRaw,
        to: toRes.normalizedLabel || toRaw,
      };
      break;
    }

    if (fromRes.isUnknown && fromRes.normalizedLabel) {
      unknownCities.push(fromRes.normalizedLabel);
    }
    if (toRes.isUnknown && toRes.normalizedLabel) {
      unknownCities.push(toRes.normalizedLabel);
    }

    legs.push({
      fromRaw: fromRes.normalizedLabel || fromRaw,
      toRaw: toRes.normalizedLabel || toRaw,
      fromAirport: fromRes.airport,
      toAirport: toRes.airport,
      distanceKm: estimateLegDistanceKm(fromRes.airport, toRes.airport),
      isUnknownOrigin: fromRes.isUnknown,
      isUnknownDestination: toRes.isUnknown,
    });
  }

  return {
    legs: identicalEndpointLeg ? [] : legs,
    unknownCities: identicalEndpointLeg ? [] : [...new Set(unknownCities)],
    identicalEndpointLeg,
  };
}

export function mergeTripWithInput(
  previous: ConciergeTripState,
  input: string
): {
  trip: ConciergeTripState;
  isCorrection: boolean;
  ambiguousBareNumber: number | null;
  invalidPassengerReason: string | null;
  identicalEndpointLeg: { from: string; to: string } | null;
} {
  const normalizedInput = normalizeIndicNumerals(input);
  const lower = normalizedInput.toLowerCase();
  const isCorrection =
    /\b(actually|make it|change|instead|nahi|badal|update|correct)\b|नहीं/.test(
      lower
    );

  const next: ConciergeTripState = {
    ...previous,
    legs: [...previous.legs],
    preferences: { ...previous.preferences },
    unknownCities: [...previous.unknownCities],
    notes: [...previous.notes],
  };

  // Routes
  const extracted = extractRouteLegs(normalizedInput);
  if (extracted.identicalEndpointLeg) {
    next.legs = [];
    next.unknownCities = [];
    next.tripType = "one-way";
  } else if (extracted.legs.length > 0) {
    next.legs = extracted.legs;
    next.unknownCities = extracted.unknownCities;
    const isTwoLegReturn =
      extracted.legs.length === 2 &&
      Boolean(
        extracted.legs[0]?.fromAirport?.iata &&
          extracted.legs[0]?.fromAirport?.iata ===
            extracted.legs[1]?.toAirport?.iata
      );
    next.tripType = isTwoLegReturn
      ? "return"
      : extracted.legs.length > 1
        ? "multi-stop"
        : "one-way";
  }

  // Dates & return
  const dates = parseDateHints(normalizedInput);
  if (dates.dateLabel) next.dateLabel = dates.dateLabel;
  if (dates.returnDateLabel) next.returnDateLabel = dates.returnDateLabel;
  if (dates.isReturn && next.legs.length <= 1) {
    next.tripType = "return";
  }

  // Passengers (reject invalid 0 / negative / fractional counts first)
  const invalidPassengerReason = detectInvalidPassengerInput(
    normalizedInput,
    previous
  );
  const pax = parsePassengers(normalizedInput);
  const bags = parseBags(normalizedInput);
  let ambiguousBareNumber: number | null = null;

  if (invalidPassengerReason) {
    next.adults = null;
    next.children = null;
    next.totalPassengers = null;
  } else if (pax.total !== null) {
    if (pax.explicitTotalOnly) {
      next.adults = null;
      next.children = null;
      next.totalPassengers = pax.total;
    } else {
      next.adults = pax.adults;
      next.children = pax.children;
      next.totalPassengers = pax.total;
    }
  } else if (bags === null) {
    // Check for bare correction number like "actually make it 8"
    const bareNum = parseBareCorrectionNumber(normalizedInput);
    if (bareNum !== null) {
      if (previous.totalPassengers !== null && previous.bags !== null) {
        ambiguousBareNumber = bareNum;
      } else if (previous.totalPassengers !== null || previous.bags === null) {
        next.totalPassengers = bareNum;
        next.adults = null;
        next.children = null;
      } else {
        next.bags = bareNum;
      }
    }
  }

  // Bags
  if (bags !== null) {
    next.bags = bags;
  }

  // Purpose
  const purpose = parsePurpose(normalizedInput);
  if (purpose) {
    next.purpose = purpose;
  }

  // Preferences & airframe mode
  if (/\b(helicopter|chopper|heli|helipad)\b|हेलीकॉप्टर/.test(lower)) {
    next.preferences.helicopterOnly = true;
    next.preferences.fixedWingOnly = false;
  }
  if (/\b(private jet|jet only|no helicopter|fixed wing)\b/.test(lower)) {
    next.preferences.fixedWingOnly = true;
    next.preferences.helicopterOnly = false;
  }
  if (/\b(twin[\s-]*engine|double[\s-]*engine|two[\s-]*engine)\b/.test(lower)) {
    next.preferences.twinEngine = true;
  }
  if (/\b(stand[\s-]*up|tall cabin|standing height)\b/.test(lower)) {
    next.preferences.standUpCabin = true;
  }
  if (/\b(lavatory|washroom|toilet|restroom)\b/.test(lower)) {
    next.preferences.enclosedLavatory = true;
  }
  if (/\b(non[\s-]*stop|nonstop|direct|no fuel stop)\b/.test(lower)) {
    next.preferences.nonstopPreferred = true;
  }
  if (/\b(in[\s-]*flight baggage|accessible luggage)\b/.test(lower)) {
    next.preferences.inFlightBaggage = true;
  }
  if (/\b(budget|economical|cost[\s-]*effective|sasta|value|light)\b/.test(lower)) {
    next.preferences.budgetTier = "value";
    next.preferences.budgetNote = "Value-focused / economical class preferred";
  } else if (/\b(luxury|flagship|ultra|vip|large cabin|spacious)\b/.test(lower)) {
    next.preferences.budgetTier = "flagship";
    next.preferences.budgetNote = "Large-cabin / flagship comfort preferred";
  }

  const budgetAmount = normalizedInput.match(
    /(?:inr|rs\.?|₹|\$|usd)\s*[\d,.]+\s*(?:lakh|crore|k|m)?/i
  );
  if (budgetAmount?.[0]) {
    next.preferences.budgetNote = `Visitor stated budget reference: ${budgetAmount[0]}`;
  }

  if (normalizedInput.trim()) {
    next.notes = [...next.notes.slice(-3), normalizedInput.trim()];
  }

  return {
    trip: next,
    isCorrection,
    ambiguousBareNumber,
    invalidPassengerReason,
    identicalEndpointLeg: extracted.identicalEndpointLeg,
  };
}
