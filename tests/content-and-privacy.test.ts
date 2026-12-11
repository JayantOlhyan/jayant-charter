import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getAircraftBySlug,
  getAllFaqs,
  getAllFleetAircraftBaseline,
  getPublishedAircraft,
  getPublishedFleetAircraftBaseline,
  getPublishedGlossaryTerms,
  getPublishedGlobalDestinations,
  getPublishedGlobalRoutes,
  getPublishedServices,
  getSceneById,
  getServiceBySlug,
  getSiteSettings,
} from "@/content/repository";
import caseStudiesRaw from "@content/case-studies.json";
import { getSiteUrl, isSiteIndexable } from "@/lib/seo";

describe("Content integrity, aircraft identity, and privacy rules (AC03, AC17, AC20, AC23, AC24)", () => {
  it("AC03: preserves Hawker 4000 realistic 3-config assets and Falcon 2000 Classic identity", () => {
    const hawker = getAircraftBySlug("hawker-4000");
    expect(hawker).toBeDefined();
    expect(hawker?.configurations.map((c) => c.id)).toEqual([
      "flight",
      "parked",
      "boarding",
    ]);

    const falcon = getAircraftBySlug("falcon-2000-classic");
    expect(falcon).toBeDefined();
    expect(falcon?.displayTitle).toContain("Classic");
    expect(falcon?.displayTitle).not.toMatch(/\b(EX|LX|LXS)\b/);
    expect(falcon?.configurations.map((c) => c.id)).toEqual(["flight", "parked"]);
  });

  it("PRD 7.2: never attaches Hawker or Falcon as 22-passenger group charter aircraft", () => {
    const group = getServiceBySlug("group-charter");
    expect(group).toBeDefined();
    expect(group?.relatedAircraftIds).toEqual([]);
  });

  it("AC17: keeps draft case studies unpublished and empty scaffolds removed", () => {
    const publishedStudies = caseStudiesRaw.filter(
      (c: { status?: string }) => c.status === "published"
    );
    expect(publishedStudies).toHaveLength(0);
    expect(
      fs.existsSync(path.join(process.cwd(), "src/app/case-studies"))
    ).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "src/app/insights"))).toBe(
      false
    );
    expect(fs.existsSync(path.join(process.cwd(), "src/app/charter"))).toBe(
      false
    );
  });

  it("AC23: preserves contact-setup pause until live channels are configured", () => {
    const settings = getSiteSettings();
    expect(settings.channels.email).toBeNull();
    expect(settings.channels.whatsappUrl).toBeNull();
    expect(settings.featureFlags.showPreviewBanner).toBe(true);
  });

  it("AC20 & AC24: ensures zero internal partner names or banned claims exist in public content", () => {
    const contentDir = path.join(process.cwd(), "content");
    const files = fs.readdirSync(contentDir).filter((f) => f.endsWith(".json"));
    for (const file of files) {
      const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
      expect(raw).not.toMatch(/\bsumit\b/i);
      expect(raw).not.toMatch(/\btransworld\b/i);
      expect(raw).not.toMatch(/\bour fleet\b/i);
      expect(raw).not.toMatch(/30\s*minutes/i);
    }
    const services = getPublishedServices();
    const destinations = getPublishedGlobalDestinations();
    const routes = getPublishedGlobalRoutes();

    expect(services).toHaveLength(18);
    expect(destinations).toHaveLength(18);
    expect(routes).toHaveLength(16);
    expect(getPublishedAircraft()).toHaveLength(2);

    for (const svc of services) {
      expect(svc.seo.title).not.toMatch(/\|\s*Jayant Charter\s*$/i);
    }
    for (const dest of destinations) {
      expect(dest.airports.length).toBeGreaterThan(0);
      expect(dest.seo.title).not.toMatch(/\|\s*Jayant Charter\s*$/i);
    }
    for (const rt of routes) {
      expect(rt.seo.title).not.toMatch(/\|\s*Jayant Charter\s*$/i);
    }
  });

  it("Validates reusable 3D scene records, broadside profile keyframes, and lighting modes", () => {
    const arrivalScene = getSceneById("home-arrival-approach");
    expect(arrivalScene).toBeDefined();
    expect(arrivalScene?.aircraftId).toBe("hawker-4000");
    expect(arrivalScene?.keyframes.arrival.thetaDeg).toBe(-36);
    expect(arrivalScene?.keyframes.approach.thetaDeg).toBe(0);
    expect(arrivalScene?.keyframes.planform?.thetaDeg).toBe(90);
    expect(arrivalScene?.keyframes.planform?.phiDeg).toBe(14);
    expect(arrivalScene?.qualityPolicy.mobileExplicitOnly).toBe(true);
    expect(arrivalScene?.qualityPolicy.reducedMotionStatic).toBe(true);

    const hangarScene = getSceneById("hangar-studio-explorer");
    expect(hangarScene).toBeDefined();
    expect(hangarScene?.lightingModes.map((m) => m.id)).toEqual([
      "twilight",
      "daylight",
      "dusk",
    ]);
  });

  it("SEO/GEO/AEO: enforces 50-60 char titles, 140-160 char descriptions, 40-60 word answers, and glossary sync", () => {
    const suffix = " | Jayant Charter";
    const services = getPublishedServices();
    const destinations = getPublishedGlobalDestinations();
    const routes = getPublishedGlobalRoutes();
    const aircraft = getPublishedAircraft();
    const fleetAircraft = getPublishedFleetAircraftBaseline();
    const glossary = getPublishedGlossaryTerms();
    const allFaqs = getAllFaqs();

    expect(getAllFleetAircraftBaseline()).toHaveLength(23);
    expect(fleetAircraft).toHaveLength(21);

    expect(glossary.length).toBeGreaterThanOrEqual(24);
    for (const term of glossary) {
      const wc = term.shortDefinition.trim().split(/\s+/).length;
      expect(wc).toBeGreaterThanOrEqual(40);
      expect(wc).toBeLessThanOrEqual(60);
    }
    expect(allFaqs.length).toBeGreaterThanOrEqual(60);
    for (const faq of allFaqs) {
      const wc = faq.answer.trim().split(/\s+/).length;
      expect(wc).toBeGreaterThanOrEqual(40);
      expect(wc).toBeLessThanOrEqual(60);
    }

    for (const ac of fleetAircraft) {
      expect(ac.operatorDisclosure.mode).toBe("hidden");
      expect(ac.faqs.length).toBeGreaterThanOrEqual(3);
      for (const faq of ac.faqs) {
        const wc = faq.answer.trim().split(/\s+/).length;
        expect(wc).toBeGreaterThanOrEqual(40);
        expect(wc).toBeLessThanOrEqual(60);
      }
      expect(ac.gallery.length).toBeGreaterThanOrEqual(3);
      expect(ac.bookingPdf?.highlights.length ?? 0).toBeGreaterThanOrEqual(3);
    }

    for (const item of [
      ...services,
      ...destinations,
      ...routes,
      ...aircraft,
      ...fleetAircraft,
    ]) {
      const fullTitleLen = (item.seo.title + suffix).length;
      expect(fullTitleLen).toBeGreaterThanOrEqual(50);
      expect(fullTitleLen).toBeLessThanOrEqual(60);
      expect(item.seo.description.length).toBeGreaterThanOrEqual(140);
      expect(item.seo.description.length).toBeLessThanOrEqual(160);
    }

    const llms = fs.readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8");
    const llmsFull = fs.readFileSync(
      path.join(process.cwd(), "public", "llms-full.txt"),
      "utf8"
    );
    expect(llms).toContain("/glossary");
    expect(llmsFull.length).toBeGreaterThan(5000);
    for (const svc of services) expect(llms).toContain(`/services/${svc.slug}`);
    for (const dest of destinations) expect(llms).toContain(`/destinations/${dest.slug}`);
    for (const rt of routes) expect(llms).toContain(`/routes/${rt.slug}`);
    for (const fa of fleetAircraft) expect(llms).toContain(`/fleet/${fa.slug}`);
  });

  it("Netlify resilience: includes netlify.toml, __forms.html skeleton, and Netlify URL resolution", () => {
    const netlifyToml = fs.readFileSync(
      path.join(process.cwd(), "netlify.toml"),
      "utf8"
    );
    expect(netlifyToml).toContain('"$schema" = "https://open-api.netlify.com/netlify.schema.json"');
    expect(netlifyToml).toContain('publish = ".next"');

    const formsHtml = fs.readFileSync(
      path.join(process.cwd(), "public", "__forms.html"),
      "utf8"
    );
    expect(formsHtml).toContain('name="charter-inquiry"');
    expect(formsHtml).toContain('data-netlify="true"');

    const prevNextPublic = process.env.NEXT_PUBLIC_SITE_URL;
    const prevUrl = process.env.URL;
    const prevContext = process.env.CONTEXT;
    const prevIndexable = process.env.SITE_INDEXABLE;

    try {
      delete process.env.NEXT_PUBLIC_SITE_URL;
      process.env.CONTEXT = "production";
      process.env.URL = "https://jayantcharter.netlify.app";
      process.env.SITE_INDEXABLE = "true";
      expect(getSiteUrl()).toBe("https://jayantcharter.netlify.app");
      expect(isSiteIndexable()).toBe(true);

      process.env.SITE_INDEXABLE = "false";
      expect(isSiteIndexable()).toBe(false);

      process.env.SITE_INDEXABLE = "true";
      process.env.CONTEXT = "deploy-preview";
      expect(isSiteIndexable()).toBe(false);
    } finally {
      if (prevNextPublic !== undefined) process.env.NEXT_PUBLIC_SITE_URL = prevNextPublic;
      else delete process.env.NEXT_PUBLIC_SITE_URL;
      if (prevUrl !== undefined) process.env.URL = prevUrl;
      else delete process.env.URL;
      if (prevContext !== undefined) process.env.CONTEXT = prevContext;
      else delete process.env.CONTEXT;
      if (prevIndexable !== undefined) process.env.SITE_INDEXABLE = prevIndexable;
      else delete process.env.SITE_INDEXABLE;
    }
  });
});
