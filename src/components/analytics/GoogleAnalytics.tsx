"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import {
  CONSENT_STORAGE_KEY, measurementEvent, pageFamily, viewTracker,
  type SafeAnalyticsEvent,
} from "@/lib/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function GoogleAnalytics({ measurementId }: { measurementId?: string }) {
  const pathname = usePathname();
  const id = measurementId?.trim().toUpperCase();
  const validId = id && /^G-[A-Z0-9]+$/.test(id) ? id : null;
  const [loaded, setLoaded] = useState(false);
  const view = useRef(viewTracker());
  const configured = useRef(false);
  const granted = useRef(false);

  useEffect(() => {
    if (!validId) return;
    const update = (choice: unknown) => {
      const allowed = choice === "granted";
      granted.current = allowed;
      Reflect.set(window, "ga-disable-" + validId, !allowed);
      if (!allowed && configured.current) {
        window.gtag?.("consent", "update", { analytics_storage: "denied" });
      }
      setLoaded(allowed);
    };
    const read = () => {
      try { update(localStorage.getItem(CONSENT_STORAGE_KEY)); }
      catch { update(null); }
    };
    const changed = (e: Event) => update((e as CustomEvent).detail);
    const sync = (e: StorageEvent) => {
      if (e.key === CONSENT_STORAGE_KEY || e.key === null) read();
    };
    read();
    window.addEventListener("jc:consent", changed);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("jc:consent", changed);
      window.removeEventListener("storage", sync);
    };
  }, [validId]);

  const eligible = Boolean(pageFamily(pathname));
  useEffect(() => {
    if (!validId || !loaded || !granted.current) return;
    const family = view.current(pathname);
    if (!eligible) {
      Reflect.set(window, "ga-disable-" + validId, true);
      return;
    }
    Reflect.set(window, "ga-disable-" + validId, false);
    window.dataLayer ??= [];
    window.gtag ??= function () {
      // GA's command queue expects the arguments object rather than an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
    const gtag = window.gtag;
    if (!configured.current) {
      gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied" });
      gtag("js", new Date());
    }
    gtag("consent", "update", { analytics_storage: "granted" });
    const page = { page_path: pageFamily(pathname), page_location: location.origin + pageFamily(pathname),
      page_referrer: "", page_title: "Jayant Charter" };
    gtag("set", page);
    if (!configured.current) {
      gtag("config", validId, { send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false });
      configured.current = true;
    }
    if (family) gtag("event", "page_view", page);
    const track = (evt: Event) => {
      if (!granted.current) return;
      const event = measurementEvent((evt as CustomEvent<SafeAnalyticsEvent>).detail);
      if (event) gtag("event", event.name, { ...page, ...event.fields });
    };
    window.addEventListener("jc:analytics", track);
    return () => window.removeEventListener("jc:analytics", track);
  }, [validId, loaded, pathname, eligible]);

  if (!validId || !loaded || !eligible) return null;
  return <Script src={"https://www.googletagmanager.com/gtag/js?id=" + validId}
    referrerPolicy="no-referrer" strategy="afterInteractive" />;
}
