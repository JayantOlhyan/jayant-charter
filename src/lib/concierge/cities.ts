import {
  CHARTER_AIRPORTS,
  calculateGreatCircleKm,
  findCharterAirport,
  type CharterAirport,
} from "@/lib/route-calculator";

export interface CityResolution {
  airport: CharterAirport | null;
  normalizedLabel: string;
  isUnknown: boolean;
}

export function normalizeIndicNumerals(text: string): string {
  return text.replace(/[\u0966-\u096F]/g, (ch) =>
    String(ch.charCodeAt(0) - 0x0966)
  );
}

const CITY_ALIASES: Record<string, string> = {
  // English / Hindi / Hinglish India
  delhi: "DEL",
  "new delhi": "DEL",
  dilli: "DEL",
  ncr: "DEL",
  gurgaon: "DEL",
  gurugram: "DEL",
  noida: "DEL",
  "दिल्ली": "DEL",
  "नई दिल्ली": "DEL",
  mumbai: "BOM",
  bombay: "BOM",
  bambai: "BOM",
  "मुंबई": "BOM",
  "बंबई": "BOM",
  bengaluru: "BLR",
  bangalore: "BLR",
  blr: "BLR",
  "बेंगलुरु": "BLR",
  hyderabad: "HYD",
  "हैदराबाद": "HYD",
  chennai: "MAA",
  madras: "MAA",
  "चेन्नई": "MAA",
  kolkata: "CCU",
  calcutta: "CCU",
  "कोलकाता": "CCU",
  goa: "GOI",
  dabolim: "GOI",
  mopa: "GOI",
  "गोवा": "GOI",
  jaipur: "JAI",
  "जयपुर": "JAI",
  udaipur: "UDR",
  "उदयपुर": "UDR",
  jodhpur: "JDH",
  "जोधपुर": "JDH",
  ahmedabad: "AMD",
  "अहमदाबाद": "AMD",
  pune: "PNQ",
  "पुणे": "PNQ",
  kochi: "COK",
  cochin: "COK",
  dehradun: "DED",
  "देहरादून": "DED",
  chandigarh: "IXC",
  "चंडीगढ़": "IXC",
  srinagar: "SXR",
  "श्रीनगर": "SXR",
  leh: "IXL",
  ladakh: "IXL",
  "लेह": "IXL",
  shimla: "SLV",
  simla: "SLV",
  "शिमला": "SLV",
  tirupati: "TIR",
  "तिरुपति": "TIR",
  kedarnath: "KED",
  phata: "KED",
  "केदारनाथ": "KED",

  // International hubs
  dubai: "DWC",
  dxb: "DWC",
  dwc: "DWC",
  "दुबई": "DWC",
  "abu dhabi": "AUH",
  abudhabi: "AUH",
  doha: "DOH",
  riyadh: "RUH",
  singapore: "XSP",
  bangkok: "DMK",
  male: "MLE",
  maldives: "MLE",
  kathmandu: "KTM",
  colombo: "CMB",
  london: "FAB",
  lhr: "FAB",
  farnborough: "FAB",
  "लंदन": "FAB",
  geneva: "GVA",
  zurich: "ZRH",
  paris: "LBG",
  frankfurt: "FRA",
  tokyo: "HND",
  "new york": "TEB",
  nyc: "TEB",
  teterboro: "TEB",
};

export function resolveCityQuery(rawInput: string): CityResolution {
  const cleaned = rawInput
    .trim()
    .replace(/^[,.\-:\s]+|[,.\-:\s]+$/g, "");
  if (!cleaned) {
    return { airport: null, normalizedLabel: "", isUnknown: false };
  }

  const lower = cleaned.toLowerCase();
  const aliasCode = CITY_ALIASES[lower];
  if (aliasCode) {
    const matched = CHARTER_AIRPORTS.find((a) => a.iata === aliasCode) ?? null;
    if (matched) {
      return {
        airport: matched,
        normalizedLabel: `${matched.city} (${matched.iata})`,
        isUnknown: false,
      };
    }
  }

  const direct = findCharterAirport(cleaned);
  if (direct) {
    return {
      airport: direct,
      normalizedLabel: `${direct.city} (${direct.iata})`,
      isUnknown: false,
    };
  }

  return {
    airport: null,
    normalizedLabel: cleaned,
    isUnknown: true,
  };
}

export function estimateLegDistanceKm(
  from: CharterAirport | null,
  to: CharterAirport | null
): number | null {
  if (!from || !to) return null;
  if (from.iata === to.iata) return 0;
  return calculateGreatCircleKm(from.lat, from.lng, to.lat, to.lng);
}
