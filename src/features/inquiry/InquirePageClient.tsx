"use client";

import { useEffect, useState } from "react";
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

interface ParsedQueryPrefill {
  key: string;
  defaultService: "private-jet" | "group-charter" | "helicopter" | "decide";
  validAircraftId: string | null;
  defaultTopic: string | null;
  defaultFrom: string | null;
  defaultTo: string | null;
  defaultVenue: string | null;
  defaultPassengers: number | null;
}

const DEFAULT_PREFILL: ParsedQueryPrefill = {
  key: "ssr-default",
  defaultService: "decide",
  validAircraftId: null,
  defaultTopic: null,
  defaultFrom: null,
  defaultTo: null,
  defaultVenue: null,
  defaultPassengers: null,
};

export function InquirePageClient({
  settings,
  aircraftList,
}: InquirePageClientProps) {
  const [prefill, setPrefill] = useState<ParsedQueryPrefill>(DEFAULT_PREFILL);

  useEffect(() => {
    const search = window.location.search;
    if (!search) return;
    const params = new URLSearchParams(search);
    const rawService = params.get("service") || "decide";
    const defaultService = (
      VALID_SERVICES.has(rawService) ? rawService : "decide"
    ) as "private-jet" | "group-charter" | "helicopter" | "decide";

    const rawAircraft = params.get("aircraft");
    const validAircraftId = aircraftList.some((a) => a.id === rawAircraft)
      ? rawAircraft
      : null;

    const rawPax = params.get("passengers");
    const parsedPax = rawPax ? Number(rawPax) : NaN;
    const defaultPassengers =
      Number.isInteger(parsedPax) && parsedPax >= 1 && parsedPax <= 500
        ? parsedPax
        : null;

    setPrefill({
      key: `client-${search}`,
      defaultService,
      validAircraftId,
      defaultTopic: sanitizeQueryText(params.get("topic"), 90),
      defaultFrom: sanitizeQueryText(params.get("from"), 100),
      defaultTo: sanitizeQueryText(params.get("to"), 100),
      defaultVenue: sanitizeQueryText(params.get("venue"), 120),
      defaultPassengers,
    });
  }, [aircraftList]);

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
      entryPage="/inquire"
    />
  );
}
