import type { CreateInquiryInput } from "@/server/inquiry-validation";

// The same attempt keeps its reference on ambiguous transport failures.
export function formReference(key: string) {
  return "JC-" + key.replace(/[^a-z0-9]/gi, "").slice(-16).toUpperCase();
}

export async function submitToNetlifyForms(
  payload: CreateInquiryInput,
  inquiryId: string
): Promise<boolean> {
  try {
    if (payload.honeypot || !payload.consents.inquiryContact) return false;
    const routeSummary = payload.trip.legs
      .map((leg) =>
        [leg.from, leg.to, leg.localDate, leg.localTimeWindow]
          .filter(Boolean)
          .join(" -> ")
      )
      .filter(Boolean)
      .join(" | ");

    const body = new URLSearchParams();
    body.set("form-name", "charter-inquiry");
    body.set("bot-field", "");
    body.set(
      "subject",
      `New Jayant Charter inquiry ${inquiryId} (${payload.trip.service})`
    );
    body.set("inquiryId", inquiryId);
    body.set("name", payload.contact.name);
    body.set("phone", payload.contact.phone);
    body.set("email", payload.contact.email || "");
    body.set("service", payload.trip.service);
    body.set("tripType", payload.trip.type);
    body.set("routeSummary", routeSummary);
    body.set(
      "returnDate",
      payload.trip.type === "return" ? payload.trip.returnDate || "" : ""
    );
    body.set("flexibleDates", String(Boolean(payload.trip.flexibleDates)));
    body.set("timezone", payload.trip.timezone || "");
    body.set(
      "passengers",
      payload.trip.passengers != null ? String(payload.trip.passengers) : ""
    );
    body.set("venue", payload.trip.venue || "");
    body.set("enginePreference", payload.trip.enginePreference || "");
    body.set("aircraftPreference", payload.trip.aircraftPreferenceId || "");
    body.set("notes", payload.trip.notes || "");
    body.set("landingPath", payload.source.landingPath || "");
    body.set("referralToken", payload.source.referralToken || "");
    body.set("utmSource", payload.source.utmSource || "");
    body.set("utmMedium", payload.source.utmMedium || "");
    body.set("utmCampaign", payload.source.utmCampaign || "");
    body.set("inquiryContact", "true");
    body.set("consentNoticeVersion", payload.consents.noticeVersion);
    body.set("marketingConsent", String(Boolean(payload.consents.marketing)));

    const res = await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      keepalive: true,
      signal: AbortSignal.timeout(15000),
    });
    return res.ok && !res.redirected;
  } catch {
    return false;
  }
}
