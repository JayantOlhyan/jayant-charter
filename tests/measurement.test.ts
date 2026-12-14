import { describe, expect, it } from "vitest";
import { isNewLead, measurementEvent, pageFamily, viewTracker } from "@/lib/analytics";
import { cleanAttribution } from "@/features/inquiry/attribution";

describe("brokerage measurement", () => {
  it("counts only a new accepted inquiry, never a replay, fallback or booking", () => {
    const receipt = { status: "received", inquiryId: "fixture" };
    expect(isNewLead(201, receipt)).toBe(true);
    for (const code of [200, 409, 422, 429, 503]) expect(isNewLead(code, receipt)).toBe(false);
    expect(isNewLead(201, {})).toBe(false);
    expect(isNewLead(201, null)).toBe(false);
  });
  it("never forwards URL parameters, private routes or free-text fields", () => {
    expect(pageFamily("/fleet/guest?email=private#notes")).toBe("/fleet");
    expect(pageFamily("/admin")).toBeNull();
    expect(pageFamily("/private-name")).toBeNull();
    expect(measurementEvent({ name:"inquiry_started", service:"helicopter", entryPage:"private" }))
      .toEqual({name:"inquiry_started", fields:{service_type:"helicopter"}});
    expect(measurementEvent({ name:"inquiry_submitted",service:"guest@example.org",hasReferral:true })).toBeNull();
    expect(measurementEvent({ name:"viewer_failed",errorCode:"private",assetId:"a" })).toBeNull();
  });
  it("deduplicates consecutive views without dropping back navigation or new aircraft", () => {
    const view = viewTracker();
    expect(["/","/","/fleet/a","/fleet/b","/"].map(view)).toEqual(["/",null,"/fleet","/fleet","/"]);
  });
  it("rejects unsafe and oversized campaign fields and retains case-sensitive referral codes", () => {
    expect(cleanAttribution({ landingPath:"/fleet/bell-407",utmCampaign:"wedding_2026",utmSource:"LinkedIn",utmMedium:"SOCIAL",referralToken:"Partner-A" })).toEqual({
      landingPath:"/fleet/bell-407",utmCampaign:"wedding_2026",utmSource:"linkedin",utmMedium:"social",referralToken:"Partner-A"
    });
    expect(cleanAttribution({landingPath:"//host",utmSource:"a@b.com",utmCampaign:"1234567890",utmMedium:"x".repeat(65),referralToken:"secret?"})).toEqual(cleanAttribution({}));
  });
});
