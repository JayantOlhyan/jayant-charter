export type SafeAnalyticsEvent =
  | { name: "service_view"; serviceId: string; page: string }
  | { name: "aircraft_view"; aircraftId: string; deviceClass: "mobile" | "desktop" }
  | {
      name: "viewer_requested";
      sceneId: string;
      qualityTier: "mobile" | "desktop";
      trigger: "explicit" | "auto";
    }
  | { name: "viewer_ready"; assetVersion: string; elapsedBucket: "fast" | "normal" | "slow" }
  | { name: "viewer_failed"; errorCode: string; assetId: string }
  | { name: "viewer_interaction"; sceneId: string; interactionKind: "orbit" | "preset" | "config" | "hotspot" }
  | { name: "inquiry_started"; entryPage: string; service: string }
  | { name: "inquiry_validation_error"; fieldKey: string; errorCode: string }
  | { name: "inquiry_submitted"; service: string; hasReferral: boolean }
  | { name: "contact_channel_click"; channel: string; location: string };

/**
 * Emits strictly PII-free diagnostic events (PRD Section 23.1).
 * Never transmits personal contact info, phone numbers, emails, or trip notes.
 * Dispatches a CustomEvent so an approved privacy-compliant collector can subscribe later.
 */
export function trackSafeEvent(event: SafeAnalyticsEvent): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent("jc:analytics", { detail: event }));
  } catch {
    // Analytics must never interrupt user journeys
  }
}

export const CONSENT_STORAGE_KEY = "jc_analytics_consent";

export function isNewLead(code: number, receipt: { inquiryId?: string; status?: string } | null) {
  return code === 201 && receipt?.status === "received" &&
    typeof receipt.inquiryId === "string" && receipt.inquiryId.trim().length > 0;
}

// Report only known route families. Neither path parameters nor customer URL data
// are appropriate dimensions for a brokerage.
export function pageFamily(path: string): string | null {
  const root = path.split(/[?#]/)[0].split("/")[1];
  if (!root) return "/";
  return /^(about|aircraft|cancellation|contact|destinations|faq|fleet|glossary|how-it-works|inquire|membership|options|pricing|privacy|routes|services|terms)$/.test(root) ? "/" + root : null;
}

export function measurementEvent(event: SafeAnalyticsEvent) {
  if (event?.name !== "inquiry_submitted" && event?.name !== "inquiry_started") return null;
  if (!["private-jet","helicopter","group-charter","decide"].includes(event.service)) return null;
  return event.name === "inquiry_submitted"
    ? { name: "generate_lead", fields: { service_type: event.service, has_referral: event.hasReferral === true } }
    : { name: "inquiry_started", fields: { service_type: event.service } };
}

export function viewTracker() {
  let previous: string | undefined;
  return (pathname: string) => {
    if (previous === pathname) return null;
    previous = pathname;
    return pageFamily(pathname);
  };
}
