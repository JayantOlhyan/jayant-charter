import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const verifyOnly = args.includes("--verify-only");
const siteFlagIdx = args.indexOf("--site");

const rawSite =
  (siteFlagIdx >= 0 ? args[siteFlagIdx + 1] : undefined) ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.CONTEXT === "production" ? process.env.URL : undefined) ||
  process.env.URL ||
  "";

const siteUrl = rawSite.replace(/\/+$/, "");
const key = (process.env.INDEXNOW_KEY || "").trim();

function collectFallbackUrls(base) {
  const root = process.cwd();
  const readJson = (file) =>
    JSON.parse(fs.readFileSync(path.join(root, "content", file), "utf8"));

  const staticPaths = [
    "",
    "/services",
    "/fleet",
    "/options",
    "/pricing",
    "/membership",
    "/faq",
    "/cancellation",
    "/contact",
    "/destinations",
    "/routes",
    "/aircraft",
    "/inquire",
    "/how-it-works",
    "/glossary",
    "/about",
    "/privacy",
    "/terms",
  ];
  const services = readJson("services.json")
    .filter((s) => s.status === "published")
    .map((s) => `/services/${s.slug}`);
  const fleet = readJson("fleet-aircraft.json")
    .filter((f) => f.status === "published")
    .map((f) => `/fleet/${f.slug}`);
  const destinations = readJson("destinations.json")
    .filter((d) => d.status === "published")
    .map((d) => `/destinations/${d.slug}`);
  const routes = readJson("routes.json")
    .filter((r) => r.status === "published")
    .map((r) => `/routes/${r.slug}`);
  const aircraft = readJson("aircraft.json")
    .filter((a) => a.status === "published")
    .map((a) => `/aircraft/${a.slug}`);

  return [
    ...staticPaths,
    ...services,
    ...fleet,
    ...destinations,
    ...routes,
    ...aircraft,
  ].map((p) => `${base}${p}`);
}

async function main() {
  if (!siteUrl || /^http:\/\/localhost/i.test(siteUrl)) {
    console.error(
      "INDEXNOW skipped/aborted: set NEXT_PUBLIC_SITE_URL (or --site https://yourdomain.com) to a live HTTPS origin."
    );
    process.exit(1);
  }
  if (!key || key.length < 8) {
    console.error(
      "INDEXNOW aborted: set INDEXNOW_KEY in environment variables (8-128 hex/alphanumeric characters)."
    );
    process.exit(1);
  }

  const parsedSite = new URL(siteUrl);
  const keyLocation = `${siteUrl}/indexnow-key.txt`;

  if (verifyOnly) {
    const res = await fetch(keyLocation);
    const body = (await res.text()).trim();
    if (res.status !== 200 || body !== key) {
      console.error(
        `IndexNow key verification failed at ${keyLocation}: status=${res.status}, matched=${body === key}`
      );
      process.exit(1);
    }
    console.log(`IndexNow key verified cleanly at ${keyLocation}.`);
    return;
  }

  let urlList = [];
  if (!dryRun) {
    try {
      const smRes = await fetch(`${siteUrl}/sitemap.xml`);
      if (smRes.ok) {
        const xml = await smRes.text();
        urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
      }
    } catch {
      // fall back to local content manifest
    }
  }
  if (urlList.length === 0) {
    urlList = collectFallbackUrls(siteUrl);
  }

  const payload = {
    host: parsedSite.host,
    key,
    keyLocation,
    urlList,
  };

  if (dryRun) {
    console.log(
      `IndexNow dry-run payload ready (${urlList.length} URLs for host ${payload.host}, keyLocation=${keyLocation}):`
    );
    console.log(JSON.stringify({ ...payload, key: "***REDACTED***" }, null, 2));
    return;
  }

  const submitRes = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (submitRes.status !== 200 && submitRes.status !== 202) {
    const errText = await submitRes.text();
    console.error(
      `IndexNow submission failed: HTTP ${submitRes.status} — ${errText}`
    );
    process.exit(1);
  }

  console.log(
    `IndexNow submission accepted (HTTP ${submitRes.status}): submitted ${urlList.length} URLs for ${payload.host}.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
