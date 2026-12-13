import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getPublicAircraftCatalogue, getPublicCatalogueAircraftBySlug } from "@/content/repository";
import { generateAircraftDossierPdfBytes } from "@/lib/aircraft-pdf";

function readGlbJson(publicRelativeUrl: string) {
  const fullPath = path.join(process.cwd(), "public", publicRelativeUrl.replace(/^\//, ""));
  expect(fs.existsSync(fullPath), `Missing GLB file: ${fullPath}`).toBe(true);
  const buf = fs.readFileSync(fullPath);
  expect(buf.subarray(0, 4).toString("ascii")).toBe("glTF");
  expect(buf.readUInt32LE(4)).toBe(2);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as {
    nodes?: Array<{ name?: string }>;
  };
}

describe("QA Pass 4: Dedicated 3D GLB Coverage & Silhouettes", () => {
  it("gives all 21 published aircraft a valid local GLB and illustrative label", () => {
    const catalogue = getPublicAircraftCatalogue();
    expect(catalogue).toHaveLength(21);

    for (const aircraft of catalogue) {
      expect(aircraft.assets3d.mode).toBe("real-glb-with-cutaway");
      expect(aircraft.assets3d.desktopGlbUrl).toBeTruthy();
      expect(aircraft.assets3d.approximationLabel.toLowerCase()).toContain("illustrative");
      expect(aircraft.assets3d.has360Tour).toBe(false);

      const gltf = readGlbJson(aircraft.assets3d.desktopGlbUrl!);
      expect((gltf.nodes ?? []).length).toBeGreaterThan(0);
    }
  });

  it("verifies distinctive anatomical nodes in hawker-850xp, atr-72-600, and airbus-a320-charter GLBs", () => {
    const expectedNodes: Record<string, string[]> = {
      "hawker-850xp": [
        "winglet_left",
        "winglet_right",
        "cruciform_hstab",
        "engine_left",
        "engine_right",
        "vtail_fin",
      ],
      "atr-72-600": [
        "high_wing",
        "prop_left",
        "prop_right",
        "t_tail_hstab",
        "gear_sponson_left",
        "gear_sponson_right",
      ],
      "airbus-a320-charter": [
        "sharklet_left",
        "sharklet_right",
        "underwing_engine_left",
        "underwing_engine_right",
        "low_hstab",
        "vtail_fin",
      ],
    };

    for (const [slug, required] of Object.entries(expectedNodes)) {
      const ac = getPublicCatalogueAircraftBySlug(slug);
      expect(ac).toBeDefined();
      expect(ac?.assets3d.desktopGlbUrl).toBe(`/models/v1/detailed/${slug}.glb`);
      const gltf = readGlbJson(ac!.assets3d.desktopGlbUrl!);
      const names = new Set((gltf.nodes ?? []).map((n) => n.name).filter(Boolean));
      for (const nodeName of required) {
        expect(names.has(nodeName), `${slug} GLB missing node ${nodeName}`).toBe(true);
      }
    }
  });

  it("generates valid PDF 1.4 dossiers for hawker-850xp, atr-72-600, and airbus-a320-charter", () => {
    for (const slug of ["hawker-850xp", "atr-72-600", "airbus-a320-charter"]) {
      const ac = getPublicCatalogueAircraftBySlug(slug)!;
      const bytes = generateAircraftDossierPdfBytes(ac, {
        from: "DEL",
        to: "BOM",
        passengers: 6,
      });
      const text = new TextDecoder("latin1").decode(bytes);
      expect(text.startsWith("%PDF-1.4\n")).toBe(true);
      expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
      expect(text).not.toMatch(/\bGLB\b/);
      expect(text).not.toMatch(/\/admin\/fleet/);
    }
  });
});
