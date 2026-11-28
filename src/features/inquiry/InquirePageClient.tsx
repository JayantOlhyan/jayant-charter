"use client";

import { useSearchParams } from "next/navigation";
import { ProgressiveInquiryForm } from "./ProgressiveInquiryForm";
import type { AircraftRecord, SiteSettings } from "@/content/schemas";

interface InquirePageClientProps {
  settings: SiteSettings;
  aircraftList: AircraftRecord[];
}

const VALID_SERVICES = new Set([
  "private-jet",
  "group-charter",
  "helicopter",
  "decide",
]);

function sanitizeQueryText(raw: string | null, maxLen: number): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : null;
}

export function InquirePageClient({
  settings,
  aircraftList,
}: InquirePageClientProps) {
  const searchParams = useSearchParams();
  const rawService = searchParams.get("service") || "decide";
  const defaultService = (
    VALID_SERVICES.has(rawService) ? rawService : "decide"
  ) as "private-jet" | "group-charter" | "helicopter" | "decide";

  const rawAircraft = searchParams.get("aircraft");
  const validAircraftId = aircraftList.some((a) => a.id === rawAircraft)
    ? rawAircraft
    : null;

  const defaultTopic = sanitizeQueryText(searchParams.get("topic"), 90);
  const defaultFrom = sanitizeQueryText(searchParams.get("from"), 100);
  const defaultTo = sanitizeQueryText(searchParams.get("to"), 100);
  const defaultVenue = sanitizeQueryText(searchParams.get("venue"), 120);
  const rawPax = searchParams.get("passengers");
  const parsedPax = rawPax ? Number(rawPax) : NaN;
  const defaultPassengers =
    Number.isInteger(parsedPax) && parsedPax >= 1 && parsedPax <= 500
      ? parsedPax
      : null;

  return (
    <ProgressiveInquiryForm
      settings={settings}
      aircraftOptions={aircraftList}
      defaultService={defaultService}
      defaultAircraftId={validAircraftId}
      defaultTopic={defaultTopic}
      defaultFrom={defaultFrom}
      defaultTo={defaultTo}
      defaultVenue={defaultVenue}
      defaultPassengers={defaultPassengers}
      entryPage="/inquire"
    />
  );
}
