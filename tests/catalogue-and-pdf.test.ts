import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  getPublicAircraftCatalogue,
  getPublicCatalogueAircraftBySlug,
} from "@/content/repository";
import {
  PRIORITY_AIRCRAFT_SLUGS,
  buildCompareSharePath,
} from "@/lib/aircraft-catalogue";
import { generateAircraftDossierPdfBytes } from "@/lib/aircraft-pdf";
import { GET as getPdfRoute } from "@/app/api/fleet/[slug]/pdf/route";

describe("Shared Typed Aircraft Catalogue & Real PDF Dossier", () => {
  it("exposes sanitized public catalogue with priority aircraft and zero private operator leaks", () => {
    const catalogue = getPublicAircraftCatalogue();
    expect(catalogue).toHaveLength(21);

    for (const slug of PRIORITY_AIRCRAFT_SLUGS) {
      const item = getPublicCatalogueAircraftBySlug(slug);
      expect(item).toBeDefined();
      expect(item?.isPriority).toBe(true);
      expect(item?.seats.length).toBeGreaterThan(0);
      expect(item?.unknownFields.length).toBeGreaterThan(0);
      expect(item?.assets3d.has360Tour).toBe(false);
    }

    const aw139 = getPublicCatalogueAircraftBySlug("leonardo-aw139");
    expect(aw139?.isHelicopter).toBe(true);
    expect(aw139?.helicopterOps).not.toBeNull();
    expect(aw139?.assets3d.airframeArchetype).toBe("heli-wheeled");

    const serialized = JSON.stringify(catalogue);
    expect(serialized).not.toMatch(/\bsumit\b/i);
    expect(serialized).not.toMatch(/\btransworld\b/i);
    expect(serialized).not.toMatch(/\bVT-[A-Z]{3}\b/);
  });

  it("encodes strictly model IDs in shareable comparison links", () => {
    const catalogue = getPublicAircraftCatalogue();
    const path = buildCompareSharePath(
      [
        "dassault-falcon-2000lx",
        "hawker-4000",
        "leonardo-aw139",
        "bell-407",
        "nonexistent-secret",
      ],
      catalogue
    );
    expect(path).toBe(
      "/fleet?compare=dassault-falcon-2000lx,hawker-4000,leonardo-aw139"
    );
  });

  it("generates valid PDF 1.4 binary bytes for priority aircraft", () => {
    for (const slug of PRIORITY_AIRCRAFT_SLUGS) {
      const ac = getPublicCatalogueAircraftBySlug(slug)!;
      const bytes = generateAircraftDossierPdfBytes(ac, {
        from: "New Delhi (DEL)",
        to: "Dubai Al Maktoum (DWC)",
        passengers: 6,
      });
      const text = new TextDecoder("latin1").decode(bytes);
      expect(text.startsWith("%PDF-1.4\n")).toBe(true);
      expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
      expect(text).toContain(ac.displayTitle);
      expect(text).toContain("New Delhi \\(DEL\\)");
    }
  });

  it("serves HTTP 200 application/pdf from /api/fleet/[slug]/pdf and 404 for unknown slug", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/fleet/hawker-4000/pdf?from=DEL&to=DWC&pax=6"
    );
    const res = await getPdfRoute(req, {
      params: Promise.resolve({ slug: "hawker-4000" }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    const buf = new Uint8Array(await res.arrayBuffer());
    const header = new TextDecoder("latin1").decode(buf.slice(0, 8));
    expect(header).toBe("%PDF-1.4");

    const notFoundRes = await getPdfRoute(req, {
      params: Promise.resolve({ slug: "unknown-jet" }),
    });
    expect(notFoundRes.status).toBe(404);
  });
});
