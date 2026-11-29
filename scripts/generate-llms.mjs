import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const contentDir = path.join(root, "content");
const publicDir = path.join(root, "public");

const rawSiteOrigin =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.CONTEXT === "production" ? process.env.URL : "") ||
  "";
const siteOrigin = rawSiteOrigin.replace(/\/+$/, "");
const withOrigin = (routePath) =>
  siteOrigin ? `${siteOrigin}${routePath}` : routePath;

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(contentDir, file), "utf8"));
}

const site = readJson("site-settings.json");
const services = readJson("services.json")
  .filter((s) => s.status === "published")
  .sort((a, b) => a.featuredOrder - b.featuredOrder);
const destinations = readJson("destinations.json").filter(
  (d) => d.status === "published"
);
const routes = readJson("routes.json").filter((r) => r.status === "published");
const aircraft = readJson("aircraft.json")
  .filter((a) => a.status === "published")
  .sort((a, b) => a.featuredOrder - b.featuredOrder);
const glossary = readJson("glossary.json").filter(
  (g) => g.status === "published"
);
const faqs = readJson("faqs.json");

// 1. Curated public/llms.txt covering 100% of published public pages
const llmsLines = [
  `# ${site.brandName}`,
  `> ${site.roleDisclosure}`,
  "",
  "## Service Role & Operating Principles",
  "- Jayant Charter receives every inquiry directly (founder-led desk in New Delhi, Delhi NCR) and verifies route, runway, slot, permit, and payload feasibility before written options are issued.",
  "- Flights are quoted, contracted, and operated worldwide by licensed air carriers identified clearly before confirmation.",
  "- Aircraft displayed on the site (Hawker 4000, Dassault Falcon 2000 Classic) are illustrative exterior studies, never an owned fleet claim.",
  "",
  "## Core Hubs, Tools & Documentation",
  `- [Home](${withOrigin("/")}): Opening cabin-window experience, 3D planform blueprint, charter disciplines, FAQs, and global corridor globe`,
  `- [All ${services.length} Charter Services](${withOrigin("/services")}): Worldwide passenger, urgent mission-critical, events, lifestyle, and bespoke aviation services`,
  `- [${destinations.length} Global Aviation Hubs](${withOrigin("/destinations")}): Major private jet airports, FBO guidance, and regional charter hubs worldwide`,
  `- [${routes.length} Flagship Charter Corridors](${withOrigin("/routes")}): Transatlantic, European, Middle Eastern, South Asian, and Asia-Pacific charter sector guides`,
  `- [Interactive 3D Aircraft Showroom](${withOrigin("/aircraft")}): Real-time 3D Hawker 4000 and Dassault Falcon 2000 Classic exterior studies and comparison table`,
  ...aircraft.map(
    (ac) =>
      `- [${ac.displayTitle} 3D Exterior Study](${withOrigin(`/aircraft/${ac.slug}`)}): ${ac.summary}`
  ),
  `- [How It Works](${withOrigin("/how-it-works")}): Five-stage inquiry, permissioned handoff, feasibility check, and carrier confirmation workflow`,
  `- [Private Aviation & Charter Glossary](${withOrigin("/glossary")}): ${glossary.length} plain-language operational definitions (AOC, FBO, DGCA NSOP, empty legs, cabotage, ACMI, medevac)`,
  `- [About ${site.founder?.name || "Jayant"} & Desk](${withOrigin("/about")}): Founder-led inquiry accountability, client profiles, and carrier transparency`,
  `- [Inquiry Center](${withOrigin("/inquire")}): Direct callback and itinerary intake (only name, reachable phone, and consent required)`,
  `- [Privacy Notice](${withOrigin("/privacy")}): Staged permission before onward sharing and minimal data collection rules`,
  `- [Terms and Role Disclosure](${withOrigin("/terms")}): Intermediary role terms, illustrative aircraft disclosures, and third-party asset attributions`,
  "",
  "## Direct Salesperson & Brochure Handoff",
  `- This digital brochure showcases charter disciplines, airport hubs, corridors, and 3D exterior studies so prospective flyers can understand how missions are arranged before speaking directly with ${site.founder?.name || "Jayant Olhyan"} via ${withOrigin("/inquire")}.`,
  "- Submitting an inquiry never obligates a booking and does not reserve a tail until a licensed operating air carrier confirms feasibility and written pricing.",
  "",
  `## Worldwide Charter Services (${services.length} Disciplines)`,
  ...services.map(
    (s) => `- [${s.title}](${withOrigin(`/services/${s.slug}`)}): ${s.shortSummary}`
  ),
  "",
  `## Global Aviation Hubs (${destinations.length} Cities & Regions)`,
  ...destinations.map(
    (d) =>
      `- [${d.city}, ${d.country}](${withOrigin(`/destinations/${d.slug}`)}): ${d.airports.map((a) => `${a.name} (${a.icao})`).join(", ")}`
  ),
  "",
  `## Flagship Charter Corridors (${routes.length} Routes)`,
  ...routes.map(
    (r) =>
      `- [${r.originCity} to ${r.destinationCity}](${withOrigin(`/routes/${r.slug}`)}): ${r.indicativeDistanceNm}, ${r.indicativeFlightTime} (${r.originCode} to ${r.destinationCode})`
  ),
  "",
  "## Full Context",
  `- [Full Site Reference Dump](${withOrigin("/llms-full.txt")}): Complete structured Markdown reference covering every service, airport hub, charter corridor, aircraft study, glossary term, and FAQ.`,
];

fs.writeFileSync(
  path.join(publicDir, "llms.txt"),
  llmsLines.join("\n") + "\n",
  "utf8"
);

// 2. Comprehensive public/llms-full.txt for deep LLM context
const fullLines = [
  `# ${site.brandName} - Complete Reference Context`,
  "",
  `> ${site.roleDisclosure}`,
  "",
  `Operating Desk: ${site.localBusiness?.locality || "New Delhi"}, ${site.localBusiness?.region || "Delhi NCR"}, ${site.localBusiness?.country || "IN"} (${site.timezone})`,
  `Founder: ${site.founder?.name || "Jayant Olhyan"} (${site.founder?.role || "Founder, Jayant Charter"})`,
  "",
  "---",
  "",
  "## 1. Worldwide Charter Services",
  "",
];

for (const s of services) {
  fullLines.push(`### ${s.title} (/services/${s.slug})`);
  fullLines.push(`Category: ${s.categoryLabel}`);
  fullLines.push(s.citableDefinition);
  fullLines.push("");
  fullLines.push("Typical aircraft classes:");
  for (const cls of s.typicalAircraftClasses) {
    fullLines.push(`- ${cls.name} (${cls.typicalRange}): ${cls.role}`);
  }
  fullLines.push("");
  fullLines.push("Verification standards:");
  for (const std of s.operationalStandards) {
    fullLines.push(`- ${std}`);
  }
  fullLines.push("");
}

fullLines.push("---", "", "## 2. Global Aviation Hubs", "");
for (const d of destinations) {
  fullLines.push(`### ${d.city}, ${d.country} (/destinations/${d.slug})`);
  fullLines.push(`Region: ${d.region} | Regulatory framework: ${d.regulatoryFramework}`);
  fullLines.push(d.citableOverview);
  if (d.localInsights) {
    fullLines.push("");
    fullLines.push(d.localInsights);
  }
  if (d.localNeighbourhoods?.length) {
    fullLines.push(`Key districts: ${d.localNeighbourhoods.join(", ")}`);
  }
  fullLines.push("Airports / Heliports:");
  for (const ap of d.airports) {
    fullLines.push(`- ${ap.name} (${ap.icao} / ${ap.iata}) - ${ap.role}: ${ap.fboNotes}`);
  }
  if (d.faqs?.length) {
    fullLines.push("Hub FAQs:");
    for (const f of d.faqs) {
      fullLines.push(`- Q: ${f.question} A: ${f.answer}`);
    }
  }
  fullLines.push("");
}

fullLines.push("---", "", "## 3. Flagship Charter Corridors", "");
for (const r of routes) {
  fullLines.push(
    `### ${r.originCity} (${r.originCode}) to ${r.destinationCity} (${r.destinationCode}) (/routes/${r.slug})`
  );
  fullLines.push(
    `Band: ${r.regionBand} | Indicative distance: ${r.indicativeDistanceNm} | Indicative flight time: ${r.indicativeFlightTime}`
  );
  fullLines.push(r.citableOverview);
  fullLines.push(`Departure options: ${r.airportPairing.departureOptions.join(", ")}`);
  fullLines.push(`Arrival options: ${r.airportPairing.arrivalOptions.join(", ")}`);
  for (const cls of r.recommendedAircraftClasses) {
    fullLines.push(`- ${cls.category} (${cls.typicalEndurance}): ${cls.cabinFit}`);
  }
  if (r.faqs?.length) {
    for (const f of r.faqs) {
      fullLines.push(`- Q: ${f.question} A: ${f.answer}`);
    }
  }
  fullLines.push("");
}

fullLines.push("---", "", "## 4. Illustrative Aircraft Exterior Studies", "");
for (const ac of aircraft) {
  fullLines.push(`### ${ac.displayTitle} (/aircraft/${ac.slug})`);
  fullLines.push(`${ac.manufacturer} | ${ac.category} | ${ac.variant}`);
  fullLines.push(ac.summary);
  for (const spec of ac.specifications) {
    fullLines.push(
      `- ${spec.label}: ${spec.value}${spec.unit ? " " + spec.unit : ""} (${spec.qualification})`
    );
  }
  fullLines.push(`Disclaimer: ${ac.disclaimer}`);
  fullLines.push("");
}

fullLines.push("---", "", "## 5. Private Aviation & Charter Glossary (/glossary)", "");
for (const term of glossary) {
  fullLines.push(`### ${term.term}`);
  fullLines.push(term.shortDefinition);
  fullLines.push(term.operationalContext);
  fullLines.push("");
}

fullLines.push("---", "", "## 6. Core Frequently Asked Questions", "");
for (const f of faqs) {
  fullLines.push(`- **${f.question}**: ${f.answer}`);
}

fs.writeFileSync(
  path.join(publicDir, "llms-full.txt"),
  fullLines.join("\n") + "\n",
  "utf8"
);

console.log(
  `Generated public/llms.txt (${llmsLines.length} lines) and public/llms-full.txt (${fullLines.length} lines).`
);
