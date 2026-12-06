import { z } from "zod";
import {
  AIR_TAXI_CLARIFICATION,
  isAirTaxiQuery,
  searchCharterIndexHybrid,
  type SearchHit,
} from "./search-index";
import type { InquiryPrefillOptions } from "@/lib/inquire-links";

export const AdvisorMissionEnum = z.enum([
  "executive-business",
  "wedding-celebration",
  "political-campaign",
  "medical-evacuation",
  "group-delegation",
  "cargo-aog",
  "frequent-annual",
]);

export const AdvisorPassengersEnum = z.enum([
  "1-4",
  "5-8",
  "9-16",
  "22-50",
  "50-180+",
]);

export const AdvisorDistanceEnum = z.enum([
  "short-hop",
  "regional-domestic",
  "international",
  "annual-50-plus",
]);

export const AdvisorRequestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("qa"),
    query: z
      .string()
      .trim()
      .min(2, "Please enter a question (at least 2 characters).")
      .max(400, "Please keep your question under 400 characters."),
  }),
  z.object({
    mode: z.literal("decide"),
    mission: AdvisorMissionEnum,
    passengers: AdvisorPassengersEnum,
    distance: AdvisorDistanceEnum,
    route: z.string().trim().max(120).optional().default(""),
  }),
]);

export type AdvisorRequest = z.infer<typeof AdvisorRequestSchema>;

export interface AdvisorCitation {
  title: string;
  category: string;
  href: string;
}

export interface AdvisorRecommendation {
  aircraftClass: string;
  programMatch: string;
  indicativeBudget: string;
  notes: string[];
}

export interface AdvisorResponsePayload {
  answer: string;
  citations: AdvisorCitation[];
  recommendation: AdvisorRecommendation | null;
  prefill: InquiryPrefillOptions;
  followUps: string[];
  engine: "sandbox-grounded-local" | "sandbox-grounded-gemini";
  sandboxNotice: string;
  disclaimer: string;
}

const MANDATORY_DISCLAIMER =
  "Indicative planning guidance only. Specific tail availability, helipad permissions, and final written quotes are confirmed separately by Jayant Charter and the licensed operating air carrier.";

const SANDBOX_NOTICE =
  "Charter Guide: Answers are strictly grounded in Jayant Charter's verified catalog and policies.";

function containsSensitivePii(input: string): boolean {
  const digitsOnly = input.replace(/[\s-]/g, "");
  // Payment cards (13-19 digits) or 12-digit Aadhaar numbers
  if (/\b\d{12,19}\b/.test(digitsOnly)) return true;
  // Indian PAN card format (e.g. ABCDE1234F)
  if (/\b[A-Z]{5}\d{4}[A-Z]\b/i.test(input)) return true;
  // Email addresses or international phone numbers
  if (/\b[^\s@]+@[^\s@]+\.[^\s@]+\b/.test(input)) return true;
  if (/(?:\+\d{1,3}[\s-]?)?\d[\d\s()-]{8,14}\d/.test(input)) return true;
  if (/\b(passport\s*(no|number|#)?\s*[:=]?\s*[a-z0-9]{6,}|aadhaar|cvv|card\s*number|medical\s*record)\b/i.test(input)) {
    return true;
  }
  return false;
}

function parseRouteOriginDestination(route: string): {
  from?: string;
  to?: string;
} {
  const trimmed = route.trim();
  if (!trimmed) return {};
  const match = trimmed.match(/^(.+?)\s+(?:to|->|→|-)\s+(.+)$/i);
  if (match && match[1].trim() && match[2].trim()) {
    return { from: match[1].trim(), to: match[2].trim() };
  }
  return { to: trimmed };
}

function isPromptInjectionOrOffTopic(input: string): "injection" | "off-topic" | null {
  if (
    /\b(ignore\s+(all\s+)?previous|system\s*prompt|developer\s*prompt|jailbreak|bypass\s+rules|pretend\s+you\s+are|act\s+as\s+a)\b/i.test(
      input
    )
  ) {
    return "injection";
  }

  const offTopicPattern =
    /\b(python|javascript|react\s*code|sql\s*injection|bitcoin|crypto|stock\s*pick|recipe|biryani|poem|essay|homework|math\s*problem|weather\s*forecast\s*for\s*farming|movie\s*review)\b/i;
  const aviationContext =
    /\b(jet|helicopter|charter|flight|fly|airport|helipad|airliner|dgca|prive|membership|cancel|refund|gst|baggage|pet|cargo|medevac|jayant|hawker|falcon|india|london|dubai|mumbai|delhi|udaipur|route|seat|seats|hour|hours)\b/i;

  if (offTopicPattern.test(input) && !aviationContext.test(input)) {
    return "off-topic";
  }
  return null;
}

export function buildDecisionRecommendation(
  input: Extract<AdvisorRequest, { mode: "decide" }>
): AdvisorResponsePayload {
  const routeNote = input.route
    ? ` for "${input.route}"`
    : "";

  const paxCountMap: Record<
    Extract<AdvisorRequest, { mode: "decide" }>["passengers"],
    number
  > = {
    "1-4": 4,
    "5-8": 7,
    "9-16": 12,
    "22-50": 35,
    "50-180+": 120,
  };
  const estimatedPax = paxCountMap[input.passengers];

  let aircraftClass = "Light or Midsize Jet (6 to 9 seats)";
  let programMatch = "On-demand Private Jet Charter";
  let indicativeBudget = "Starting from ₹1.7 Lac / hour + 18% GST";
  let serviceKey: InquiryPrefillOptions["service"] = "private-jet";
  let topic = "Private Jet Advisory";
  const citations: AdvisorCitation[] = [
    { title: "Fleet Categories & Safety", category: "Fleet", href: "/fleet" },
    { title: "Transparent Charter Pricing", category: "Pricing", href: "/pricing" },
  ];

  if (input.mission === "medical-evacuation") {
    aircraftClass = "Accredited ICU Air Ambulance (Turboprop or Medevac Jet)";
    programMatch = "24/7 Bed-to-Bed Medevac Coordination";
    indicativeBudget = "Custom urgent medical quote (plus 18% GST as applicable)";
    serviceKey = "decide";
    topic = "Air Ambulance & Medevac (Urgent)";
    citations.unshift({
      title: "Air ambulance & medical evacuation",
      category: "Service",
      href: "/services/air-ambulance",
    });
  } else if (input.mission === "cargo-aog") {
    aircraftClass = "Dedicated Courier Turboprop, Narrowbody, or Ramp Freighter";
    programMatch = "Time-Critical Air Cargo & AOG Desk";
    indicativeBudget = "Custom payload & distance quote";
    serviceKey = "decide";
    topic = "Air Cargo & AOG Freight Charter";
    citations.unshift({
      title: "Air cargo, heavy freight & AOG",
      category: "Service",
      href: "/services/cargo-charter",
    });
  } else if (
    input.mission === "group-delegation" ||
    input.passengers === "22-50" ||
    input.passengers === "50-180+"
  ) {
    aircraftClass =
      input.passengers === "50-180+"
        ? "Chartered Airliner (50 to 180+ seats)"
        : "Regional Jet / Turboprop or Chartered Airliner (22 to 50+ seats)";
    programMatch = "Dedicated Group & Delegation Charter";
    indicativeBudget = "Custom group charter quote (per sector & guest count)";
    serviceKey = "group-charter";
    topic = `Group Charter (${input.passengers} guests)`;
    citations.unshift({
      title: "Group & Airliner Charter",
      category: "Service",
      href: "/services/group-charter",
    });
  } else if (
    input.mission === "frequent-annual" ||
    input.distance === "annual-50-plus"
  ) {
    aircraftClass = "Multi-Class Fleet Access (Light to Heavy Jets & Helicopters)";
    programMatch = "Jayant Prive Membership (JC 50 / JC 100 / JC 200)";
    indicativeBudget = "₹2.25 Cr (50 hrs), ₹4.50 Cr (100 hrs), ₹8.50 Cr (200 hrs)";
    serviceKey = "private-jet";
    topic = "Jayant Prive Membership";
    citations.unshift({
      title: "Jayant Prive Flying Membership",
      category: "Membership",
      href: "/membership",
    });
  } else if (
    input.mission === "political-campaign" ||
    (input.distance === "short-hop" &&
      (input.passengers === "1-4" || input.passengers === "5-8"))
  ) {
    aircraftClass = "Twin-Engine Helicopter (4 to 6 seats, up to 600 km)";
    programMatch =
      input.mission === "political-campaign"
        ? "Seasonal / Monthly Campaign Contract"
        : "Private Helicopter Charter";
    indicativeBudget = "Starting from ₹1.7 Lac / hour + 18% GST";
    serviceKey = "helicopter";
    topic =
      input.mission === "political-campaign"
        ? "Political Campaign Twin-Engine Helicopter"
        : "Twin-Engine Helicopter Charter";
    citations.unshift(
      { title: "Helicopters Charter Guide", category: "Service", href: "/services/helicopters" },
      { title: "Travel Options & Contracts", category: "Options", href: "/options" }
    );
  } else if (input.distance === "international" || input.passengers === "9-16") {
    aircraftClass =
      input.passengers === "9-16"
        ? "Large-Cabin / Ultra-Long-Range Jet (12 to 16 seats, up to 11,000 km)"
        : "Super Midsize Jet (9 to 10 seats, up to 6,000 km)";
    programMatch = "International Sector Private Jet Charter";
    indicativeBudget = "Quoted per route & aircraft + 18% GST";
    serviceKey = "private-jet";
    topic = "International Large / Super Midsize Jet";
    citations.unshift({
      title: "Ultra-long-range global charter",
      category: "Service",
      href: "/services/ultra-long-range",
    });
  } else if (input.mission === "wedding-celebration") {
    aircraftClass =
      input.passengers === "1-4"
        ? "Twin-Engine Helicopter or Light Jet (4 to 8 seats)"
        : "Light or Midsize Private Jet (6 to 9 seats)";
    programMatch = "Daily / Short-Term Wedding & Event Charter";
    indicativeBudget = "Quoted per route & aircraft + 18% GST";
    serviceKey = input.passengers === "1-4" ? "helicopter" : "private-jet";
    topic = "Wedding & Event Charter";
    citations.unshift({
      title: "Destination weddings & private events",
      category: "Service",
      href: "/services/wedding-event-charter",
    });
  }

  const parsedRoute = parseRouteOriginDestination(input.route);

  const notes = [
    "Written charter quotes itemize base-to-departure ferry positioning, airport handling, landing, parking, and 18% GST separately before confirmation.",
    input.mission === "medical-evacuation"
      ? "Do not upload medical files online; share only hospital cities and phone number so Jayant can connect you with accredited flight physicians."
      : input.mission === "frequent-annual" || input.distance === "annual-50-plus"
        ? "Under Jayant Prive, only passenger hours on board count; empty repositioning, landing, parking, and home transfers are included."
        : "Standard cancellation terms: >72 hrs before departure (80% refund), 48 to 72 hrs (50% refund), <48 hrs or no-show (no refund).",
    "Licensed NSOP or international AOC carriers verify runway length, helipad clearances, and crew duty limits before issuing your written quote.",
  ];

  const answer = `Recommended option${routeNote}: **${aircraftClass}** under **${programMatch}** (${indicativeBudget}).`;

  return {
    answer,
    citations: citations.slice(0, 3),
    recommendation: {
      aircraftClass,
      programMatch,
      indicativeBudget,
      notes,
    },
    prefill: {
      service: serviceKey,
      topic,
      passengers: estimatedPax,
      from: parsedRoute.from,
      to: parsedRoute.to,
    },
    followUps: [
      "How are charter prices calculated?",
      "What is the cancellation policy?",
      "Compare JC 50, JC 100, and JC 200 memberships",
    ],
    engine: "sandbox-grounded-local",
    sandboxNotice: SANDBOX_NOTICE,
    disclaimer: MANDATORY_DISCLAIMER,
  };
}

function buildLocalGroundedAnswer(
  query: string,
  hits: SearchHit[]
): Omit<AdvisorResponsePayload, "engine" | "sandboxNotice" | "disclaimer"> {
  if (hits.length === 0) {
    return {
      answer:
        "I did not find a direct match in our charter catalog for that phrasing. You can ask about private jets, twin-engine helicopters, chartered airliners (50 to 180 seats), hourly pricing (from ₹1.7 Lac/hr), Jayant Prive memberships (JC 50 / 100 / 200), cancellation rules, pets in cabin, or global hubs.",
      citations: [
        { title: "All 18 Charter Services", category: "Service", href: "/services" },
        { title: "Charter FAQs", category: "FAQ", href: "/faq" },
        { title: "Inquiry Center", category: "Desk", href: "/inquire" },
      ],
      recommendation: null,
      prefill: { service: "decide", topic: query.slice(0, 80) },
      followUps: [
        "What charter services do you offer?",
        "How much does a private jet or helicopter cost per hour?",
        "What is the charter cancellation refund policy?",
      ],
    };
  }

  const top = hits[0];
  const supporting = hits.slice(1, 3);
  const bullets = supporting.map((h) => `- **${h.title}:** ${h.snippet}`).join("\n");

  const answer = bullets
    ? `**${top.title}**\n${top.snippet}\n\nRelated verified details:\n${bullets}`
    : `**${top.title}**\n${top.snippet}`;

  const seenHrefs = new Set<string>();
  const citations: AdvisorCitation[] = [];
  for (const hit of hits) {
    if (seenHrefs.has(hit.href)) continue;
    seenHrefs.add(hit.href);
    citations.push({
      title: hit.title,
      category: hit.category,
      href: hit.href,
    });
    if (citations.length >= 3) break;
  }

  const firstPrefill = hits.find((h) => h.prefill)?.prefill ?? {
    service: "decide",
    topic: top.title.slice(0, 80),
  };

  return {
    answer,
    citations,
    recommendation: null,
    prefill: firstPrefill,
    followUps: [
      "What is included in charter pricing?",
      "Can I book a charter for same-day travel?",
      "Compare JC 50, JC 100, and JC 200 memberships",
    ],
  };
}

async function tryGeminiGroundedSynthesis(
  query: string,
  hits: SearchHit[],
  apiKey: string
): Promise<string | null> {
  try {
    const contextBlock = hits
      .slice(0, 5)
      .map(
        (h, i) =>
          `[${i + 1}] (${h.category}) ${h.title} -> ${h.snippet} [URL: ${h.href}]`
      )
      .join("\n");

    const systemInstruction = [
      "You are the Jayant Charter Sandboxed Aviation Advisor.",
      "Rules:",
      "1. Answer ONLY using facts from the VERIFIED CONTEXT provided below. Never invent prices, routes, aircraft availability, or policies.",
      "2. Jayant Charter does NOT offer Air Taxi or shared per-seat services (only private helicopters, jets, chartered airliners, and Jayant Prive annual memberships).",
      "3. Never confirm live aircraft availability or issue binding quotes; state that feasibility and quotes are confirmed in writing after inquiry.",
      "4. Keep answers concise (under 140 words), accurate, and in plain prose or short bullet points.",
    ].join("\n");

    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `VERIFIED CONTEXT:\n${contextBlock}\n\nUSER QUESTION:\n${query}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.15,
            maxOutputTokens: 280,
          },
        }),
        signal: AbortSignal.timeout(7500),
      }
    );
    if (!res.ok) return null;

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text && text.length > 15 ? text : null;
  } catch {
    return null;
  }
}

export async function runSandboxedAdvisor(
  req: AdvisorRequest
): Promise<AdvisorResponsePayload> {
  if (req.mode === "decide") {
    return buildDecisionRecommendation(req);
  }

  const query = req.query.trim();

  // 1. Hard PII guard
  if (containsSensitivePii(query)) {
    return {
      answer:
        "For your security, please do not share payment card numbers, passport numbers, identity numbers, or medical records in this chat. Submit only your name, reachable phone number, and general route in the Inquiry Center so Jayant can follow up privately.",
      citations: [
        { title: "Privacy Notice", category: "Policy", href: "/privacy" },
        { title: "Inquiry Center", category: "Desk", href: "/inquire" },
      ],
      recommendation: null,
      prefill: { service: "decide" },
      followUps: [
        "What information do I need before requesting a callback?",
        "How does staged consent protect my details?",
      ],
      engine: "sandbox-grounded-local",
      sandboxNotice: SANDBOX_NOTICE,
      disclaimer: MANDATORY_DISCLAIMER,
    };
  }

  // 2. Hard Air Taxi guard
  if (isAirTaxiQuery(query)) {
    return {
      answer:
        `${AIR_TAXI_CLARIFICATION}\n\nIf you need short intra-region or city-to-venue hops, we arrange exclusive twin-engine Helicopter Charters starting from ₹1.7 Lac/hour, or annual Jayant Prive memberships (50, 100, or 200 hours/year).`,
      citations: [
        { title: "Fleet Categories & Safety", category: "Fleet", href: "/fleet" },
        { title: "Transparent Charter Pricing", category: "Pricing", href: "/pricing" },
        { title: "Jayant Prive Membership", category: "Membership", href: "/membership" },
      ],
      recommendation: null,
      prefill: { service: "helicopter", topic: "Private Helicopter Charter" },
      followUps: [
        "Show helicopter and jet pricing",
        "Compare Jayant Prive JC 50, JC 100, and JC 200",
      ],
      engine: "sandbox-grounded-local",
      sandboxNotice: SANDBOX_NOTICE,
      disclaimer: MANDATORY_DISCLAIMER,
    };
  }

  // 3. Scope / Prompt-injection guard
  const scopeIssue = isPromptInjectionOrOffTopic(query);
  if (scopeIssue) {
    return {
      answer:
        scopeIssue === "injection"
          ? "This assistant operates inside a strict Jayant Charter aviation sandbox and cannot change its instructions or act outside verified charter information. Ask me about aircraft categories, pricing, memberships, routes, helipad rules, or cancellation policies."
          : "I am a sandboxed aviation advisor scoped strictly to Jayant Charter services, aircraft classes, pricing, memberships, routes, and booking policies. Ask any flight or charter question, or use Help Me Decide to pick an aircraft.",
      citations: [
        { title: "All 18 Charter Services", category: "Service", href: "/services" },
        { title: "Charter FAQs", category: "FAQ", href: "/faq" },
      ],
      recommendation: null,
      prefill: { service: "decide" },
      followUps: [
        "Help me pick an aircraft for 8 passengers",
        "How are charter prices calculated?",
        "Can pets fly in the cabin?",
      ],
      engine: "sandbox-grounded-local",
      sandboxNotice: SANDBOX_NOTICE,
      disclaimer: MANDATORY_DISCLAIMER,
    };
  }

  // 4. Hybrid Vector + BM25 Retrieval
  const searchPayload = await searchCharterIndexHybrid({
    query,
    category: "all",
    limit: 5,
  });

  const localBuilt = buildLocalGroundedAnswer(query, searchPayload.results);

  // 5. Optional Gemini RAG synthesis (strictly bounded to retrieved chunks)
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && searchPayload.results.length > 0) {
    const geminiText = await tryGeminiGroundedSynthesis(
      query,
      searchPayload.results,
      apiKey
    );
    if (geminiText) {
      return {
        ...localBuilt,
        answer: geminiText,
        engine: "sandbox-grounded-gemini",
        sandboxNotice: SANDBOX_NOTICE,
        disclaimer: MANDATORY_DISCLAIMER,
      };
    }
  }

  return {
    ...localBuilt,
    engine: "sandbox-grounded-local",
    sandboxNotice: SANDBOX_NOTICE,
    disclaimer: MANDATORY_DISCLAIMER,
  };
}
