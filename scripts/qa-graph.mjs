import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

function assert(cond, msg) {
  if (!cond) throw new Error(`QA GRAPH ASSERTION FAILED: ${msg}`);
}

function resolveLoopbackBaseUrl() {
  const raw = process.env.QA_BASE_URL || "http://127.0.0.1:3001";
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`QA_BASE_URL is not a valid URL: ${raw}`);
  }
  const allowedHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
  assert(
    parsed.protocol === "http:" && allowedHosts.has(parsed.hostname.toLowerCase()),
    `Refusing non-loopback QA_BASE_URL "${raw}". Only local http:// loopback targets are permitted.`
  );
  return parsed.origin;
}

function loadPublishedFleetSlugs() {
  const fleetPath = path.join(process.cwd(), "content", "fleet-aircraft.json");
  const records = JSON.parse(fs.readFileSync(fleetPath, "utf8"));
  assert(Array.isArray(records), "content/fleet-aircraft.json must be an array");

  const published = records.filter((r) => r && r.status === "published");
  assert(published.length > 0, "No published aircraft found in content/fleet-aircraft.json");

  const slugs = published.map((r) => String(r.slug || "").trim());
  assert(
    slugs.every((s) => s.length > 0),
    "Empty slug found in published fleet records"
  );
  const unique = new Set(slugs);
  assert(
    unique.size === slugs.length,
    `Duplicate published fleet slugs detected (${slugs.length} total, ${unique.size} unique)`
  );
  return slugs;
}

function resolveChromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  return fs.existsSync(macChrome) ? macChrome : undefined;
}

const BASE = resolveLoopbackBaseUrl();
const CHROME_PATH = resolveChromePath();
const SHOT_DIR =
  process.env.QA_SHOT_DIR ||
  fs.mkdtempSync(path.join(os.tmpdir(), "jayant-charter-qa-"));
fs.mkdirSync(SHOT_DIR, { recursive: true });

const PUBLISHED_SLUGS = loadPublishedFleetSlugs();

const FORBIDDEN_DETAIL_COPY = [
  /\bGLB\b/,
  /\/admin\/fleet/,
  /\/pdfs\/fleet/,
  /live route feasibility/i,
  /comfortable IFR/i,
  /18% GST/i,
  /Standard charter cancellation schedule/i,
];

async function waitForStageCanvasPainted(page) {
  await page.waitForSelector('[data-testid="aircraft-three-stage"] canvas');
  await page.waitForFunction(() => {
    const canvas = document.querySelector(
      '[data-testid="aircraft-three-stage"] canvas'
    );
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    return rect.width >= 200 && rect.height >= 200;
  });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      )
  );
}

async function submitConciergeAndWait(page, input, promptText) {
  const beforeCount = await page.locator('[data-testid="concierge-turn"]').count();
  await input.fill(promptText);
  await input.press("Enter");
  await page.waitForFunction(
    (expected) =>
      document.querySelectorAll('[data-testid="concierge-turn"]').length >= expected,
    beforeCount + 1
  );
}

async function navigateAndVerifySingleGlb(page, slug, expectedGlbSuffix) {
  const glbRequests = [];
  const glbSpy = (req) => {
    if (req.url().endsWith(".glb")) glbRequests.push(req.url());
  };
  page.on("request", glbSpy);

  const glbResponsePromise = page.waitForResponse(
    (res) =>
      res.url().endsWith(expectedGlbSuffix) &&
      res.status() === 200,
    { timeout: 15000 }
  );

  await page.goto(`${BASE}/fleet/${slug}`, { waitUntil: "domcontentloaded" });
  await glbResponsePromise;
  await waitForStageCanvasPainted(page);
  page.off("request", glbSpy);

  assert(
    glbRequests.length === 1 && glbRequests[0].endsWith(expectedGlbSuffix),
    `Expected single lazy GLB ${expectedGlbSuffix} on ${slug}, got: ${glbRequests.join(", ")}`
  );
}

async function runGraph() {
  console.log(`QA_BASE_URL: ${BASE}`);
  console.log(`SHOT_DIR: ${SHOT_DIR}`);
  console.log(`Published slugs (${PUBLISHED_SLUGS.length}): ${PUBLISHED_SLUGS.join(", ")}`);

  const browser = await chromium.launch({
    ...(CHROME_PATH ? { executablePath: CHROME_PATH } : {}),
    headless: true,
  });
  const errors = [];

  try {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      permissions: ["clipboard-read", "clipboard-write"],
    });

    // Context-wide inquiry mock: guarantee ZERO real enquiries can ever escape
    let inquiryMockConfig = {
      inquiryId: "JC-QA-MOCK-001",
      capturedPayload: null,
    };
    await ctx.route("**/api/inquiries", async (route) => {
      inquiryMockConfig.capturedPayload = JSON.parse(
        route.request().postData() || "{}"
      );
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          inquiryId: inquiryMockConfig.inquiryId,
          status: "received",
          duplicate: false,
        }),
      });
    });
    await ctx.route("**/__forms.html", async (route) => {
      await route.fulfill({ status: 200, body: "OK" });
    });

    const page = await ctx.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`[desktop console.error] ${msg.text()}`);
    });
    page.on("pageerror", (err) => {
      errors.push(`[desktop pageerror] ${err.stack ?? err.message}`);
    });

    // =========================================================================
    // GRAPH A: All Published Pages & All PDFs (derived dynamically)
    // =========================================================================
    console.log(
      `Graph A: Checking all ${PUBLISHED_SLUGS.length} published detail pages and PDFs...`
    );
    for (const slug of PUBLISHED_SLUGS) {
      const pageRes = await page.request.get(`${BASE}/fleet/${slug}`);
      assert(pageRes.status() === 200, `/fleet/${slug} returned ${pageRes.status()}`);
      const html = await pageRes.text();
      for (const rx of FORBIDDEN_DETAIL_COPY) {
        assert(!rx.test(html), `Forbidden copy ${rx} found on /fleet/${slug}`);
      }

      const pdfRes = await page.request.get(
        `${BASE}/api/fleet/${slug}/pdf?from=DEL&to=DWC&pax=6`
      );
      assert(pdfRes.status() === 200, `/api/fleet/${slug}/pdf returned ${pdfRes.status()}`);
      assert(
        pdfRes.headers()["content-type"]?.includes("application/pdf"),
        `PDF ${slug} missing application/pdf header`
      );
      const buf = await pdfRes.body();
      const text = buf.toString("latin1");
      assert(text.startsWith("%PDF-1.4\n"), `PDF ${slug} invalid header`);
      assert(text.trimEnd().endsWith("%%EOF"), `PDF ${slug} missing %%EOF`);
      for (const rx of FORBIDDEN_DETAIL_COPY) {
        assert(!rx.test(text), `Forbidden copy ${rx} found in PDF for ${slug}`);
      }
    }

    // =========================================================================
    // GRAPH B: Catalogue -> Detail -> 5 Stages -> DEL-XSP -> Shortlist/Compare -> Mocked Enquiry
    // =========================================================================
    console.log("Graph B: Catalogue -> Hawker 4000 -> 5 Stages -> Compare -> Mocked Enquiry...");
    await page.goto(`${BASE}/fleet`, { waitUntil: "networkidle" });
    await page.locator('a[href="/fleet/hawker-4000"]').first().click();
    await page.waitForURL("**/fleet/hawker-4000");
    await waitForStageCanvasPainted(page);

    const hawkerText = await page.locator("main").innerText();
    assert(!/4,150\s*km/.test(hawkerText), "Unreconciled 4,150 km found on Hawker 4000");
    assert(/4,144\s*km/.test(hawkerText), "Reconciled 4,144 km missing on Hawker 4000");

    const keyToStageId = [
      ["2", "profile"],
      ["3", "cutaway"],
      ["4", "flight"],
      ["5", "reassembly"],
      ["1", "exterior"],
    ];
    for (const [key, stageId] of keyToStageId) {
      await page.keyboard.press(key);
      await page
        .locator(`#studio-stage-tab-${stageId}[aria-selected="true"]`)
        .waitFor();
    }

    await page.getByRole("tab", { name: /Cutaway/i }).click();
    await page.waitForSelector('[data-testid="studio-cutaway-panel"]');
    await page.getByRole("tab", { name: /Range/i }).click();
    await page.waitForSelector('[data-testid="studio-flight-map-panel"]');
    await page.getByRole("tab", { name: /Exterior/i }).click();
    await page.locator('#studio-stage-tab-exterior[aria-selected="true"]').waitFor();
    await waitForStageCanvasPainted(page);
    await page.screenshot({ path: path.join(SHOT_DIR, "hawker-clean-desktop.png") });

    await page.getByRole("button", { name: "Share link" }).click();
    await page.getByRole("button", { name: "WhatsApp brief" }).click();
    await page.waitForSelector('textarea[aria-label="Editable WhatsApp inquiry brief"]');
    const waNotice = await page
      .getByText(/will not send a message to the desk automatically/i)
      .isVisible();
    assert(waNotice, "WhatsApp unconfigured-recipient disclaimer missing");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: /Shortlist/i }).click();
    await page.goto(`${BASE}/fleet/leonardo-aw139`, { waitUntil: "networkidle" });
    await waitForStageCanvasPainted(page);
    await page.getByRole("button", { name: /Shortlist/i }).click();
    await page.getByRole("button", { name: /Compare 2/i }).click();
    await page.waitForSelector("text=Side-by-side aircraft comparison");
    await page.getByRole("button", { name: "Clear" }).click();
    await page
      .getByText("Side-by-side aircraft comparison")
      .waitFor({ state: "hidden" });

    inquiryMockConfig = { inquiryId: "JC-QA-MOCK-001", capturedPayload: null };
    await page.getByRole("button", { name: "Check availability" }).first().click();
    await page.waitForSelector("#callback-drawer-title");
    await page.locator('input[name="contact.name"]').fill("QA Verification");
    await page.locator('input[name="contact.phone"]').fill("+919810000000");
    await page.locator('input[name="contact.phone"]').blur();
    const fromInput = page.locator('input[name="trip.legs.0.from"]');
    if (await fromInput.isVisible()) {
      await fromInput.fill("New Delhi (DEL)");
      await page.locator('input[name="trip.legs.0.to"]').fill("Jaipur (JAI)");
    }
    const consentBox = page.locator('[data-slot="sheet-content"] label[for$="-consent"]');
    await consentBox.scrollIntoViewIfNeeded();
    await consentBox.click();
    const submitBtn = page.locator('[data-slot="sheet-content"] button[type="submit"]');
    await submitBtn.scrollIntoViewIfNeeded();
    await submitBtn.click();
    await page.waitForSelector("text=JC-QA-MOCK-001");
    await page.keyboard.press("Escape");

    // =========================================================================
    // GRAPH C: Offline Concierge -> Corrections -> Zero Luggage -> Validation -> Enquiry -> Clear/Reload
    // =========================================================================
    console.log("Graph C: Offline Concierge flows, corrections, Devanagari, scene commands, Clear/Reload...");
    await page.goto(`${BASE}/fleet/hawker-4000`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Open Jayant Concierge" }).click();
    const cInput = page.locator('input[aria-label="Ask Jayant Concierge"]');

    const conciergeRequests = [];
    const reqSpy = (req) => conciergeRequests.push(req.url());
    page.on("request", reqSpy);

    await submitConciergeAndWait(page, cInput, "3 bags");
    assert(
      !(await page.locator('[data-testid="studio-cutaway-panel"]').isVisible()),
      "'3 bags' erroneously triggered cutaway scene"
    );

    await submitConciergeAndWait(page, cInput, "Delhi to Mumbai 6 passengers 3 bags");
    let summaryText = await page
      .locator('[data-testid="concierge-trip-summary"]')
      .innerText();
    assert(summaryText.includes("3 bags"), `Expected 3 bags, got: ${summaryText}`);

    await submitConciergeAndWait(page, cInput, "no bags");
    assert(
      !(await page.locator('[data-testid="studio-cutaway-panel"]').isVisible()),
      "'no bags' erroneously triggered cutaway scene"
    );
    summaryText = await page
      .locator('[data-testid="concierge-trip-summary"]')
      .innerText();
    assert(
      summaryText.includes("0 bags (no luggage)") && !summaryText.includes("3 bags"),
      `Expected 0 bags without 3 bags, got: ${summaryText}`
    );

    for (const invalidPax of ["0 passengers", "-2 passengers", "2.5 passengers"]) {
      await submitConciergeAndWait(page, cInput, invalidPax);
      const recCount = await page
        .locator('[data-testid="concierge-recommendations"]')
        .count();
      assert(recCount === 0, `'${invalidPax}' returned stale recommendations`);
    }

    await submitConciergeAndWait(page, cInput, "4 passengers");
    assert(
      (await page.locator('[data-testid="concierge-recommendations"]').count()) > 0,
      "Recovery after invalid passenger count failed"
    );

    await submitConciergeAndWait(page, cInput, "Delhi to Delhi 4 passengers");
    assert(
      (await page.locator('[data-testid="concierge-recommendations"]').count()) === 0,
      "Delhi to Delhi returned recommendations"
    );

    await submitConciergeAndWait(page, cInput, "Delhi to Mumbai return");
    assert(
      (await page.locator('[data-testid="concierge-recommendations"]').count()) > 0,
      "Recovery to Delhi to Mumbai return failed"
    );

    await submitConciergeAndWait(page, cInput, "Delhi se Goa 22 log");
    summaryText = await page
      .locator('[data-testid="concierge-trip-summary"]')
      .innerText();
    assert(summaryText.includes("22 pax"), `Expected 22 pax, got: ${summaryText}`);

    await submitConciergeAndWait(page, cInput, "दिल्ली से मुंबई ६ यात्री");
    summaryText = await page
      .locator('[data-testid="concierge-trip-summary"]')
      .innerText();
    assert(summaryText.includes("6 pax"), `Expected 6 pax in summary, got: ${summaryText}`);
    assert(!summaryText.includes("22 pax"), "Stale 22 pax retained in summary");
    assert(
      summaryText.includes("New Delhi (DEL) -> Mumbai (BOM)"),
      `Expected DEL -> BOM in summary, got: ${summaryText}`
    );

    await submitConciergeAndWait(page, cInput, "show baggage");
    await page.waitForSelector('[data-testid="studio-cutaway-panel"]');

    page.off("request", reqSpy);
    assert(
      conciergeRequests.length === 0,
      `Concierge fired network requests: ${conciergeRequests.join(", ")}`
    );

    await page.getByRole("button", { name: "Open Jayant Concierge" }).click();
    await page
      .locator('[data-testid="concierge-recommendations"] button:has-text("Compare")')
      .first()
      .click();

    inquiryMockConfig = { inquiryId: "JC-QA-MOCK-002", capturedPayload: null };
    await page
      .locator('[data-testid="concierge-recommendations"] button:has-text("Carry to enquiry")')
      .first()
      .click();
    await page.waitForSelector("#callback-drawer-title");

    const fromVal = await page.locator('input[name="trip.legs.0.from"]').inputValue();
    const toVal = await page.locator('input[name="trip.legs.0.to"]').inputValue();
    const paxVal = await page.locator('input[name="trip.passengers"]').inputValue();
    const notesVal = await page.locator('textarea[name="trip.notes"]').inputValue();
    assert(fromVal.includes("New Delhi (DEL)"), `Expected DEL in form from, got: ${fromVal}`);
    assert(toVal.includes("Mumbai (BOM)"), `Expected BOM in form to, got: ${toVal}`);
    assert(paxVal === "6", `Expected 6 in form passengers, got: ${paxVal}`);
    assert(notesVal.includes("Bags: 0"), `Expected Bags: 0 in form notes, got: ${notesVal}`);

    await page.locator('input[name="contact.name"]').fill("QA Pass 4");
    await page.locator('input[name="contact.phone"]').fill("+919810000000");
    await page.locator('input[name="contact.phone"]').blur();
    const cConsent = page.locator('[data-slot="sheet-content"] label[for$="-consent"]');
    await cConsent.scrollIntoViewIfNeeded();
    await cConsent.click();
    const cSubmit = page.locator('[data-slot="sheet-content"] button[type="submit"]');
    await cSubmit.scrollIntoViewIfNeeded();
    await cSubmit.click();
    await page.waitForSelector("text=JC-QA-MOCK-002");

    const captured = inquiryMockConfig.capturedPayload;
    assert(captured?.trip?.passengers === 6, `Payload passengers mismatch: ${captured?.trip?.passengers}`);
    assert(
      captured?.trip?.legs?.[0]?.from?.includes("New Delhi"),
      `Payload from mismatch: ${captured?.trip?.legs?.[0]?.from}`
    );
    assert(
      captured?.trip?.legs?.[0]?.to?.includes("Mumbai"),
      `Payload to mismatch: ${captured?.trip?.legs?.[0]?.to}`
    );
    assert(
      captured?.trip?.notes?.includes("Bags: 0"),
      `Payload notes missing Bags: 0: ${captured?.trip?.notes}`
    );

    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Open Jayant Concierge" }).click();
    await page.getByRole("button", { name: "Clear Concierge session" }).click();
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Open Jayant Concierge" }).click();
    const summaryAfterReload = await page
      .locator('[data-testid="concierge-trip-summary"]')
      .count();
    assert(summaryAfterReload === 0, "Cleared Concierge session resurrected on reload");
    await page.getByRole("button", { name: "Close Jayant Concierge" }).click();

    // =========================================================================
    // GRAPH D: Lazy-load single GLB for AW139 + 3 New Dedicated Models + Lost WebGL
    // =========================================================================
    console.log("Graph D: Lazy-load single GLB verification (AW139, Hawker 850XP, ATR 72-600, Airbus A320) + Lost WebGL...");
    const glbModelsToCheck = [
      ["leonardo-aw139", "/models/v1/detailed/aw139.glb", "aw139-detailed-desktop.png"],
      ["hawker-850xp", "/models/v1/detailed/hawker-850xp.glb", "hawker-850xp-desktop.png"],
      ["atr-72-600", "/models/v1/detailed/atr-72-600.glb", "atr-72-600-desktop.png"],
      ["airbus-a320-charter", "/models/v1/detailed/airbus-a320-charter.glb", "airbus-a320-desktop.png"],
    ];

    for (const [slug, glbPath, shotName] of glbModelsToCheck) {
      await navigateAndVerifySingleGlb(page, slug, glbPath);
      await page.screenshot({ path: path.join(SHOT_DIR, shotName) });
    }

    // Simulate lost WebGL context on the active stage
    await page.evaluate(() => {
      const canvas = document.querySelector('[data-testid="aircraft-three-stage"] canvas');
      if (canvas) {
        canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
      }
    });
    await page.waitForSelector('[data-testid="aircraft-static-fallback"]');

    await ctx.close();

    // =========================================================================
    // GRAPH E: 360px Mobile Overflow + Screenshots & Reduced Motion
    // =========================================================================
    console.log("Graph E: 360px mobile overflow check, screenshots & Reduced Motion...");
    const mCtx = await browser.newContext({
      viewport: { width: 360, height: 740 },
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mCtx.newPage();
    mPage.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`[360px console.error] ${msg.text()}`);
    });
    mPage.on("pageerror", (err) => {
      errors.push(`[360px pageerror] ${err.message}`);
    });

    const mobileRoutes = [
      "/",
      "/fleet",
      "/fleet/hawker-4000",
      "/fleet/leonardo-aw139",
      "/fleet/dassault-falcon-2000lx",
      "/fleet/hawker-850xp",
      "/fleet/atr-72-600",
      "/fleet/airbus-a320-charter",
    ];
    for (const url of mobileRoutes) {
      await mPage.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
      if (url.startsWith("/fleet/")) {
        await waitForStageCanvasPainted(mPage);
      }
      const overflow = await mPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      assert(!overflow, `360px horizontal overflow on ${url}`);
    }

    for (const [slug, shotName] of [
      ["hawker-850xp", "hawker-850xp-360.png"],
      ["atr-72-600", "atr-72-600-360.png"],
      ["airbus-a320-charter", "airbus-a320-360.png"],
    ]) {
      await mPage.goto(`${BASE}/fleet/${slug}`, { waitUntil: "networkidle" });
      await waitForStageCanvasPainted(mPage);
      await mPage.screenshot({ path: path.join(SHOT_DIR, shotName) });
    }
    await mCtx.close();

    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(`${BASE}/fleet/leonardo-aw139`, { waitUntil: "networkidle" });
    await rmPage.waitForSelector('[data-testid="aircraft-static-fallback"]');
    await rmCtx.close();
  } finally {
    await browser.close();
  }

  // Disabled WebGL browser launch
  const noWebgl = await chromium.launch({
    ...(CHROME_PATH ? { executablePath: CHROME_PATH } : {}),
    headless: true,
    args: ["--disable-webgl", "--disable-webgl2"],
  });
  try {
    const nwCtx = await noWebgl.newContext({ viewport: { width: 360, height: 740 } });
    const nwPage = await nwCtx.newPage();
    nwPage.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`[no-webgl console.error] ${msg.text()}`);
    });
    await nwPage.goto(`${BASE}/fleet/atr-72-600`, { waitUntil: "networkidle" });
    await nwPage.waitForSelector('[data-testid="aircraft-static-fallback"]');
    await nwCtx.close();
  } finally {
    await noWebgl.close();
  }

  if (errors.length > 0) {
    console.error("QA GRAPH ERRORS:\n" + errors.join("\n"));
    process.exit(1);
  }
  console.log(
    `QA GRAPH PASSED: All ${PUBLISHED_SLUGS.length} pages, ${PUBLISHED_SLUGS.length} PDFs, 5 stages, shortlist/compare, mocked enquiry, offline Concierge, Devanagari, 360px/desktop, lazy GLBs, reduced-motion, no-WebGL, and lost-WebGL checks succeeded with 0 errors.`
  );
  console.log(`Screenshots saved in: ${SHOT_DIR}`);
}

runGraph().catch((err) => {
  console.error(err);
  process.exit(1);
});
