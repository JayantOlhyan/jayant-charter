import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const mode = process.argv[2] || "compare";
const BASE_URL = (process.env.AUDIT_URL || "http://localhost:3110").replace(
  /\/+$/,
  ""
);
const BASELINE_PATH = path.join(process.cwd(), "docs", "seo-drift-baseline.json");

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

function extractMeta(html, attr, name) {
  const tags = html.match(/<meta\s+[^>]*>/gi) || [];
  for (const tag of tags) {
    const attrRe = new RegExp(`${attr}=["']${name}["']`, "i");
    if (attrRe.test(tag)) {
      const cm = tag.match(/content=["']([^"']*)["']/i);
      if (cm) return decodeEntities(cm[1]);
    }
  }
  return "";
}

function collectTypes(obj, out) {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj)) {
    for (const item of obj) collectTypes(item, out);
    return;
  }
  if (obj["@type"]) {
    const ts = Array.isArray(obj["@type"]) ? obj["@type"] : [obj["@type"]];
    for (const t of ts) out.add(t);
  }
  for (const val of Object.values(obj)) {
    if (val && typeof val === "object") collectTypes(val, out);
  }
}

function normalizeOrigin(value, origin) {
  if (!value) return "";
  return origin ? value.split(origin).join("https://SITE_ORIGIN") : value;
}

async function captureCurrentSnapshot() {
  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  if (sitemapRes.status !== 200) {
    throw new Error(`Failed to fetch sitemap.xml: HTTP ${sitemapRes.status}`);
  }
  const sitemapXml = await sitemapRes.text();
  const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) =>
    m[1].trim()
  );
  if (locs.length === 0) {
    throw new Error("sitemap.xml returned 0 <loc> URLs; cannot capture SEO baseline or compare.");
  }

  const routes = {};
  for (const loc of locs) {
    let routePath = "/";
    let origin = BASE_URL;
    try {
      const u = new URL(loc);
      routePath = u.pathname || "/";
      origin = u.origin;
    } catch {
      routePath = loc;
    }

    const res = await fetch(`${BASE_URL}${routePath}`, { redirect: "manual" });
    const html = await res.text();

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeEntities(titleMatch[1].trim()) : "";
    const description = extractMeta(html, "name", "description");
    const robots = extractMeta(html, "name", "robots");
    const ogTitle = extractMeta(html, "property", "og:title");
    const ogImageRaw = extractMeta(html, "property", "og:image");
    const ogImagePath = ogImageRaw
      ? (() => {
          try {
            return new URL(ogImageRaw).pathname;
          } catch {
            return ogImageRaw;
          }
        })()
      : "";

    const canMatch = html.match(
      /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i
    );
    const canonicalPath = canMatch
      ? (() => {
          try {
            return new URL(canMatch[1]).pathname || "/";
          } catch {
            return canMatch[1];
          }
        })()
      : "";

    const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
      stripTags(m[1])
    );
    const h2Count = (html.match(/<h2\b/gi) || []).length;
    const h3Count = (html.match(/<h3\b/gi) || []).length;

    const ldScripts = [
      ...html.matchAll(
        /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
      ),
    ];
    const types = new Set();
    const normalizedSchemas = [];
    for (const s of ldScripts) {
      const rawJson = normalizeOrigin(s[1].replace(/\\u003c/g, "<"), origin);
      normalizedSchemas.push(rawJson);
      try {
        collectTypes(JSON.parse(rawJson), types);
      } catch {
        // leave hash to catch malformed JSON
      }
    }
    const schemaHash = crypto
      .createHash("sha256")
      .update(normalizedSchemas.join("\n"))
      .digest("hex")
      .slice(0, 16);

    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainText = stripTags(mainMatch ? mainMatch[1] : html);
    const wordCount = mainText.split(/\s+/).filter(Boolean).length;
    const imgCount = (html.match(/<img\b[^>]*>/gi) || []).length;

    routes[routePath] = {
      status: res.status,
      title,
      description,
      canonicalPath,
      robots,
      h1,
      h2Count,
      h3Count,
      schemaTypes: [...types].sort(),
      schemaHash,
      ogTitle,
      ogImagePath,
      wordCount,
      imgCount,
    };
  }

  return {
    capturedAt: new Date().toISOString().slice(0, 10),
    totalRoutes: Object.keys(routes).length,
    routes,
  };
}

function compareSnapshots(baseline, current) {
  const findings = [];
  const baseRoutes = baseline.routes || {};
  const curRoutes = current.routes || {};

  for (const [route, oldEntry] of Object.entries(baseRoutes)) {
    const newEntry = curRoutes[route];
    if (!newEntry) {
      findings.push({
        severity: "CRITICAL",
        route,
        rule: "route_removed",
        detail: "Route present in baseline is missing from sitemap.",
      });
      continue;
    }

    if (newEntry.status !== 200) {
      findings.push({
        severity: "CRITICAL",
        route,
        rule: "status_regression",
        detail: `HTTP ${oldEntry.status} -> ${newEntry.status}`,
      });
    }
    if (
      !oldEntry.robots.toLowerCase().includes("noindex") &&
      newEntry.robots.toLowerCase().includes("noindex")
    ) {
      findings.push({
        severity: "CRITICAL",
        route,
        rule: "unexpected_noindex",
        detail: `Meta robots changed to "${newEntry.robots}"`,
      });
    }
    if (oldEntry.canonicalPath !== newEntry.canonicalPath) {
      findings.push({
        severity: "CRITICAL",
        route,
        rule: "canonical_drift",
        detail: `${oldEntry.canonicalPath} -> ${newEntry.canonicalPath}`,
      });
    }
    if (oldEntry.title !== newEntry.title) {
      findings.push({
        severity: "WARNING",
        route,
        rule: "title_changed",
        detail: `"${oldEntry.title}" -> "${newEntry.title}"`,
      });
    }
    if (oldEntry.description !== newEntry.description) {
      findings.push({
        severity: "WARNING",
        route,
        rule: "description_changed",
        detail: "Meta description modified",
      });
    }
    if (JSON.stringify(oldEntry.h1) !== JSON.stringify(newEntry.h1)) {
      findings.push({
        severity: "WARNING",
        route,
        rule: "h1_changed",
        detail: `${JSON.stringify(oldEntry.h1)} -> ${JSON.stringify(newEntry.h1)}`,
      });
    }
    if (
      JSON.stringify(oldEntry.schemaTypes) !==
      JSON.stringify(newEntry.schemaTypes)
    ) {
      findings.push({
        severity: "CRITICAL",
        route,
        rule: "schema_types_changed",
        detail: `${oldEntry.schemaTypes.join(",")} -> ${newEntry.schemaTypes.join(",")}`,
      });
    } else if (oldEntry.schemaHash !== newEntry.schemaHash) {
      findings.push({
        severity: "WARNING",
        route,
        rule: "schema_payload_changed",
        detail: `Hash ${oldEntry.schemaHash} -> ${newEntry.schemaHash}`,
      });
    }
    if (oldEntry.ogTitle !== newEntry.ogTitle || oldEntry.ogImagePath !== newEntry.ogImagePath) {
      findings.push({
        severity: "WARNING",
        route,
        rule: "opengraph_changed",
        detail: "OpenGraph title or image path changed",
      });
    }
    const wordDelta = Math.abs(newEntry.wordCount - oldEntry.wordCount);
    if (oldEntry.wordCount > 0 && wordDelta / oldEntry.wordCount > 0.15) {
      findings.push({
        severity: "INFO",
        route,
        rule: "word_count_shift",
        detail: `${oldEntry.wordCount} -> ${newEntry.wordCount} words`,
      });
    }
  }

  for (const route of Object.keys(curRoutes)) {
    if (!baseRoutes[route]) {
      findings.push({
        severity: "INFO",
        route,
        rule: "route_added",
        detail: "New route discovered in sitemap (re-run baseline to record)",
      });
    }
  }

  return findings;
}

async function main() {
  if (mode === "baseline") {
    const snapshot = await captureCurrentSnapshot();
    fs.mkdirSync(path.dirname(BASELINE_PATH), { recursive: true });
    fs.writeFileSync(
      BASELINE_PATH,
      JSON.stringify(snapshot, null, 2) + "\n",
      "utf8"
    );
    console.log(
      `Captured SEO drift baseline for ${snapshot.totalRoutes} routes -> ${path.relative(process.cwd(), BASELINE_PATH)}`
    );
    return;
  }

  if (!fs.existsSync(BASELINE_PATH)) {
    console.error(
      `Baseline file not found at ${BASELINE_PATH}. Run "npm run seo:drift:baseline" first.`
    );
    process.exit(1);
  }

  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, "utf8"));
  const current = await captureCurrentSnapshot();
  const findings = compareSnapshots(baseline, current);

  const critical = findings.filter((f) => f.severity === "CRITICAL");
  const warning = findings.filter((f) => f.severity === "WARNING");
  const info = findings.filter((f) => f.severity === "INFO");

  console.log("=== SEO DRIFT COMPARISON ===");
  console.log(
    JSON.stringify(
      {
        baselineRoutes: baseline.totalRoutes,
        currentRoutes: current.totalRoutes,
        critical: critical.length,
        warning: warning.length,
        info: info.length,
      },
      null,
      2
    )
  );

  for (const f of findings) {
    console.log(`  [${f.severity}] ${f.route} (${f.rule}): ${f.detail}`);
  }

  if (critical.length > 0) {
    console.error(`\nSEO drift FAILED with ${critical.length} CRITICAL regression(s).`);
    process.exit(1);
  }
  console.log("\nSEO DRIFT CHECK PASSED (0 CRITICAL regressions).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
