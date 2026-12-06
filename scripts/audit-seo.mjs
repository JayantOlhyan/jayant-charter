const BASE_URL = (process.env.AUDIT_URL || "http://localhost:3110").replace(
  /\/+$/,
  ""
);

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

const DEPRECATED_SCHEMA_TYPES = [
  "HowTo",
  "SpecialAnnouncement",
  "VehicleListing",
  "ClaimReview",
  "PracticeProblem",
];

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

function extractMainText(html) {
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  return stripTags(mainMatch ? mainMatch[1] : html);
}

function extractMetaContent(html, attr, name) {
  const tags = html.match(/<meta\s+[^>]*>/gi) || [];
  for (const tag of tags) {
    const attrRe = new RegExp(`${attr}=["']${name}["']`, "i");
    if (attrRe.test(tag)) {
      const contentMatch = tag.match(/content=["']([^"']*)["']/i);
      if (contentMatch) return decodeEntities(contentMatch[1]);
    }
  }
  return null;
}

function ngramOverlap(textA, textB, n = 5) {
  const tok = (t) =>
    t
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
  const wA = tok(textA);
  const wB = tok(textB);
  const grams = (arr) => {
    const s = new Set();
    for (let i = 0; i <= arr.length - n; i++) {
      s.add(arr.slice(i, i + n).join(" "));
    }
    return s;
  };
  const gA = grams(wA);
  const gB = grams(wB);
  if (gA.size === 0 || gB.size === 0) return 0;
  let shared = 0;
  for (const g of gA) {
    if (gB.has(g)) shared++;
  }
  return shared / Math.min(gA.size, gB.size);
}

async function main() {
  const failures = [];
  const warnings = [];
  const report = {
    totalPages: 0,
    fleetPagesCount: 0,
    adminNoindexOk: true,
    aiBotsOk: true,
    securityHeadersOk: true,
    llmsCoveragePct: 0,
    minWordCount: Infinity,
    maxClickDepth: 0,
    orphanPages: [],
    maxDestinationOverlapPct: 0,
    maxRouteOverlapPct: 0,
    maxFleetOverlapPct: 0,
  };

  // 1. Check security & noindex headers on /, /__forms.html, /api/health
  const homeRes = await fetch(`${BASE_URL}/`, { redirect: "manual" });
  const requiredHeaders = [
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "content-security-policy",
  ];
  for (const hdr of requiredHeaders) {
    if (!homeRes.headers.get(hdr)) {
      report.securityHeadersOk = false;
      failures.push(`/: missing security header "${hdr}"`);
    }
  }

  const formsRes = await fetch(`${BASE_URL}/__forms.html`, { redirect: "manual" });
  if (formsRes.status !== 200) {
    failures.push(`/__forms.html returned ${formsRes.status} (expected 200)`);
  }
  const formsRobotsHdr = (formsRes.headers.get("x-robots-tag") || "").toLowerCase();
  if (!formsRobotsHdr.includes("noindex")) {
    failures.push(`/__forms.html missing X-Robots-Tag: noindex header`);
  }

  const healthRes = await fetch(`${BASE_URL}/api/health`, { redirect: "manual" });
  if (healthRes.status !== 200) {
    failures.push(`/api/health returned ${healthRes.status} (expected 200)`);
  }
  const healthCacheHdr = (healthRes.headers.get("cache-control") || "").toLowerCase();
  if (!healthCacheHdr.includes("no-store")) {
    failures.push(`/api/health missing Cache-Control: no-store header (got "${healthCacheHdr}")`);
  }
  const healthRobotsHdr = (healthRes.headers.get("x-robots-tag") || "").toLowerCase();
  if (!healthRobotsHdr.includes("noindex")) {
    failures.push(`/api/health missing X-Robots-Tag: noindex header`);
  }

  // 2. Check robots.txt
  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  const robotsText = await robotsRes.text();
  if (robotsRes.status !== 200) {
    failures.push(`robots.txt returned ${robotsRes.status}`);
  }
  for (const bot of AI_BOTS) {
    if (!robotsText.includes(bot)) {
      warnings.push(`robots.txt does not mention ${bot} (likely preview mode SITE_INDEXABLE!=true)`);
    }
  }
  if (!robotsText.includes("Disallow: /\n") && !robotsText.includes("Content-Signal:")) {
    failures.push(`robots.txt in indexable mode is missing Content-Signal directives`);
  }
  if (!robotsText.includes("Disallow: /admin") || !robotsText.includes("Disallow: /admin/")) {
    failures.push(`robots.txt is missing "Disallow: /admin" / "Disallow: /admin/" rules`);
  }

  // 2B. Verify /admin/fleet sends noindex header
  const adminRes = await fetch(`${BASE_URL}/admin/fleet`, { redirect: "manual" });
  const adminRobotsHdr = (adminRes.headers.get("x-robots-tag") || "").toLowerCase();
  if (!adminRobotsHdr.includes("noindex")) {
    report.adminNoindexOk = false;
    failures.push(`/admin/fleet missing X-Robots-Tag: noindex header`);
  }

  // 3. Check AI crawler User-Agents receive 200 on /
  for (const bot of AI_BOTS) {
    const res = await fetch(`${BASE_URL}/`, {
      headers: { "User-Agent": bot },
    });
    if (res.status !== 200) {
      report.aiBotsOk = false;
      failures.push(`AI bot User-Agent ${bot} received HTTP ${res.status} on /`);
    }
  }

  // 4. Check soft-404 returns 404
  const notFoundRes = await fetch(`${BASE_URL}/nonexistent-seo-verification-slug`);
  if (notFoundRes.status !== 404) {
    failures.push(`Soft-404 check failed: /nonexistent-seo-verification-slug returned ${notFoundRes.status}`);
  }

  // 5. Fetch sitemap.xml & verify modern XML + image sitemap hygiene
  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  const sitemapXml = await sitemapRes.text();
  if (sitemapRes.status !== 200) {
    failures.push(`sitemap.xml returned ${sitemapRes.status}`);
  }
  if (/<priority>|<changefreq>/i.test(sitemapXml)) {
    failures.push(`sitemap.xml contains deprecated <priority> or <changefreq> tags`);
  }
  if (!/<image:loc>/i.test(sitemapXml)) {
    failures.push(`sitemap.xml is missing <image:loc> image sitemap entries`);
  }

  const locMatches = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) =>
    m[1].trim()
  );
  let sitemapOrigin = "";
  const paths = locMatches.map((u) => {
    try {
      const parsed = new URL(u);
      if (!sitemapOrigin) sitemapOrigin = parsed.origin;
      return parsed.pathname || "/";
    } catch {
      return u;
    }
  });
  report.totalPages = paths.length;
  if (paths.length === 0) {
    failures.push(`sitemap.xml returned 0 <loc> entries`);
  }

  // 6. Check llms.txt & llms-full.txt coverage (accepts relative or origin-qualified links)
  const llmsRes = await fetch(`${BASE_URL}/llms.txt`);
  const llmsText = await llmsRes.text();
  const llmsFullRes = await fetch(`${BASE_URL}/llms-full.txt`);
  if (llmsRes.status !== 200) failures.push(`llms.txt returned ${llmsRes.status}`);
  if (llmsFullRes.status !== 200) failures.push(`llms-full.txt returned ${llmsFullRes.status}`);

  const covered = paths.filter((p) => {
    if (llmsText.includes(`(${p})`)) return true;
    if (sitemapOrigin && llmsText.includes(`(${sitemapOrigin}${p})`)) return true;
    return false;
  }).length;
  report.llmsCoveragePct = Math.round((covered / Math.max(1, paths.length)) * 100);
  if (report.llmsCoveragePct < 90) {
    failures.push(`llms.txt covers only ${report.llmsCoveragePct}% of sitemap pages (<90%)`);
  }

  // 7. Crawl every sitemap page & collect internal link graph + on-page checks
  const seenTitles = new Map();
  const seenDescriptions = new Map();
  const inboundCount = new Map(paths.map((p) => [p, 0]));
  const adj = new Map(paths.map((p) => [p, new Set()]));
  const destTexts = new Map();
  const routeTexts = new Map();
  const fleetTexts = new Map();

  for (const p of paths) {
    const res = await fetch(`${BASE_URL}${p}`, { redirect: "manual" });
    if (res.status !== 200) {
      failures.push(`${p}: expected HTTP 200, got ${res.status}`);
      continue;
    }
    const html = await res.text();

    // Microdata check
    if (/\bitemscope\b|\bitemtype\b/i.test(html)) {
      failures.push(`${p}: contains legacy microdata (itemscope/itemtype)`);
    }

    // Agentic Browsing / semantic landmark + clickable div check
    for (const landmark of ["<header", "<nav", "<main", "<footer"]) {
      if (!html.toLowerCase().includes(landmark)) {
        failures.push(`${p}: missing semantic landmark ${landmark}>`);
      }
    }
    if (/<div[^>]+onClick=/i.test(html)) {
      failures.push(`${p}: contains clickable <div> element; use <button> or <a>`);
    }

    // Title
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeEntities(titleMatch[1].trim()) : "";
    if (!title) {
      failures.push(`${p}: missing <title>`);
    } else {
      if (title.length < 50 || title.length > 60) {
        failures.push(`${p}: <title> length ${title.length} outside 50-60 ("${title}")`);
      }
      if (seenTitles.has(title)) {
        failures.push(`${p}: duplicate <title> with ${seenTitles.get(title)} ("${title}")`);
      }
      seenTitles.set(title, p);
    }

    // Meta description
    const desc = extractMetaContent(html, "name", "description") || "";
    if (!desc) {
      failures.push(`${p}: missing meta description`);
    } else {
      if (desc.length < 140 || desc.length > 160) {
        failures.push(`${p}: meta description length ${desc.length} outside 140-160`);
      }
      if (seenDescriptions.has(desc)) {
        failures.push(`${p}: duplicate meta description with ${seenDescriptions.get(desc)}`);
      }
      seenDescriptions.set(desc, p);
    }

    // Canonical
    const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
    if (!canonicalMatch) {
      failures.push(`${p}: missing canonical link tag`);
    } else {
      const canHref = canonicalMatch[1];
      if (!canHref.endsWith(p === "/" ? "/" : p) && !(p === "/" && !canHref.endsWith("/"))) {
        try {
          const canPath = new URL(canHref).pathname;
          if (canPath !== p) {
            failures.push(`${p}: canonical path mismatch (${canPath})`);
          }
        } catch {
          failures.push(`${p}: invalid canonical URL (${canHref})`);
        }
      }
    }

    // OpenGraph & Twitter Cards
    for (const ogProp of ["og:title", "og:description", "og:image", "og:url"]) {
      if (!extractMetaContent(html, "property", ogProp)) {
        failures.push(`${p}: missing ${ogProp}`);
      }
    }
    for (const twName of ["twitter:card", "twitter:title", "twitter:image"]) {
      if (!extractMetaContent(html, "name", twName)) {
        failures.push(`${p}: missing ${twName}`);
      }
    }

    // H1 & heading hierarchy
    const headingMatches = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
    const h1s = headingMatches.filter((m) => m[1] === "1");
    if (h1s.length !== 1) {
      failures.push(`${p}: expected 1 <h1>, found ${h1s.length}`);
    }
    let prevLevel = 0;
    for (const m of headingMatches) {
      const lvl = Number(m[1]);
      if (prevLevel > 0 && lvl > prevLevel + 1) {
        failures.push(`${p}: skipped heading level h${prevLevel} -> h${lvl}`);
        break;
      }
      prevLevel = lvl;
    }

    // Images: alt + intrinsic width/height checks for CLS prevention
    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    for (const img of imgTags) {
      if (!/\balt=["'][^"']*["']/i.test(img)) {
        failures.push(`${p}: <img> missing alt attribute (${img.slice(0, 80)})`);
      }
      if (!/\bwidth=["']?\d+/i.test(img) || !/\bheight=["']?\d+/i.test(img)) {
        failures.push(`${p}: <img> missing width/height attribute (${img.slice(0, 80)})`);
      }
    }

    // JSON-LD parse & type checks
    const ldScripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    const ldTypes = new Set();
    for (const s of ldScripts) {
      try {
        const parsed = JSON.parse(s[1].replace(/\\u003c/g, "<"));
        const collectTypes = (obj) => {
          if (!obj || typeof obj !== "object") return;
          if (Array.isArray(obj)) {
            obj.forEach(collectTypes);
            return;
          }
          if (obj["@type"]) {
            const ts = Array.isArray(obj["@type"]) ? obj["@type"] : [obj["@type"]];
            ts.forEach((t) => ldTypes.add(t));
          }
          for (const val of Object.values(obj)) {
            if (val && typeof val === "object") collectTypes(val);
          }
        };
        collectTypes(parsed);
      } catch (err) {
        failures.push(`${p}: invalid JSON-LD (${err.message})`);
      }
    }
    for (const depType of DEPRECATED_SCHEMA_TYPES) {
      if (ldTypes.has(depType)) {
        failures.push(`${p}: contains deprecated Schema.org type "${depType}"`);
      }
    }
    if (ldTypes.has("Review") || ldTypes.has("AggregateRating")) {
      failures.push(`${p}: contains unverified Review/AggregateRating schema`);
    }
    if (p !== "/" && !ldTypes.has("BreadcrumbList")) {
      failures.push(`${p}: missing BreadcrumbList schema`);
    }
    if (
      p === "/" &&
      (!ldTypes.has("Organization") ||
        !ldTypes.has("WebSite") ||
        !ldTypes.has("WebPage") ||
        !ldTypes.has("FAQPage"))
    ) {
      failures.push(`/: missing Organization, WebSite, WebPage, or FAQPage schema`);
    }
    if (p === "/how-it-works" && (!ldTypes.has("WebPage") || !ldTypes.has("ItemList"))) {
      failures.push(`/how-it-works: missing WebPage or ItemList schema`);
    }
    if (p === "/about" && (!ldTypes.has("AboutPage") || !ldTypes.has("ProfilePage"))) {
      failures.push(`/about: missing AboutPage or ProfilePage schema`);
    }
    if (p === "/inquire" && !ldTypes.has("ContactPage")) {
      failures.push(`/inquire: missing ContactPage schema`);
    }
    if (p === "/glossary" && (!ldTypes.has("DefinedTermSet") || !ldTypes.has("FAQPage"))) {
      failures.push(`/glossary: missing DefinedTermSet or FAQPage schema`);
    }
    if (p === "/fleet" && (!ldTypes.has("CollectionPage") || !ldTypes.has("WebPage") || !ldTypes.has("FAQPage"))) {
      failures.push(`/fleet: missing CollectionPage, WebPage, or FAQPage schema`);
    }
    if (p.startsWith("/fleet/")) {
      report.fleetPagesCount += 1;
      if (
        !ldTypes.has("Service") ||
        !ldTypes.has("Vehicle") ||
        !ldTypes.has("FAQPage") ||
        !ldTypes.has("BreadcrumbList")
      ) {
        failures.push(
          `${p}: missing Service, Vehicle, FAQPage, or BreadcrumbList schema`
        );
      }
    }
    if (p === "/options" && (!ldTypes.has("WebPage") || !ldTypes.has("ItemList") || !ldTypes.has("FAQPage"))) {
      failures.push(`/options: missing WebPage, ItemList, or FAQPage schema`);
    }
    if (p === "/pricing" && (!ldTypes.has("WebPage") || !ldTypes.has("OfferCatalog") || !ldTypes.has("FAQPage"))) {
      failures.push(`/pricing: missing WebPage, OfferCatalog, or FAQPage schema`);
    }
    if (p === "/membership" && (!ldTypes.has("WebPage") || !ldTypes.has("Product") || !ldTypes.has("FAQPage"))) {
      failures.push(`/membership: missing WebPage, Product, or FAQPage schema`);
    }
    if (p === "/faq" && (!ldTypes.has("WebPage") || !ldTypes.has("FAQPage"))) {
      failures.push(`/faq: missing WebPage or FAQPage schema`);
    }
    if (p === "/cancellation" && (!ldTypes.has("WebPage") || !ldTypes.has("FAQPage"))) {
      failures.push(`/cancellation: missing WebPage or FAQPage schema`);
    }
    if (p === "/contact" && (!ldTypes.has("ContactPage") || !ldTypes.has("FAQPage"))) {
      failures.push(`/contact: missing ContactPage or FAQPage schema`);
    }

    // Visible main word count
    const mainText = extractMainText(html);
    const wc = mainText.split(/\s+/).filter(Boolean).length;
    if (wc < report.minWordCount) report.minWordCount = wc;
    if (wc < 300) {
      failures.push(`${p}: thin page main word count ${wc} (<300 words)`);
    }

    // No-JS FAQ / Trust Accordion SSR readability check
    if (p === "/" && (!html.includes("Feasibility checked first") || !html.includes("formal charter contract before booking"))) {
      failures.push(`/: no-JS SSR HTML missing trust accordion or FAQ answers`);
    }

    // Pairwise overlap buckets
    if (p.startsWith("/destinations/")) destTexts.set(p, mainText);
    if (p.startsWith("/routes/")) routeTexts.set(p, mainText);
    if (p.startsWith("/fleet/")) fleetTexts.set(p, mainText);

    // Collect internal links
    const hrefMatches = [...html.matchAll(/<a[^>]+href=["']([^"'#?]+)/gi)].map((m) => m[1]);
    for (let href of hrefMatches) {
      if (href.startsWith(BASE_URL)) href = href.slice(BASE_URL.length) || "/";
      if (!href.startsWith("/")) continue;
      if (href.length > 1 && href.endsWith("/")) href = href.slice(0, -1);
      if (href !== p && inboundCount.has(href)) {
        adj.get(p).add(href);
        inboundCount.set(href, inboundCount.get(href) + 1);
      }
    }
  }

  // 8. Orphan & click-depth BFS from /
  for (const [p, count] of inboundCount.entries()) {
    if (p !== "/" && count === 0) {
      report.orphanPages.push(p);
      failures.push(`Orphan page with 0 inbound links: ${p}`);
    }
  }

  const dist = new Map([["/", 0]]);
  const queue = ["/"];
  while (queue.length > 0) {
    const cur = queue.shift();
    const d = dist.get(cur);
    if (d > report.maxClickDepth) report.maxClickDepth = d;
    for (const next of adj.get(cur) || []) {
      if (!dist.has(next)) {
        dist.set(next, d + 1);
        queue.push(next);
      }
    }
  }
  for (const p of paths) {
    const d = dist.get(p);
    if (d === undefined || d > 3) {
      failures.push(`Click depth > 3 for ${p} (depth=${d ?? "unreachable"})`);
    }
  }

  // 9. Pairwise 5-gram phrase overlap check (<20% threshold)
  const destEntries = [...destTexts.entries()];
  for (let i = 0; i < destEntries.length; i++) {
    for (let j = i + 1; j < destEntries.length; j++) {
      const sim = Math.round(ngramOverlap(destEntries[i][1], destEntries[j][1]) * 100);
      if (sim > report.maxDestinationOverlapPct) report.maxDestinationOverlapPct = sim;
    }
  }
  const routeEntries = [...routeTexts.entries()];
  for (let i = 0; i < routeEntries.length; i++) {
    for (let j = i + 1; j < routeEntries.length; j++) {
      const sim = Math.round(ngramOverlap(routeEntries[i][1], routeEntries[j][1]) * 100);
      if (sim > report.maxRouteOverlapPct) report.maxRouteOverlapPct = sim;
    }
  }
  const fleetEntries = [...fleetTexts.entries()];
  for (let i = 0; i < fleetEntries.length; i++) {
    for (let j = i + 1; j < fleetEntries.length; j++) {
      const sim = Math.round(ngramOverlap(fleetEntries[i][1], fleetEntries[j][1]) * 100);
      if (sim > report.maxFleetOverlapPct) report.maxFleetOverlapPct = sim;
    }
  }
  if (report.maxDestinationOverlapPct >= 20) {
    failures.push(`Destination 5-gram overlap ${report.maxDestinationOverlapPct}% >= 20%`);
  }
  if (report.maxRouteOverlapPct >= 20) {
    failures.push(`Route 5-gram overlap ${report.maxRouteOverlapPct}% >= 20%`);
  }

  console.log("=== SEO / GEO / AEO SITE AUDIT SUMMARY ===");
  console.log(JSON.stringify(report, null, 2));
  if (warnings.length > 0) {
    console.log("\nWarnings:");
    for (const w of warnings) console.log(`  ! ${w}`);
  }
  if (failures.length > 0) {
    console.error(`\nFAILED (${failures.length} issues):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log("\nALL AUTOMATED SEO / GEO / AEO CHECKS PASSED!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
