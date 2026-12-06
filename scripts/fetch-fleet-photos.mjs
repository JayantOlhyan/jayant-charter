import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "media", "v1", "fleet");
const SCRATCH_DIR =
  "/Users/jayantolhyan/.gemini/antigravity/brain/b3886acc-4f97-41d7-b415-132623c87f6f/scratch/fleet-raw";
const REPORT_PATH =
  "/Users/jayantolhyan/.gemini/antigravity/brain/b3886acc-4f97-41d7-b415-132623c87f6f/scratch/fleet-photos-report.json";

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SCRATCH_DIR, { recursive: true });

const USER_AGENT =
  "JayantCharterCatalogFetcher/1.0 (https://jayantcharter.com; catalog-media@jayantcharter.com) node-fetch";

const AIRCRAFT_QUERIES = [
  {
    slug: "dassault-falcon-2000lx",
    displayTitle: "Dassault Falcon 2000LX",
    queries: [
      { q: "Dassault Falcon 2000LX", role: "exterior" },
      { q: "Dassault Falcon 2000 cabin interior", role: "cabin" },
      { q: "Dassault Falcon 2000", role: "flight" },
    ],
  },
  {
    slug: "embraer-legacy-emb-135bj",
    displayTitle: "Embraer Legacy EMB-135BJ",
    queries: [
      { q: "Embraer Legacy 600", role: "exterior" },
      { q: "Embraer EMB-135BJ", role: "flight" },
      { q: "Embraer Legacy 650", role: "exterior" },
    ],
  },
  {
    slug: "bombardier-challenger-350",
    displayTitle: "Bombardier Challenger 350",
    queries: [
      { q: "Bombardier Challenger 350", role: "exterior" },
      { q: "Challenger 350 jet", role: "flight" },
      { q: "Bombardier BD-100 Challenger 300 cabin", role: "cabin" },
    ],
  },
  {
    slug: "embraer-erj-135lr",
    displayTitle: "Embraer ERJ-135LR",
    keywords: ["erj-135", "erj 135", "erj135", "embraer 135", "erj"],
    queries: [
      { q: "Embraer ERJ-135", role: "exterior" },
      { q: "Embraer ERJ-135 interior", role: "cabin" },
      { q: "Embraer ERJ135", role: "flight" },
    ],
  },
  {
    slug: "pilatus-pc-12-47e",
    displayTitle: "Pilatus PC-12/47E",
    queries: [
      { q: "Pilatus PC-12 NG", role: "exterior" },
      { q: "Pilatus PC-12 cabin", role: "cabin" },
      { q: "Pilatus PC-12/47E", role: "flight" },
    ],
  },
  {
    slug: "bell-206l-4-longranger",
    displayTitle: "Bell 206L-4 LongRanger",
    queries: [
      { q: "Bell 206L-4 LongRanger", role: "exterior" },
      { q: "Bell 206L LongRanger", role: "flight" },
      { q: "Bell 206 helicopter", role: "exterior" },
    ],
  },
  {
    slug: "bell-407",
    displayTitle: "Bell 407",
    queries: [
      { q: "Bell 407 helicopter", role: "exterior" },
      { q: "Bell 407 flight", role: "flight" },
      { q: "Bell 407 cabin", role: "cabin" },
    ],
  },
  {
    slug: "airbus-as350-b3-ecureuil",
    displayTitle: "Airbus AS350 B3 Ecureuil",
    queries: [
      { q: "Eurocopter AS350 B3", role: "exterior" },
      { q: "AS350 Ecureuil", role: "flight" },
      { q: "Eurocopter AS350", role: "exterior" },
    ],
  },
  {
    slug: "dauphin-2-sa365n",
    displayTitle: "Dauphin 2 / SA365N",
    keywords: ["dauphin", "sa365", "sa-365", "sa 365", "as365", "eurocopter"],
    queries: [
      { q: "Aerospatiale SA365N Dauphin", role: "exterior" },
      { q: "SA-365 Dauphin", role: "flight" },
      { q: "Aerospatiale Dauphin", role: "exterior" },
    ],
  },
  {
    slug: "airbus-as365-n3-dauphin",
    displayTitle: "Airbus AS365 N3 Dauphin",
    queries: [
      { q: "Eurocopter AS365 N3 Dauphin", role: "exterior" },
      { q: "AS365 N3", role: "flight" },
      { q: "AS365 Dauphin", role: "exterior" },
    ],
  },
  {
    slug: "sikorsky-s-76d",
    displayTitle: "Sikorsky S-76D",
    keywords: ["s-76", "s76", "sikorsky"],
    rejectTerms: ["n72ex", "kobe", "crash", "accident", "wreck"],
    queries: [
      { q: "Sikorsky S-76D", role: "exterior" },
      { q: "Sikorsky S-76C", role: "flight" },
      { q: "Sikorsky S-76", role: "exterior" },
    ],
  },
  {
    slug: "hal-dhruv-alh",
    displayTitle: "HAL Dhruv ALH",
    queries: [
      { q: "HAL Dhruv civil", role: "exterior" },
      { q: "HAL Dhruv helicopter", role: "flight" },
      { q: "HAL Dhruv Pawan Hans", role: "exterior" },
    ],
  },
  {
    slug: "mil-mi-172",
    displayTitle: "Mil Mi-172",
    keywords: ["mi-172", "mi-171", "mi-17", "mi17", "mi-8", "kazan"],
    rejectTerms: ["rocket", "pod", "weapon", "kampfhubschrauber", "museum", "camouflage", "wreck", "afghan", "military", "krøyer", "replacement"],
    queries: [
      { q: "Rossiya Special Flight Unit Mil Mi-8", role: "exterior" },
      { q: "Mil Mi-172", role: "flight" },
      { q: "Mil Mi-171", role: "exterior" },
      { q: "Mil Mi-8 civil", role: "exterior" },
    ],
  },
  {
    slug: "leonardo-aw139",
    displayTitle: "Leonardo AW139",
    queries: [
      { q: "AgustaWestland AW139", role: "exterior" },
      { q: "Leonardo AW139", role: "flight" },
      { q: "AW139 cabin", role: "cabin" },
    ],
  },
  {
    slug: "agustawestland-a109s-grand",
    displayTitle: "AgustaWestland A109S Grand",
    queries: [
      { q: "AgustaWestland A109S Grand", role: "exterior" },
      { q: "AgustaWestland AW109 Grand", role: "flight" },
      { q: "Agusta A109", role: "exterior" },
    ],
  },
  {
    slug: "hal-dhruv-ng",
    displayTitle: "HAL Dhruv NG",
    keywords: ["dhruv", "hal", "alh", "helicopter"],
    queries: [
      { q: "HAL Dhruv Aero India", role: "exterior" },
      { q: "HAL Dhruv", role: "flight" },
      { q: "Hindustan Aeronautics Dhruv", role: "exterior" },
    ],
  },
  {
    slug: "bell-412-family",
    displayTitle: "Bell 412 family",
    queries: [
      { q: "Bell 412EP", role: "exterior" },
      { q: "Bell 412 helicopter", role: "flight" },
      { q: "Bell 412", role: "exterior" },
    ],
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripHtml(str) {
  return String(str || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isCleanPhotoTitle(title) {
  const lower = title.toLowerCase();
  if (!/\.jpe?g$/i.test(lower)) return false;
  const bad = [
    "logo",
    "icon",
    "map",
    "diagram",
    "svg",
    "patch",
    "badge",
    "crest",
    "emblem",
    "flag",
    "schema",
    "chart",
    "grave",
    "crash",
    "wreck",
    "accident",
    "burned",
    "debris",
    "stamp",
    "blueprint",
    "silhouette",
    "instrument_panel",
    "manual",
    "brochure",
    "page",
    "poster",
  ];
  return !bad.some((b) => lower.includes(b));
}

function isAcceptableLicense(licenseShort) {
  const l = String(licenseShort || "").toLowerCase();
  return (
    l.includes("cc0") ||
    l.includes("cc-by") ||
    l.includes("cc by") ||
    l.includes("public domain") ||
    l.includes("pd") ||
    l.includes("gfdl") ||
    l.includes("fal") ||
    l.includes("attribution")
  );
}

async function curlBuffer(url) {
  const { stdout } = await execFileAsync(
    "curl",
    ["-sSL", "--fail", "--max-time", "25", "-A", USER_AGENT, url],
    { encoding: "buffer", maxBuffer: 25 * 1024 * 1024 }
  );
  return stdout;
}

async function searchCommons(queryText) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("gsrsearch", queryText);
  url.searchParams.set("gsrlimit", "12");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|size|mime|extmetadata");
  url.searchParams.set("iiurlwidth", "1600");

  const buf = await curlBuffer(url.toString());
  const data = JSON.parse(buf.toString("utf8"));
  const pages = Object.values(data?.query?.pages || {});
  const results = [];

  for (const p of pages) {
    const title = p.title || "";
    if (!isCleanPhotoTitle(title)) continue;
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const mime = info.mime || "";
    if (mime !== "image/jpeg" && mime !== "image/png") continue;
    const w = info.width || 0;
    const h = info.height || 0;
    if (w < 850 || h < 450) continue;
    const ratio = w / h;
    if (ratio < 1.15 || ratio > 2.45) continue;

    const meta = info.extmetadata || {};
    const licenseShort = stripHtml(meta.LicenseShortName?.value);
    if (!isAcceptableLicense(licenseShort)) continue;

    const artist = stripHtml(meta.Artist?.value) || "Wikimedia Commons contributor";
    const desc = stripHtml(meta.ImageDescription?.value);
    const downloadUrl = info.thumburl || info.url;
    const sourceUrl = info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`;

    results.push({
      title,
      mime,
      width: w,
      height: h,
      downloadUrl,
      sourceUrl,
      license: licenseShort,
      artist: artist.slice(0, 90),
      desc: desc.slice(0, 180),
    });
  }
  return results;
}

async function downloadAndOptimize(downloadUrl, outBaseName) {
  const buf = await curlBuffer(downloadUrl);
  const rawPath = path.join(SCRATCH_DIR, `${outBaseName}.src`);
  fs.writeFileSync(rawPath, buf);

  const webpPath = path.join(OUT_DIR, `${outBaseName}.webp`);
  const avifPath = path.join(OUT_DIR, `${outBaseName}.avif`);
  const avifSmPath = path.join(OUT_DIR, `${outBaseName}-sm.avif`);

  await sharp(buf)
    .rotate()
    .resize(1400, null, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(webpPath);

  await sharp(buf)
    .rotate()
    .resize(1400, null, { fit: "inside", withoutEnlargement: true })
    .avif({ quality: 54 })
    .toFile(avifPath);

  await sharp(buf)
    .rotate()
    .resize(720, null, { fit: "inside", withoutEnlargement: true })
    .avif({ quality: 50 })
    .toFile(avifSmPath);

  const meta = await sharp(webpPath).metadata();
  return {
    width: meta.width,
    height: meta.height,
    webpBytes: fs.statSync(webpPath).size,
    avifBytes: fs.statSync(avifPath).size,
    avifSmBytes: fs.statSync(avifSmPath).size,
  };
}

async function main() {
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const onlySlugs = onlyArg
    ? new Set(onlyArg.slice("--only=".length).split(",").map((s) => s.trim()))
    : null;

  const report =
    onlySlugs && fs.existsSync(REPORT_PATH)
      ? JSON.parse(fs.readFileSync(REPORT_PATH, "utf8"))
      : {};
  const usedTitles = new Set();

  for (const item of AIRCRAFT_QUERIES) {
    if (onlySlugs && !onlySlugs.has(item.slug)) continue;
    console.log(`\nFetching photos for ${item.displayTitle} (${item.slug})...`);
    const collected = [];

    for (const qObj of item.queries) {
      if (collected.length >= 3) break;
      try {
        const candidates = await searchCommons(qObj.q);
        for (const cand of candidates) {
          if (collected.length >= 3) break;
          if (usedTitles.has(cand.title)) continue;
          const haystack = `${cand.title} ${cand.desc}`.toLowerCase();
          if (item.keywords && !item.keywords.some((kw) => haystack.includes(kw))) {
            continue;
          }
          if (haystack.includes("painting") || haystack.includes("hip replacement") || haystack.includes("river")) {
            continue;
          }
          if (item.rejectTerms && item.rejectTerms.some((rt) => haystack.includes(rt))) {
            continue;
          }
          // Prefer distinct images
          const idx = collected.length + 1;
          const outBase = `${item.slug}-${idx}`;
          try {
            const dims = await downloadAndOptimize(cand.downloadUrl, outBase);
            usedTitles.add(cand.title);
            collected.push({
              id: `fleet-${outBase}`,
              path: `/media/v1/fleet/${outBase}.webp`,
              role: qObj.role,
              width: dims.width,
              height: dims.height,
              artist: cand.artist,
              license: cand.license,
              sourceUrl: cand.sourceUrl,
              commonsTitle: cand.title,
              desc: cand.desc,
            });
            console.log(`  [+] Saved ${outBase}.webp (${dims.width}x${dims.height}) [${cand.license}] ${cand.title}`);
            await sleep(250);
          } catch (err) {
            console.warn(`  [!] Optimize failed for ${cand.title}: ${err.message}`);
          }
        }
      } catch (err) {
        console.warn(`  [!] Query failed "${qObj.q}": ${err.message}`);
      }
      await sleep(300);
    }

    report[item.slug] = {
      displayTitle: item.displayTitle,
      count: collected.length,
      photos: collected,
    };
  }

  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
  console.log("\nSummary counts:");
  for (const [slug, entry] of Object.entries(report)) {
    console.log(`  ${slug}: ${entry.count} photos`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
