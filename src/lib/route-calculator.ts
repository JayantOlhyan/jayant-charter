import type { FleetAircraftRecord } from "@/content/schemas";

export interface CharterAirport {
  city: string;
  country: string;
  iata: string;
  icao: string;
  lat: number;
  lng: number;
  kind: "airport" | "helipad";
}

export const CHARTER_AIRPORTS: CharterAirport[] = [
  { city: "New Delhi", country: "India", iata: "DEL", icao: "VIDP", lat: 28.5562, lng: 77.1, kind: "airport" },
  { city: "Mumbai", country: "India", iata: "BOM", icao: "VABB", lat: 19.0896, lng: 72.8656, kind: "airport" },
  { city: "Bengaluru", country: "India", iata: "BLR", icao: "VOBL", lat: 13.1986, lng: 77.7066, kind: "airport" },
  { city: "Hyderabad", country: "India", iata: "HYD", icao: "VOHS", lat: 17.2403, lng: 78.4294, kind: "airport" },
  { city: "Chennai", country: "India", iata: "MAA", icao: "VOMM", lat: 12.9941, lng: 80.1709, kind: "airport" },
  { city: "Kolkata", country: "India", iata: "CCU", icao: "VECC", lat: 22.6547, lng: 88.4467, kind: "airport" },
  { city: "Goa", country: "India", iata: "GOI", icao: "VOGO", lat: 15.3808, lng: 73.8314, kind: "airport" },
  { city: "Jaipur", country: "India", iata: "JAI", icao: "VIJP", lat: 26.8242, lng: 75.8122, kind: "airport" },
  { city: "Udaipur", country: "India", iata: "UDR", icao: "VAUD", lat: 24.6177, lng: 73.8961, kind: "airport" },
  { city: "Jodhpur", country: "India", iata: "JDH", icao: "VIJO", lat: 26.2511, lng: 73.0489, kind: "airport" },
  { city: "Ahmedabad", country: "India", iata: "AMD", icao: "VAAH", lat: 23.0772, lng: 72.6347, kind: "airport" },
  { city: "Pune", country: "India", iata: "PNQ", icao: "VAPO", lat: 18.5821, lng: 73.9197, kind: "airport" },
  { city: "Kochi", country: "India", iata: "COK", icao: "VOCI", lat: 10.152, lng: 76.4019, kind: "airport" },
  { city: "Dehradun", country: "India", iata: "DED", icao: "VIDN", lat: 30.1897, lng: 78.1803, kind: "airport" },
  { city: "Chandigarh", country: "India", iata: "IXC", icao: "VICG", lat: 30.6735, lng: 76.7885, kind: "airport" },
  { city: "Srinagar", country: "India", iata: "SXR", icao: "VISR", lat: 33.9871, lng: 74.7742, kind: "airport" },
  { city: "Leh", country: "India", iata: "IXL", icao: "VILH", lat: 34.1359, lng: 77.5465, kind: "airport" },
  { city: "Shimla", country: "India", iata: "SLV", icao: "VISM", lat: 31.0818, lng: 77.068, kind: "airport" },
  { city: "Tirupati", country: "India", iata: "TIR", icao: "VOTP", lat: 13.6325, lng: 79.5433, kind: "airport" },
  { city: "Kedarnath / Phata Helipad", country: "India", iata: "KED", icao: "HELI", lat: 30.579, lng: 79.043, kind: "helipad" },
  { city: "Dubai Al Maktoum", country: "UAE", iata: "DWC", icao: "OMDW", lat: 24.8964, lng: 55.1614, kind: "airport" },
  { city: "Abu Dhabi", country: "UAE", iata: "AUH", icao: "OMAA", lat: 24.433, lng: 54.6511, kind: "airport" },
  { city: "Doha", country: "Qatar", iata: "DOH", icao: "OTHH", lat: 25.2731, lng: 51.6081, kind: "airport" },
  { city: "Riyadh", country: "Saudi Arabia", iata: "RUH", icao: "OERK", lat: 24.9576, lng: 46.6988, kind: "airport" },
  { city: "Singapore Seletar", country: "Singapore", iata: "XSP", icao: "WSSL", lat: 1.4169, lng: 103.8679, kind: "airport" },
  { city: "Bangkok", country: "Thailand", iata: "DMK", icao: "VTBD", lat: 13.9126, lng: 100.6067, kind: "airport" },
  { city: "Male", country: "Maldives", iata: "MLE", icao: "VRMM", lat: 4.1918, lng: 73.5291, kind: "airport" },
  { city: "Kathmandu", country: "Nepal", iata: "KTM", icao: "VNKT", lat: 27.6966, lng: 85.3591, kind: "airport" },
  { city: "Colombo", country: "Sri Lanka", iata: "CMB", icao: "VCBI", lat: 7.1808, lng: 79.8841, kind: "airport" },
  { city: "London Farnborough", country: "UK", iata: "FAB", icao: "EGLF", lat: 51.2758, lng: -0.7763, kind: "airport" },
  { city: "Geneva", country: "Switzerland", iata: "GVA", icao: "LSGG", lat: 46.2381, lng: 6.1089, kind: "airport" },
  { city: "Zurich", country: "Switzerland", iata: "ZRH", icao: "LSZH", lat: 47.4647, lng: 8.5492, kind: "airport" },
  { city: "Paris Le Bourget", country: "France", iata: "LBG", icao: "LFPB", lat: 48.9694, lng: 2.4414, kind: "airport" },
  { city: "Frankfurt", country: "Germany", iata: "FRA", icao: "EDDF", lat: 50.0379, lng: 8.5622, kind: "airport" },
  { city: "Tokyo Haneda", country: "Japan", iata: "HND", icao: "RJTT", lat: 35.5494, lng: 139.7798, kind: "airport" },
  { city: "New York Teterboro", country: "USA", iata: "TEB", icao: "KTEB", lat: 40.8501, lng: -74.0608, kind: "airport" },
];

export function formatAirportLabel(airport: CharterAirport): string {
  return `${airport.city} (${airport.iata})`;
}

export function findCharterAirport(query: string): CharterAirport | undefined {
  const clean = query.trim().toLowerCase();
  if (!clean) return undefined;

  // Match exact IATA/ICAO inside parentheses like "New Delhi (DEL)"
  const parenMatch = clean.match(/\(([a-z0-9]{3,4})\)/);
  if (parenMatch?.[1]) {
    const code = parenMatch[1].toUpperCase();
    const byCode = CHARTER_AIRPORTS.find(
      (a) => a.iata === code || a.icao === code
    );
    if (byCode) return byCode;
  }

  // Exact IATA or ICAO
  const exactCode = CHARTER_AIRPORTS.find(
    (a) =>
      a.iata.toLowerCase() === clean ||
      a.icao.toLowerCase() === clean ||
      a.city.toLowerCase() === clean
  );
  if (exactCode) return exactCode;

  // Partial city match (min 3 chars)
  if (clean.length >= 3) {
    return CHARTER_AIRPORTS.find(
      (a) =>
        a.city.toLowerCase().includes(clean) ||
        clean.includes(a.city.toLowerCase())
    );
  }
  return undefined;
}

const EARTH_RADIUS_KM = 6371;
const KM_TO_NM = 0.539957;

export function calculateGreatCircleKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export type RouteFeasibilityTier =
  | "nonstop"
  | "reserve-dependent"
  | "fuel-stop"
  | "custom-verify";

export interface RouteEvaluationResult {
  origin: CharterAirport | null;
  destination: CharterAirport | null;
  distanceKm: number | null;
  distanceNm: number | null;
  flightTimeLabel: string | null;
  rangeUtilizationPct: number | null;
  feasibility: RouteFeasibilityTier;
  headline: string;
  detail: string;
  suggestedStops: number;
}

export function formatDurationFromHours(hours: number): string {
  const totalMinutes = Math.max(15, Math.round(hours * 60));
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} hr`;
  return `${hrs} hr ${String(mins).padStart(2, "0")} min`;
}

export function evaluateAircraftRoute(params: {
  originQuery: string;
  destinationQuery: string;
  aircraft: FleetAircraftRecord;
}): RouteEvaluationResult {
  const origin = findCharterAirport(params.originQuery) ?? null;
  const destination = findCharterAirport(params.destinationQuery) ?? null;
  const maxRangeKm = params.aircraft.performance.maxRangeKm;
  const cruiseKmh = params.aircraft.performance.cruiseSpeedKmh;

  if (!origin || !destination) {
    return {
      origin,
      destination,
      distanceKm: null,
      distanceNm: null,
      flightTimeLabel: null,
      rangeUtilizationPct: null,
      feasibility: "custom-verify",
      headline: "Custom airfield or helipad verification",
      detail:
        "One or both points are custom cities, airstrips, or private helipads. Submit your itinerary so Jayant can compute exact track distance, runway/helipad clearance, and fuel margins.",
      suggestedStops: 0,
    };
  }

  if (origin.iata === destination.iata) {
    return {
      origin,
      destination,
      distanceKm: 0,
      distanceNm: 0,
      flightTimeLabel: "Local charter",
      rangeUtilizationPct: 0,
      feasibility: "custom-verify",
      headline: "Select a different destination",
      detail:
        "Origin and destination match. Choose a distinct destination city or enter a custom helipad/site name for local aerial or shuttle operations.",
      suggestedStops: 0,
    };
  }

  const distanceKm = calculateGreatCircleKm(
    origin.lat,
    origin.lng,
    destination.lat,
    destination.lng
  );
  const distanceNm = Math.round(distanceKm * KM_TO_NM);

  const climbBufferHours =
    params.aircraft.inquiryServiceKey === "helicopter" ? 10 / 60 : 18 / 60;
  const flightTimeLabel =
    cruiseKmh && cruiseKmh > 0
      ? formatDurationFromHours(distanceKm / cruiseKmh + climbBufferHours)
      : null;

  if (!maxRangeKm || maxRangeKm <= 0) {
    return {
      origin,
      destination,
      distanceKm,
      distanceNm,
      flightTimeLabel,
      rangeUtilizationPct: null,
      feasibility: "custom-verify",
      headline: "Range verified per assigned tail",
      detail:
        "Great-circle distance calculated. Exact range and fuel reserves are verified against the assigned tail configuration.",
      suggestedStops: 0,
    };
  }

  const rangeUtilizationPct = Math.round((distanceKm / maxRangeKm) * 100);

  if (distanceKm <= maxRangeKm * 0.82) {
    return {
      origin,
      destination,
      distanceKm,
      distanceNm,
      flightTimeLabel,
      rangeUtilizationPct,
      feasibility: "nonstop",
      headline: "Within reference range (indicative)",
      detail: `${origin.city} to ${destination.city} is approx. ${rangeUtilizationPct}% of the ${params.aircraft.displayTitle}'s published reference range (${params.aircraft.performance.rangeLabelMetric}). Great-circle estimate only; the licensed operator confirms actual non-stop feasibility, IFR reserves, winds, runway length, and payload.`,
      suggestedStops: 0,
    };
  }

  if (distanceKm <= maxRangeKm) {
    return {
      origin,
      destination,
      distanceKm,
      distanceNm,
      flightTimeLabel,
      rangeUtilizationPct,
      feasibility: "reserve-dependent",
      headline: "Near reference range limit (operator check)",
      detail: `${origin.city} to ${destination.city} is approx. ${rangeUtilizationPct}% of published reference range. Great-circle estimate only; seasonal headwinds, alternate airport fuel, and passenger baggage weight must be verified by the licensed operator.`,
      suggestedStops: 0,
    };
  }

  const suggestedStops = Math.max(1, Math.ceil(distanceKm / (maxRangeKm * 0.8)) - 1);
  return {
    origin,
    destination,
    distanceKm,
    distanceNm,
    flightTimeLabel,
    rangeUtilizationPct,
    feasibility: "fuel-stop",
    headline: `Exceeds reference range (est. ${suggestedStops} fuel stop${suggestedStops > 1 ? "s" : ""})`,
    detail: `At approx. ${distanceKm.toLocaleString("en-US")} km great-circle, this sector exceeds the ${params.aircraft.displayTitle}'s ${params.aircraft.performance.rangeLabelMetric} published reference range. An en-route refuel or longer-range aircraft is required; the operator confirms routing.`,
    suggestedStops,
  };
}

export function reconcileHubRouteMetrics(
  hubCode: string,
  route: {
    destination: string;
    iata: string;
    distanceKm: number;
    distanceNm: number;
    flightTimeLabel: string;
    feasibility: "nonstop" | "reserve-dependent";
  },
  aircraft: {
    inquiryServiceKey: FleetAircraftRecord["inquiryServiceKey"];
    performance: Pick<
      FleetAircraftRecord["performance"],
      "maxRangeKm" | "cruiseSpeedKmh"
    >;
  }
): {
  distanceKm: number;
  distanceNm: number;
  flightTimeLabel: string;
  feasibility: "nonstop" | "reserve-dependent";
} {
  const origin = CHARTER_AIRPORTS.find((a) => a.icao === hubCode);
  const destination = CHARTER_AIRPORTS.find((a) => a.iata === route.iata);
  if (!origin || !destination) {
    return {
      distanceKm: route.distanceKm,
      distanceNm: route.distanceNm,
      flightTimeLabel: route.flightTimeLabel,
      feasibility: route.feasibility,
    };
  }

  const distanceKm = calculateGreatCircleKm(
    origin.lat,
    origin.lng,
    destination.lat,
    destination.lng
  );
  const distanceNm = Math.round(distanceKm * KM_TO_NM);
  const climbBufferHours =
    aircraft.inquiryServiceKey === "helicopter" ? 10 / 60 : 18 / 60;
  const cruiseKmh = aircraft.performance.cruiseSpeedKmh;
  const flightTimeLabel =
    cruiseKmh && cruiseKmh > 0
      ? formatDurationFromHours(distanceKm / cruiseKmh + climbBufferHours)
      : route.flightTimeLabel;
  const maxRangeKm = aircraft.performance.maxRangeKm;
  const feasibility: "nonstop" | "reserve-dependent" =
    maxRangeKm && distanceKm <= maxRangeKm * 0.82
      ? "nonstop"
      : "reserve-dependent";

  return {
    distanceKm,
    distanceNm,
    flightTimeLabel,
    feasibility,
  };
}
