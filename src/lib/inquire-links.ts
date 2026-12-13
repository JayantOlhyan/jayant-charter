export type ServicePref =
  | "private-jet"
  | "group-charter"
  | "helicopter"
  | "decide";

export interface InquiryPrefillOptions {
  service?: ServicePref;
  aircraftId?: string | null;
  topic?: string | null;
  from?: string | null;
  to?: string | null;
  venue?: string | null;
  passengers?: number | null;
  notes?: string | null;
  departureDate?: string | null;
  returnDate?: string | null;
  tripType?: "one-way" | "return" | "multi-stop" | null;
}

/**
 * Pure URL builder usable from both Server Components and Client Components
 * to link directly to the Inquiry Center with pre-filled service/route/topic params.
 */
export function buildInquireHref(prefill?: InquiryPrefillOptions): string {
  if (!prefill) return "/inquire";
  const params = new URLSearchParams();
  if (prefill.service) params.set("service", prefill.service);
  if (prefill.aircraftId) params.set("aircraft", prefill.aircraftId);
  if (prefill.topic) params.set("topic", prefill.topic);
  if (prefill.from) params.set("from", prefill.from);
  if (prefill.to) params.set("to", prefill.to);
  if (prefill.venue) params.set("venue", prefill.venue);
  if (typeof prefill.passengers === "number") {
    params.set("passengers", String(prefill.passengers));
  }
  if (prefill.notes) params.set("notes", prefill.notes);
  if (prefill.departureDate) params.set("date", prefill.departureDate);
  if (prefill.returnDate) params.set("returnDate", prefill.returnDate);
  if (prefill.tripType) params.set("tripType", prefill.tripType);
  const qs = params.toString();
  return qs ? `/inquire?${qs}` : "/inquire";
}
