"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { ProgressiveInquiryForm } from "./ProgressiveInquiryForm";
import type { AircraftPreferenceOption, SiteSettings } from "@/content/schemas";

interface InquirePageClientProps {
  settings: SiteSettings;
  aircraftList: AircraftPreferenceOption[];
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

  const prefill = useMemo(() => {
    const rawService = searchParams.get("service") || "decide";
    const defaultService = (
      VALID_SERVICES.has(rawService) ? rawService : "decide"
    ) as "private-jet" | "group-charter" | "helicopter" | "decide";

    const rawAircraft = searchParams.get("aircraft");
    const validAircraftId = aircraftList.some((a) => a.id === rawAircraft)
      ? rawAircraft
      : null;

    const rawPax = searchParams.get("passengers");
    const parsedPax = rawPax ? Number(rawPax) : NaN;
    const defaultPassengers =
      Number.isInteger(parsedPax) && parsedPax >= 1 && parsedPax <= 500
        ? parsedPax
        : null;

    const rawTripType = searchParams.get("tripType");
    const defaultTripType: "one-way" | "return" | "multi-stop" | null =
      rawTripType === "one-way" ||
      rawTripType === "return" ||
      rawTripType === "multi-stop"
        ? rawTripType
        : null;

    return {
      key: `qp-${searchParams.toString()}`,
      defaultService,
      validAircraftId,
      defaultTopic: sanitizeQueryText(searchParams.get("topic"), 90),
      defaultFrom: sanitizeQueryText(searchParams.get("from"), 100),
      defaultTo: sanitizeQueryText(searchParams.get("to"), 100),
      defaultVenue: sanitizeQueryText(searchParams.get("venue"), 120),
      defaultPassengers,
      defaultNotes: sanitizeQueryText(searchParams.get("notes"), 400),
      defaultDepartureDate: sanitizeQueryText(searchParams.get("date"), 40),
      defaultReturnDate: sanitizeQueryText(searchParams.get("returnDate"), 40),
      defaultTripType,
    };
  }, [searchParams, aircraftList]);

  return (
    <ProgressiveInquiryForm
      key={prefill.key}
      settings={settings}
      aircraftOptions={aircraftList}
      defaultService={prefill.defaultService}
      defaultAircraftId={prefill.validAircraftId}
      defaultTopic={prefill.defaultTopic}
      defaultFrom={prefill.defaultFrom}
      defaultTo={prefill.defaultTo}
      defaultVenue={prefill.defaultVenue}
      defaultPassengers={prefill.defaultPassengers}
      defaultNotes={prefill.defaultNotes}
      defaultDepartureDate={prefill.defaultDepartureDate}
      defaultReturnDate={prefill.defaultReturnDate}
      defaultTripType={prefill.defaultTripType}
      entryPage="/inquire"
    />
  );
}
