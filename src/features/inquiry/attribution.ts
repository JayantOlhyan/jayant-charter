"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export interface AttributionContext {
  landingPath: string;
  referralToken: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
}

const STORAGE_KEY = "jc_attribution_v1";

function token(raw: unknown, maxLen: number): string {
  return typeof raw === "string" && raw.length <= maxLen &&
    /^[a-zA-Z0-9_-]+$/.test(raw) && !/\d{7}/.test(raw) ? raw : "";
}

export function cleanAttribution(input: Partial<AttributionContext>): AttributionContext {
  const path = input.landingPath;
  const sanitize = (value: unknown, max = 64) => token(value, max).toLowerCase();
  return {
    landingPath: typeof path === "string" && path.length > 0 && path.length <= 160 &&
      /^(?:\/[a-z0-9-]+)*\/?$/.test(path) && !/\d{7}/.test(path) ? path : "/",
    referralToken: token(input.referralToken, 64),
    utmSource: sanitize(input.utmSource),
    utmMedium: sanitize(input.utmMedium),
    utmCampaign: sanitize(input.utmCampaign, 80),
  };
}

export function readAttributionContext(): AttributionContext {
  if (typeof window === "undefined") return cleanAttribution({});
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (stored) return cleanAttribution(JSON.parse(stored));
  } catch {
    // Session storage may be unavailable.
  }
  return cleanAttribution({ landingPath: window.location.pathname });
}

export function AttributionTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    try {
      // First touch only. Later links must never splice fields into an earlier campaign.
      if (window.sessionStorage.getItem(STORAGE_KEY)) return;
      const one = (key: string) => {
        const values = searchParams.getAll(key);
        return values.length === 1 ? values[0] : "";
      };
      const context = cleanAttribution({
        landingPath: pathname, referralToken: one("ref"),
        utmSource: one("utm_source"), utmMedium: one("utm_medium"),
        utmCampaign: one("utm_campaign"),
      });
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
    } catch {
      // Never block the inquiry.
    }
  }, [pathname, searchParams]);
  return null;
}
