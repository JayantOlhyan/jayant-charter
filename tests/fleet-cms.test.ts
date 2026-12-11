import { beforeEach, describe, expect, it } from "vitest";
import { resetInquiryDbForTests } from "@/server/db/client";
import {
  createAdminSessionToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "@/server/admin-auth";
import {
  getEffectiveFleetAircraftBySlug,
  getEffectiveFleetAircraftList,
  resetFleetAircraftOverride,
  sanitizeFleetAircraftForPublic,
  saveFleetAircraftOverride,
} from "@/server/fleet-cms-store";

describe("Admin Auth & Fleet CMS SQLite Override Store", () => {
  beforeEach(() => {
    process.env.INQUIRY_DB_PATH = ":memory:";
    delete process.env.ADMIN_CMS_PASSWORD;
    delete process.env.ADMIN_SESSION_SECRET;
    resetInquiryDbForTests();
  });

  it("signs, verifies, and rejects tampered admin session cookies", () => {
    expect(verifyAdminPassword("jayant-dev-cms")).toBe(true);
    expect(verifyAdminPassword("wrong-password")).toBe(false);

    const token = createAdminSessionToken("jayant-admin");
    expect(verifyAdminSessionToken(token)).toEqual({
      valid: true,
      actor: "jayant-admin",
    });

    // Tamper signature
    const [payload, sig] = token.split(".");
    const tampered = `${payload}.${sig.slice(0, -2)}XX`;
    expect(verifyAdminSessionToken(tampered)).toEqual({ valid: false });
    expect(verifyAdminSessionToken(undefined)).toEqual({ valid: false });
  });

  it("saves CMS overrides (disclosure mode, tails, 3D toggle) and resets cleanly to baseline", async () => {
    const targetSlug = "dassault-falcon-2000lx";
    const baselineList = await getEffectiveFleetAircraftList();
    const baselineCount = baselineList.length;
    const baseline = await getEffectiveFleetAircraftBySlug(targetSlug);
    expect(baseline).toBeDefined();
    expect(baseline?.operatorDisclosure.mode).toBe("hidden");
    expect(baseline?.model3d.enabled).toBe(false);

    const sanitized = sanitizeFleetAircraftForPublic(baseline!);
    expect(sanitized.operatorDisclosure.tails).toEqual([]);
    expect(sanitized.operatorDisclosure.operatorName).toBe("Licensed NSOP / AOC Carrier");

    const updated = await saveFleetAircraftOverride(
      targetSlug,
      {
        operatorDisclosure: {
          ...baseline!.operatorDisclosure,
          mode: "open",
          operatorName: "Custom NSOP Operator Partner",
          tails: [
            {
              registration: "VT-TEST",
              seatsListed: 10,
              note: "Test tail verified in CMS",
              activeForQuote: true,
            },
          ],
          totalListedTails: 1,
        },
        verificationStatus: "dgca-permit-listed",
        statusBannerText: "",
        status: "published",
        gallery: baseline!.gallery,
        model3d: {
          enabled: true,
          desktopGlbUrl: "/models/v1/falcon-test.glb",
          mobileGlbUrl: "/models/v1/falcon-test-mobile.glb",
          posterUrl: baseline!.gallery[0]!.url,
          environmentUrl: "/models/v1/studio-env.hdr",
          notes: "3D twin-engine preview active",
        },
        bookingPdf: {
          url: "/pdfs/fleet/dassault-falcon-2000lx.pdf",
          title: "Custom Falcon 2000LX Booking Dossier",
          version: "2026 Custom",
          fileSizeLabel: "1.4 MB",
          highlights: [
            "Verified cabin dimensions, seating layout & baggage limits",
            "Route range & cruise performance",
            "DGCA NSOP / AOC safety & operator verification checklist",
          ],
        },
      },
      "jayant-tester"
    );

    expect(updated.operatorDisclosure.mode).toBe("open");
    expect(updated.operatorDisclosure.operatorName).toBe(
      "Custom NSOP Operator Partner"
    );
    expect(updated.operatorDisclosure.tails[0]?.registration).toBe("VT-TEST");
    expect(updated.model3d.enabled).toBe(true);
    expect(updated.bookingPdf?.url).toBe("/pdfs/fleet/dassault-falcon-2000lx.pdf");

    // Reload from DB
    const fetched = await getEffectiveFleetAircraftBySlug(targetSlug);
    expect(fetched?.operatorDisclosure.mode).toBe("open");
    expect(fetched?.model3d.desktopGlbUrl).toBe("/models/v1/falcon-test.glb");

    // Draft hiding test
    await saveFleetAircraftOverride(targetSlug, {
      operatorDisclosure: {
        ...baseline!.operatorDisclosure,
        mode: "hidden",
      },
      verificationStatus: baseline!.verificationStatus,
      statusBannerText: baseline!.statusBannerText,
      status: "draft",
      gallery: baseline!.gallery,
      model3d: baseline!.model3d,
    });
    expect(await getEffectiveFleetAircraftBySlug(targetSlug)).toBeUndefined();
    const publishedList = await getEffectiveFleetAircraftList();
    expect(publishedList).toHaveLength(baselineCount - 1);

    // Reset restores full baseline and removes override
    const restored = await resetFleetAircraftOverride(targetSlug);
    expect(restored.status).toBe("published");
    expect(restored.operatorDisclosure.mode).toBe("hidden");
    expect(restored.model3d.enabled).toBe(false);
    expect(await getEffectiveFleetAircraftList()).toHaveLength(baselineCount);
  });
});
