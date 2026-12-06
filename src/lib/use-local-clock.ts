"use client";

import { useEffect, useState } from "react";

export interface LocalClockState {
  time: string;
  zoneLabel: string;
  headerText: string;
  ready: boolean;
}

const SHORT_ZONE_ALIASES: Record<string, string> = {
  "Asia/Kolkata": "IST",
  "Asia/Calcutta": "IST",
};

function resolveZoneAbbreviation(timeZone?: string): string {
  if (timeZone && SHORT_ZONE_ALIASES[timeZone]) {
    return SHORT_ZONE_ALIASES[timeZone];
  }

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(new Date());
    const abbr = parts.find((p) => p.type === "timeZoneName")?.value?.trim();
    if (abbr && !abbr.startsWith("GMT") && abbr.length <= 6) {
      return abbr;
    }
    if (timeZone && timeZone.includes("/")) {
      const citySeg = timeZone.split("/").pop()?.replace(/_/g, " ");
      if (citySeg) return citySeg;
    }
    if (abbr) return abbr;
  } catch {
    // ignore formatting errors
  }

  return "Local";
}

function formatLocalTime(): LocalClockState {
  try {
    const now = new Date();
    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: detectedTz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);

    const zoneLabel = resolveZoneAbbreviation(detectedTz);
    const city =
      detectedTz && detectedTz.includes("/")
        ? detectedTz.split("/").pop()?.replace(/_/g, " ")
        : null;
    const headerText = city ? `${city} ${time}` : `Local ${time} ${zoneLabel}`;

    return { time, zoneLabel, headerText, ready: true };
  } catch {
    return { time: "--:--", zoneLabel: "Local", headerText: "", ready: false };
  }
}

/**
 * Live 24-hour clock formatted cleanly from the visitor's browser/OS IANA timezone
 * via Intl.DateTimeFormat without network fetches.
 */
export function useLocalClock(): LocalClockState {
  const [state, setState] = useState<LocalClockState>({
    time: "--:--",
    zoneLabel: "Local",
    headerText: "",
    ready: false,
  });

  useEffect(() => {
    const update = () => {
      setState(formatLocalTime());
    };

    update();
    const interval = window.setInterval(update, 10_000);
    return () => window.clearInterval(interval);
  }, []);

  return state;
}
