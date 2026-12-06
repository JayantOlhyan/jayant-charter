import {
  getAllFaqs,
  getCharterCatalog,
  getPublishedAircraft,
  getPublishedFleetAircraftBaseline,
  getPublishedGlobalDestinations,
  getPublishedGlobalRoutes,
  getPublishedGlossaryTerms,
  getPublishedServices,
  getSiteSettings,
} from "@/content/repository";
import type { InquiryPrefillOptions } from "@/lib/inquire-links";

export type SearchDocumentCategory =
  | "FAQ"
  | "Service"
  | "Fleet"
  | "Safety"
  | "Aircraft 3D"
  | "Hub"
  | "Route"
  | "Glossary"
  | "Options"
  | "Pricing"
  | "Membership"
  | "Policy"
  | "Desk";

export type SearchFilterGroup =
  | "all"
  | "faqs"
  | "services"
  | "fleet"
  | "pricing"
  | "hubs"
  | "policies";

export interface SearchIndexDocument {
  id: string;
  category: SearchDocumentCategory;
  filterGroup: Exclude<SearchFilterGroup, "all">;
  title: string;
  snippet: string;
  body: string;
  href: string;
  keywords: string[];
  prefill?: InquiryPrefillOptions;
}

export interface SearchHit {
  id: string;
  category: SearchDocumentCategory;
  filterGroup: Exclude<SearchFilterGroup, "all">;
  title: string;
  snippet: string;
  href: string;
  score: number;
  matchReason: string;
  prefill?: InquiryPrefillOptions;
}

export interface SearchResponsePayload {
  query: string;
  engine: "hybrid-local-vector" | "hybrid-gemini-vector";
  total: number;
  notice: string | null;
  results: SearchHit[];
}

const VECTOR_DIM = 256;
const CONCEPT_OFFSET = 220; // Dims 220..255 reserved for the 36 Aviation Semantic Clusters

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "does",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "my",
  "of",
  "on",
  "or",
  "our",
  "the",
  "this",
  "to",
  "us",
  "we",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "with",
  "you",
  "your",
]);

/**
 * 36-cluster Aviation Semantic Concept Matrix.
 * Maps natural-language phrasing, synonyms, and domain vocabulary onto shared semantic dimensions
 * so conversational queries recall exact technical pages even with zero keyword overlap.
 */
const AVIATION_CONCEPT_CLUSTERS: ReadonlyArray<readonly string[]> = [
  ["pet", "pets", "dog", "dogs", "cat", "cats", "animal", "defra", "cabin", "crate"],
  ["cancel", "cancellation", "refund", "money", "back", "fee", "fees", "penalty", "72", "48", "reschedule", "weather"],
  ["price", "pricing", "cost", "rate", "rates", "hourly", "lac", "lakh", "inr", "gst", "quote", "budget", "expensive", "cheap"],
  ["membership", "member", "prive", "jc", "annual", "yearly", "hours", "50", "100", "200", "crore", "cr", "invitation"],
  ["helicopter", "helicopters", "chopper", "helipad", "heliport", "twin", "single", "rotorcraft", "alpine", "yacht"],
  ["political", "election", "rally", "rallies", "minister", "chief", "campaign", "constituency", "government", "diplomatic"],
  ["wedding", "marriage", "shaadi", "flower", "shower", "baraat", "bride", "groom", "event", "celebration", "temple", "pilgrimage", "char", "dham"],
  ["medical", "medevac", "ambulance", "icu", "hospital", "patient", "stretcher", "emergency", "evacuation", "doctor", "rescue"],
  ["cargo", "freight", "aog", "spares", "pallet", "crate", "heavy", "weight", "dimensions", "dangerous", "goods", "machinery"],
  ["group", "airliner", "airliners", "delegation", "team", "22", "50", "100", "180", "400", "seats", "crowd", "offsite"],
  ["light", "jet", "jets", "midsize", "super", "heavy", "large", "cabin", "hawker", "falcon", "4000", "2000", "3d"],
  ["falcon", "2000lx", "dassault", "legacy", "600", "650", "challenger", "350", "bombardier", "embraer", "erj", "135", "37", "regional"],
  ["pilatus", "pc12", "pc-12", "turboprop", "short", "runway", "unpaved", "utility"],
  ["bell", "407", "206", "206l", "longranger", "412", "airbus", "as350", "h125", "ecureuil", "dauphin", "sa365n", "as365"],
  ["sikorsky", "s76", "s-76", "s76d", "agusta", "aw109", "a109s", "aw139", "leonardo", "hal", "dhruv", "mi172", "mi-172"],
  ["empty", "leg", "legs", "repositioning", "ferry", "one-way", "discount", "return"],
  ["same", "day", "urgent", "tonight", "today", "tomorrow", "last", "minute", "fast", "quick", "immediately"],
  ["safety", "dgca", "nsop", "mro", "aoc", "pilot", "pilots", "insurance", "insured", "accident", "zero", "inspection", "compliance"],
  ["catering", "food", "meal", "meals", "wifi", "wi-fi", "entertainment", "concierge", "pickup", "drop", "chauffeur", "transfer", "ground"],
  ["international", "abroad", "london", "dubai", "singapore", "sydney", "new", "york", "geneva", "zurich", "tokyo", "paris", "customs"],
  ["india", "indian", "delhi", "ncr", "mumbai", "udaipur", "jaipur", "goa", "bengaluru", "hyderabad", "domestic", "500"],
  ["lease", "leasing", "contract", "monthly", "seasonal", "daily", "short-term", "acmi", "wet", "sla"],
  ["sports", "cricket", "football", "league", "tournament", "athletes", "music", "tour", "film", "shoot", "filming"],
  ["oil", "gas", "mining", "energy", "rig", "crew", "rotation", "offshore"],
  ["roadshow", "corporate", "board", "executive", "investor", "ipo", "meeting", "business"],
  ["baggage", "luggage", "suitcase", "trunks", "golf", "ski", "oversized", "checkin", "reporting"],
  ["privacy", "confidential", "discreet", "consent", "grievance", "data", "personal", "gdpr", "it", "rules"],
  ["contact", "call", "callback", "phone", "email", "desk", "support", "24/7", "hours", "saket"],
  ["how", "process", "works", "book", "booking", "reserve", "confirm", "written", "contract", "feasible", "feasibility"],
  ["airport", "fbo", "runway", "slot", "slots", "icao", "iata", "landing", "parking", "permit", "overflight"],
  ["range", "non-stop", "nonstop", "distance", "nm", "km", "ultra", "long", "endurance", "transatlantic"],
  ["cabotage", "traffic", "rights", "part", "135", "easa", "caa", "gcaa", "faa"],
  ["delay", "delays", "atc", "force", "majeure", "liability", "terms", "conditions", "policy"],
  ["founder", "jayant", "olhyan", "about", "who", "broker", "intermediary", "operator"],
  ["family", "children", "elders", "leisure", "holiday", "vacation", "resort", "island"],
  ["standby", "wait", "multi-stop", "multi", "city", "itinerary", "flexible"],
  ["home", "door", "doorstep", "residence", "helipad", "villa", "estate", "hotel"],
  ["compare", "difference", "vs", "versus", "tier", "tiers", "best", "value", "plan"],
  ["faq", "question", "questions", "answer", "answers", "help", "decide", "recommend"],
  ["glossary", "meaning", "definition", "define", "what", "stands"],
];

const CONCEPT_LOOKUP = new Map<string, number[]>();
AVIATION_CONCEPT_CLUSTERS.forEach((cluster, idx) => {
  for (const term of cluster) {
    const existing = CONCEPT_LOOKUP.get(term) ?? [];
    existing.push(idx);
    CONCEPT_LOOKUP.set(term, existing);
  }
});

function fnv1aHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function tokenize(input: string): string[] {
  const cleaned = input
    .toLowerCase()
    .replace(/₹/g, " inr ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  if (!cleaned) return [];
  return cleaned
    .split(/\s+/)
    .filter((tok) => tok.length > 0 && !STOP_WORDS.has(tok));
}

function l2Normalize(vec: Float32Array): Float32Array {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq);
  if (norm > 0) {
    for (let i = 0; i < vec.length; i++) {
      vec[i] /= norm;
    }
  }
  return vec;
}

export function cosineSimilarity(
  a: ArrayLike<number>,
  b: ArrayLike<number>
): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

/**
 * Deterministic 256-dim semantic vector embedding combining:
 * - Hashed unigrams & bigrams (dims 0..219)
 * - Hashed character trigrams for typo/stemming resilience (dims 0..219)
 * - 36-cluster Aviation Semantic Concept projection (dims 220..255)
 */
export function embedTextToVector(text: string): Float32Array {
  const vec = new Float32Array(VECTOR_DIM);
  const tokens = tokenize(text);
  const hashSpace = CONCEPT_OFFSET;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const h = fnv1aHash(tok);
    const sign = h & 1 ? 1 : -1;
    vec[h % hashSpace] += 1.5 * sign;

    // Concept cluster projection
    const clusters = CONCEPT_LOOKUP.get(tok);
    if (clusters) {
      for (const cIdx of clusters) {
        if (CONCEPT_OFFSET + cIdx < VECTOR_DIM) {
          vec[CONCEPT_OFFSET + cIdx] += 2.6;
        }
      }
    }

    // Bigram
    if (i + 1 < tokens.length) {
      const bigram = `${tok}_${tokens[i + 1]}`;
      const bh = fnv1aHash(bigram);
      vec[bh % hashSpace] += 1.2 * (bh & 1 ? 1 : -1);
    }

    // Character trigrams (for morphology & minor typos)
    if (tok.length >= 4) {
      const padded = `_${tok}_`;
      for (let j = 0; j <= padded.length - 3; j++) {
        const tri = padded.slice(j, j + 3);
        const th = fnv1aHash(tri);
        vec[th % hashSpace] += 0.35 * (th & 1 ? 1 : -1);
      }
    }
  }

  return l2Normalize(vec);
}

interface IndexedEntry {
  doc: SearchIndexDocument;
  vector: Float32Array;
  tf: Map<string, number>;
  docLen: number;
  titleLower: string;
}

interface CorpusIndex {
  entries: IndexedEntry[];
  idf: Map<string, number>;
  avgDocLen: number;
}

let cachedCorpus: CorpusIndex | null = null;
let cachedGeminiVectors: Map<string, number[]> | null = null;

function buildRawDocuments(): SearchIndexDocument[] {
  const docs: SearchIndexDocument[] = [];
  const catalog = getCharterCatalog();
  const services = getPublishedServices();
  const aircraft = getPublishedAircraft();
  const fleetAircraft = getPublishedFleetAircraftBaseline();
  const destinations = getPublishedGlobalDestinations();
  const routes = getPublishedGlobalRoutes();
  const glossary = getPublishedGlossaryTerms();
  const faqs = getAllFaqs();
  const settings = getSiteSettings();

  // 1. All 22 FAQs
  for (const faq of faqs) {
    docs.push({
      id: `faq-${faq.id}`,
      category: "FAQ",
      filterGroup: "faqs",
      title: faq.question,
      snippet: faq.answer,
      body: `${faq.question} ${faq.answer} ${faq.scopes.join(" ")}`,
      href: "/faq",
      keywords: ["faq", "question", ...faq.scopes],
      prefill: { service: "decide", topic: faq.question.slice(0, 80) },
    });
  }

  // 2. All 18 Charter Services
  for (const svc of services) {
    docs.push({
      id: `svc-${svc.slug}`,
      category: "Service",
      filterGroup: "services",
      title: svc.title,
      snippet: svc.shortSummary,
      body: `${svc.title} ${svc.categoryLabel} ${svc.headline} ${svc.summary} ${svc.citableDefinition} ${svc.useCases.map((u) => `${u.title} ${u.detail}`).join(" ")} ${svc.globalRegions.join(" ")}`,
      href: `/services/${svc.slug}`,
      keywords: [svc.categoryLabel, svc.inquiryTopic, svc.slug],
      prefill: { service: svc.inquiryServiceKey, topic: svc.inquiryTopic },
    });
  }

  // 3. Six Fleet Categories & Four Safety Standards
  for (const cat of catalog.fleetCategories) {
    docs.push({
      id: `fleet-${cat.id}`,
      category: "Fleet",
      filterGroup: "fleet",
      title: `${cat.name} (${cat.seats}, ${cat.range})`,
      snippet: `${cat.tag}: ${cat.blurb}`,
      body: `${cat.name} ${cat.tag} ${cat.category} ${cat.seats} ${cat.range} ${cat.blurb}`,
      href: "/fleet",
      keywords: [cat.category, cat.seats, cat.range, "fleet", "aircraft"],
      prefill: { service: cat.inquiryServiceKey, topic: `${cat.name} (${cat.seats})` },
    });
  }

  for (const std of catalog.safetyStandards) {
    docs.push({
      id: `safety-${std.number}`,
      category: "Safety",
      filterGroup: "fleet",
      title: `Safety standard: ${std.title}`,
      snippet: std.detail,
      body: `${std.title} ${std.detail} DGCA NSOP MRO zero accident insurance`,
      href: "/fleet",
      keywords: ["safety", "dgca", "nsop", "mro", "insurance"],
    });
  }

  // 4. 3D Aircraft Exterior Studies
  for (const ac of aircraft) {
    docs.push({
      id: `aircraft-${ac.slug}`,
      category: "Aircraft 3D",
      filterGroup: "fleet",
      title: `${ac.displayTitle} (${ac.category})`,
      snippet: ac.summary,
      body: `${ac.displayTitle} ${ac.manufacturer} ${ac.model} ${ac.variant} ${ac.category} ${ac.summary} ${ac.overview.join(" ")}`,
      href: `/aircraft/${ac.slug}`,
      keywords: [ac.manufacturer, ac.model, "3d", "aircraft"],
      prefill: { service: "private-jet", aircraftId: ac.id, topic: ac.displayTitle },
    });
  }

  // 4B. 17-Aircraft Charter Fleet Dossiers
  for (const ac of fleetAircraft) {
    docs.push({
      id: `fleet-${ac.slug}`,
      category: "Fleet",
      filterGroup: "fleet",
      title: `${ac.displayTitle} (${ac.classification})`,
      snippet: ac.summary,
      body: [
        ac.displayTitle,
        ac.manufacturer,
        ac.model,
        ac.classification,
        ac.category,
        ac.summary,
        ac.seating.sellablePassengerRange,
        ac.seating.layoutSummary,
        `${ac.cabin.heightLabelMetric} ${ac.cabin.heightLabelImperial}`,
        ac.performance.rangeLabelMetric,
        ac.performance.powerplant,
        ...ac.overview,
        ...ac.amenities.map((am) => am.label),
        ...ac.idealMissions.map((m) => m.title),
      ].join(" "),
      href: `/fleet/${ac.slug}`,
      keywords: [
        ac.manufacturer,
        ac.model,
        ac.classification,
        ac.category,
        ac.seating.sellablePassengerRange,
      ],
      prefill: {
        service: ac.inquiryServiceKey,
        aircraftId: ac.id,
        topic: ac.displayTitle,
      },
    });
  }

  // 5. Travel Options & Who We Fly
  for (const opt of catalog.travelOptions) {
    docs.push({
      id: `option-${opt.number}`,
      category: "Options",
      filterGroup: "services",
      title: `${opt.title}`,
      snippet: opt.detail,
      body: `${opt.title} ${opt.detail} lease contract annual sla discreet travel options`,
      href: "/options",
      keywords: ["options", "lease", "contract", "program"],
      prefill: { service: "decide", topic: opt.title },
    });
  }

  for (const mission of catalog.whoWeFly) {
    docs.push({
      id: `who-${mission.id}`,
      category: "Options",
      filterGroup: "services",
      title: `${mission.label} charter missions`,
      snippet: mission.text,
      body: `${mission.label} ${mission.text}`,
      href: "/options",
      keywords: [mission.label, mission.id, "who we fly"],
      prefill: { service: mission.inquiryServiceKey, topic: mission.label },
    });
  }

  // 6. Pricing
  for (const card of catalog.pricing.cards) {
    docs.push({
      id: `pricing-${card.id}`,
      category: "Pricing",
      filterGroup: "pricing",
      title: `${card.title} - Starting at ${card.startingPrice} ${card.unit}`,
      snippet: `${card.summary} Includes base-to-departure ferry charges and airport handling fees; 18% GST applicable.`,
      body: `${card.title} ${card.startingPrice} ${card.displayPrice} ${card.unit} ${card.summary} ${catalog.pricing.inclusionsAndFootnotes.join(" ")}`,
      href: "/pricing",
      keywords: ["pricing", "cost", "rate", "gst", "ferry", "1.7 lac"],
      prefill: { service: card.serviceKey, topic: `${card.title} Quote` },
    });
  }

  // 7. Jayant Prive Membership
  for (const tier of catalog.membership.tiers) {
    docs.push({
      id: `membership-${tier.id.toLowerCase().replace(/\s+/g, "-")}`,
      category: "Membership",
      filterGroup: "pricing",
      title: `Jayant Prive ${tier.id} (${tier.hours} hrs/year - ${tier.price})`,
      snippet: `${tier.blurb} ${tier.highlights.join(". ")}.`,
      body: `Jayant Prive membership ${tier.id} ${tier.hours} hours ${tier.price} ${tier.blurb} ${tier.highlights.join(" ")} ${catalog.membership.internationalFootnote}`,
      href: "/membership",
      keywords: ["membership", "prive", tier.id, `${tier.hours} hours`, tier.price],
      prefill: {
        service: "private-jet",
        topic: `Jayant Prive ${tier.id} (${tier.hours} hrs/year)`,
      },
    });
  }

  docs.push({
    id: "membership-passenger-hours-rule",
    category: "Membership",
    filterGroup: "pricing",
    title: "Jayant Prive billing rule: only passenger hours on board count",
    snippet: "Empty ferry positioning, landing charges, parking charges, home-to-airport transfers, and private helipad pick-up are included.",
    body: `${catalog.membership.problemItems.map((p) => `${p.title} ${p.detail}`).join(" ")} ${catalog.membership.exampleMath.totalLabel} ${catalog.membership.exampleMath.countedLabel} ${catalog.membership.privileges.map((pr) => `${pr.title} ${pr.detail}`).join(" ")}`,
    href: "/membership",
    keywords: ["membership", "ferry", "landing", "parking", "helipad", "transfers"],
    prefill: { service: "private-jet", topic: "Jayant Prive Membership" },
  });

  // 8. Cancellation & Legal Policies
  docs.push({
    id: "policy-cancellation",
    category: "Policy",
    filterGroup: "policies",
    title: "Charter Refund & Cancellation Policy (80% / 50% / No Refund)",
    snippet: `${catalog.cancellationPolicy.charterTiers.map((t) => `${t.window}: ${t.refund}`).join(" | ")}. Refunds processed in 7 to 14 working days.`,
    body: `${catalog.cancellationPolicy.refundSummary} ${catalog.cancellationPolicy.refundEligibility.join(" ")} ${catalog.cancellationPolicy.charterTiers.map((t) => `${t.window} ${t.refund} ${t.detail}`).join(" ")} ${catalog.cancellationPolicy.exceptions}`,
    href: "/cancellation",
    keywords: ["cancellation", "refund", "72 hours", "48 hours", "weather", "force majeure"],
  });

  docs.push({
    id: "policy-privacy",
    category: "Policy",
    filterGroup: "policies",
    title: "Privacy Notice, Staged Consent & IT Act Compliance",
    snippet: "Only name, phone, and explicit contact permission are required. Details are never forwarded to operators without your permission.",
    body: "Privacy notice staged consent Indian IT Act 2000 IT Rules 2011 access update deletion grievance redressal minimal data collection no passport or card numbers",
    href: "/privacy",
    keywords: ["privacy", "consent", "data", "grievance", "it act"],
  });

  docs.push({
    id: "policy-terms",
    category: "Policy",
    filterGroup: "policies",
    title: "Terms of Use, 15-20 Minute Reporting Window & Role Disclosure",
    snippet: settings.roleDisclosure,
    body: `${settings.roleDisclosure} charter operations baggage reporting 15 to 20 minutes delays weather ATC passenger conduct DGCA MRO passenger insurance liability`,
    href: "/terms",
    keywords: ["terms", "reporting", "baggage", "insurance", "liability"],
  });

  // 9. Global Hubs & Routes
  for (const hub of destinations) {
    const airportText = hub.airports
      .map((a) => `${a.name} ${a.icao} ${a.iata} ${a.role} ${a.fboNotes}`)
      .join(" ");
    docs.push({
      id: `hub-${hub.slug}`,
      category: "Hub",
      filterGroup: "hubs",
      title: `${hub.city}, ${hub.country} (${hub.airports.map((a) => a.icao).join(", ")})`,
      snippet: hub.summary,
      body: `${hub.city} ${hub.country} ${hub.region} ${hub.headline} ${hub.summary} ${hub.citableOverview} ${airportText} ${hub.localNeighbourhoods?.join(" ") || ""}`,
      href: `/destinations/${hub.slug}`,
      keywords: [hub.city, hub.country, ...hub.airports.map((a) => a.icao), ...hub.airports.map((a) => a.iata)],
      prefill: { service: "private-jet", to: hub.city, topic: `${hub.city} Charter` },
    });
  }

  for (const rt of routes) {
    docs.push({
      id: `route-${rt.slug}`,
      category: "Route",
      filterGroup: "hubs",
      title: `${rt.originCity} (${rt.originCode}) to ${rt.destinationCity} (${rt.destinationCode})`,
      snippet: `${rt.indicativeDistanceNm}, ${rt.indicativeFlightTime}. ${rt.summary}`,
      body: `${rt.originCity} ${rt.originCode} ${rt.destinationCity} ${rt.destinationCode} ${rt.regionBand} ${rt.indicativeDistanceNm} ${rt.indicativeFlightTime} ${rt.headline} ${rt.summary} ${rt.citableOverview}`,
      href: `/routes/${rt.slug}`,
      keywords: [rt.originCity, rt.destinationCity, rt.originCode, rt.destinationCode],
      prefill: {
        service: rt.inquiryServiceKey,
        from: rt.originCity,
        to: rt.destinationCity,
        topic: rt.inquiryTopic,
      },
    });
  }

  // 10. Glossary
  for (const term of glossary) {
    docs.push({
      id: `glossary-${term.slug}`,
      category: "Glossary",
      filterGroup: "faqs",
      title: term.term,
      snippet: term.shortDefinition,
      body: `${term.term} ${term.questionHeading} ${term.shortDefinition} ${term.operationalContext} ${term.category}`,
      href: `/glossary#${term.slug}`,
      keywords: ["glossary", term.term, term.category],
    });
  }

  // 11. Desk / Contact / How It Works / About
  docs.push({
    id: "desk-contact",
    category: "Desk",
    filterGroup: "policies",
    title: "24/7 Charter Desk, Departments & New Delhi Office",
    snippet: "General inquiries, Private charter services, Jayant Prive membership, and Emergencies/safety compliance.",
    body: `${catalog.contactDepartments.map((d) => `${d.title} ${d.detail}`).join(" ")} ${catalog.supportHours.map((h) => `${h.label} ${h.value}`).join(" ")} New Delhi Delhi NCR safety compliance`,
    href: "/contact",
    keywords: ["contact", "desk", "24/7", "departments", "support hours", "delhi"],
  });

  docs.push({
    id: "desk-how-it-works",
    category: "Desk",
    filterGroup: "services",
    title: "How It Works: Five-Stage Charter Inquiry & Quote Process",
    snippet: "Share your trip, Jayant confirms permission, licensed carriers verify runway & permit feasibility, then you receive a written quote.",
    body: `${catalog.quoteProcessSteps.map((s) => `${s.title} ${s.detail}`).join(" ")} feasibility checked first written quote formal charter contract before booking`,
    href: "/how-it-works",
    keywords: ["how it works", "process", "quote", "stages", "inquire"],
    prefill: { service: "decide", topic: "Charter Quote Process" },
  });

  docs.push({
    id: "desk-about",
    category: "Desk",
    filterGroup: "policies",
    title: "About Jayant Olhyan & Jayant Charter",
    snippet: settings.founder?.bioSummary || settings.roleDisclosure,
    body: `${settings.founder?.name || "Jayant Olhyan"} ${settings.founder?.credentials || ""} ${settings.founder?.bioSummary || ""} ${settings.roleDisclosure} 500+ cities 30+ aircraft 24/7 desk 1,000+ safe flight hours`,
    href: "/about",
    keywords: ["about", "jayant", "founder", "partnerships"],
  });

  return docs;
}

function getCorpusIndex(): CorpusIndex {
  if (cachedCorpus) return cachedCorpus;

  const docs = buildRawDocuments();
  const df = new Map<string, number>();
  const entries: IndexedEntry[] = [];
  let totalLen = 0;

  for (const doc of docs) {
    const fullText = `${doc.title} ${doc.title} ${doc.keywords.join(" ")} ${doc.body}`;
    const tokens = tokenize(fullText);
    const tf = new Map<string, number>();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) ?? 0) + 1);
    }
    for (const uniqueTok of tf.keys()) {
      df.set(uniqueTok, (df.get(uniqueTok) ?? 0) + 1);
    }
    totalLen += tokens.length;
    entries.push({
      doc,
      vector: embedTextToVector(fullText),
      tf,
      docLen: Math.max(1, tokens.length),
      titleLower: doc.title.toLowerCase(),
    });
  }

  const N = Math.max(1, entries.length);
  const idf = new Map<string, number>();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log(1 + (N - count + 0.5) / (count + 0.5)));
  }

  cachedCorpus = {
    entries,
    idf,
    avgDocLen: totalLen / N,
  };
  return cachedCorpus;
}

export function isAirTaxiQuery(query: string): boolean {
  return /\b(air\s*-?\s*taxi|vayu|citylink|metro\s*connect|intercity\s*express|per\s*seat|shared\s*seat|1,?600)\b/i.test(
    query
  );
}

export const AIR_TAXI_CLARIFICATION =
  "Jayant Charter does not offer shared per-seat Air Taxi services. We arrange exclusive private helicopter charters, light-to-large business jets, chartered airliners (50 to 180 seats), and annual Jayant Prive flying memberships.";

function scoreBm25(
  entry: IndexedEntry,
  queryTokens: string[],
  idf: Map<string, number>,
  avgDocLen: number
): number {
  const k1 = 1.4;
  const b = 0.72;
  let score = 0;
  for (const tok of queryTokens) {
    const freq = entry.tf.get(tok) ?? 0;
    if (freq === 0) continue;
    const termIdf = idf.get(tok) ?? 0.5;
    const denom = freq + k1 * (1 - b + (b * entry.docLen) / avgDocLen);
    score += termIdf * ((freq * (k1 + 1)) / denom);
  }
  return score;
}

export function searchCharterIndex(params: {
  query: string;
  category?: SearchFilterGroup;
  limit?: number;
}): SearchResponsePayload {
  const rawQuery = params.query.trim();
  const limit = Math.min(20, Math.max(1, params.limit ?? 8));
  const category = params.category ?? "all";
  const corpus = getCorpusIndex();
  const notice = isAirTaxiQuery(rawQuery) ? AIR_TAXI_CLARIFICATION : null;

  if (!rawQuery) {
    const defaults = corpus.entries
      .filter((e) => category === "all" || e.doc.filterGroup === category)
      .slice(0, limit)
      .map((e) => ({
        id: e.doc.id,
        category: e.doc.category,
        filterGroup: e.doc.filterGroup,
        title: e.doc.title,
        snippet: e.doc.snippet,
        href: e.doc.href,
        score: 1,
        matchReason: "Featured catalog entry",
        prefill: e.doc.prefill,
      }));
    return {
      query: "",
      engine: "hybrid-local-vector",
      total: defaults.length,
      notice: null,
      results: defaults,
    };
  }

  const queryLower = rawQuery.toLowerCase();
  const queryTokens = tokenize(rawQuery);
  const queryVec = embedTextToVector(rawQuery);

  const candidates = corpus.entries.filter(
    (e) => category === "all" || e.doc.filterGroup === category
  );

  const rawBm25Scores = candidates.map((entry) =>
    scoreBm25(entry, queryTokens, corpus.idf, corpus.avgDocLen)
  );
  const maxBm25 = Math.max(1, ...rawBm25Scores);

  const scored = candidates.map((entry, idx) => {
    const vecSim = Math.max(0, cosineSimilarity(queryVec, entry.vector));
    const bm25Norm = rawBm25Scores[idx] / maxBm25;

    let exactBoost = 0;
    if (entry.titleLower.includes(queryLower)) {
      exactBoost += 0.25;
    } else if (
      queryTokens.some((tok) => tok.length >= 3 && entry.titleLower.includes(tok))
    ) {
      exactBoost += 0.08;
    }

    const totalScore = 0.55 * vecSim + 0.45 * bm25Norm + exactBoost;

    let matchReason = "Semantic match";
    if (exactBoost >= 0.2) matchReason = "Direct title match";
    else if (bm25Norm > vecSim + 0.1) matchReason = "Keyword match";

    return { entry, totalScore, matchReason };
  });

  scored.sort((a, b) => b.totalScore - a.totalScore);

  const filtered = scored.filter((item) => item.totalScore > 0.14).slice(0, limit);

  return {
    query: rawQuery,
    engine: "hybrid-local-vector",
    total: filtered.length,
    notice,
    results: filtered.map(({ entry, totalScore, matchReason }) => ({
      id: entry.doc.id,
      category: entry.doc.category,
      filterGroup: entry.doc.filterGroup,
      title: entry.doc.title,
      snippet: entry.doc.snippet,
      href: entry.doc.href,
      score: Number(totalScore.toFixed(3)),
      matchReason,
      prefill: entry.doc.prefill,
    })),
  };
}

async function fetchGeminiEmbedding(
  text: string,
  apiKey: string
): Promise<number[] | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "models/text-embedding-004",
          content: { parts: [{ text: text.slice(0, 2000) }] },
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { embedding?: { values?: number[] } };
    return Array.isArray(data.embedding?.values) ? data.embedding.values : null;
  } catch {
    return null;
  }
}

async function ensureGeminiCorpusVectors(
  apiKey: string,
  entries: IndexedEntry[]
): Promise<Map<string, number[]> | null> {
  if (cachedGeminiVectors && cachedGeminiVectors.size === entries.length) {
    return cachedGeminiVectors;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const requests = entries.map((e) => ({
      model: "models/text-embedding-004",
      content: { parts: [{ text: `${e.doc.title}. ${e.doc.snippet}` }] },
    }));
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:batchEmbedContents?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requests }),
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      embeddings?: Array<{ values?: number[] }>;
    };
    if (!Array.isArray(data.embeddings) || data.embeddings.length !== entries.length) {
      return null;
    }
    const map = new Map<string, number[]>();
    entries.forEach((e, idx) => {
      const vals = data.embeddings?.[idx]?.values;
      if (Array.isArray(vals)) map.set(e.doc.id, vals);
    });
    cachedGeminiVectors = map;
    return map;
  } catch {
    return null;
  }
}

/**
 * Optional Gemini embedding upgrade with automatic local 256-dim vector + BM25 fallback.
 */
export async function searchCharterIndexHybrid(params: {
  query: string;
  category?: SearchFilterGroup;
  limit?: number;
}): Promise<SearchResponsePayload> {
  const localResult = searchCharterIndex(params);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !params.query.trim()) {
    return localResult;
  }

  const corpus = getCorpusIndex();
  const [queryEmb, corpusMap] = await Promise.all([
    fetchGeminiEmbedding(params.query, apiKey),
    ensureGeminiCorpusVectors(apiKey, corpus.entries),
  ]);

  if (!queryEmb || !corpusMap) {
    return localResult;
  }

  const limit = Math.min(20, Math.max(1, params.limit ?? 8));
  const category = params.category ?? "all";
  const queryLower = params.query.trim().toLowerCase();
  const queryTokens = tokenize(params.query);

  const candidates = corpus.entries.filter(
    (e) => category === "all" || e.doc.filterGroup === category
  );
  const rawBm25Scores = candidates.map((entry) =>
    scoreBm25(entry, queryTokens, corpus.idf, corpus.avgDocLen)
  );
  const maxBm25 = Math.max(1, ...rawBm25Scores);

  const rescored = candidates.map((entry, idx) => {
    const docEmb = corpusMap.get(entry.doc.id);
    const geminiCos = docEmb ? Math.max(0, cosineSimilarity(queryEmb, docEmb)) : 0;
    const localCos = Math.max(0, cosineSimilarity(embedTextToVector(params.query), entry.vector));
    const bm25Norm = rawBm25Scores[idx] / maxBm25;
    const exactBoost = entry.titleLower.includes(queryLower) ? 0.2 : 0;
    const total = 0.45 * geminiCos + 0.25 * localCos + 0.3 * bm25Norm + exactBoost;
    return { entry, total };
  });

  rescored.sort((a, b) => b.total - a.total);
  const top = rescored.filter((item) => item.total > 0.22).slice(0, limit);

  if (top.length === 0) {
    return localResult;
  }

  return {
    query: params.query.trim(),
    engine: "hybrid-gemini-vector",
    total: top.length,
    notice: localResult.notice,
    results: top.map(({ entry, total }) => ({
      id: entry.doc.id,
      category: entry.doc.category,
      filterGroup: entry.doc.filterGroup,
      title: entry.doc.title,
      snippet: entry.doc.snippet,
      href: entry.doc.href,
      score: Number(total.toFixed(3)),
      matchReason: "Gemini semantic + BM25",
      prefill: entry.doc.prefill,
    })),
  };
}
