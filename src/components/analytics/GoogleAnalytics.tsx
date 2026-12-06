"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import type { SafeAnalyticsEvent } from "@/lib/analytics";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface GoogleAnalyticsProps {
  measurementId?: string;
}

/**
 * Env-gated, strictly PII-free GA4 integration.
 * Renders nothing when NEXT_PUBLIC_GA_MEASUREMENT_ID is unset (preserving zero third-party calls in preview).
 * Maps jc:analytics CustomEvents into GA4 events (form_submit, generate_lead, etc.) without PII.
 */
export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  const pathname = usePathname();
  const initialTrackedRef = useRef(false);
  const validId =
    measurementId && /^G-[A-Z0-9]+$/i.test(measurementId.trim())
      ? measurementId.trim()
      : null;

  // Track initial + SPA route navigation page_view events cleanly without double-counting
  useEffect(() => {
    if (!validId || typeof window === "undefined") return;
    const sendView = () => {
      window.gtag?.("event", "page_view", {
        page_path: pathname,
        page_location: window.location.href,
      });
    };
    if (window.gtag) {
      sendView();
      return;
    }
    if (!initialTrackedRef.current) {
      initialTrackedRef.current = true;
      const timer = window.setTimeout(sendView, 400);
      return () => window.clearTimeout(timer);
    }
  }, [pathname, validId]);

  // Forward PII-free SafeAnalyticsEvent dispatches to GA4
  useEffect(() => {
    if (!validId || typeof window === "undefined") return;

    const onAnalytics = (evt: Event) => {
      const detail = (evt as CustomEvent<SafeAnalyticsEvent>).detail;
      if (!detail || !window.gtag) return;

      switch (detail.name) {
        case "inquiry_submitted":
          window.gtag("event", "form_submit", {
            service_type: detail.service,
            has_referral: detail.hasReferral,
          });
          window.gtag("event", "generate_lead", {
            service_type: detail.service,
            has_referral: detail.hasReferral,
          });
          break;
        case "inquiry_started":
          window.gtag("event", "inquiry_started", {
            entry_page: detail.entryPage,
            service_type: detail.service,
          });
          break;
        case "contact_channel_click":
          window.gtag("event", "contact_channel_click", {
            channel: detail.channel,
            location: detail.location,
          });
          break;
        default:
          window.gtag("event", detail.name, detail);
          break;
      }
    };

    window.addEventListener("jc:analytics", onAnalytics);
    return () => window.removeEventListener("jc:analytics", onAnalytics);
  }, [validId]);

  if (!validId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validId)}`}
        strategy="afterInteractive"
      />
      <Script id="jc-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('consent', 'default', {
            analytics_storage: 'denied',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            wait_for_update: 500
          });
          try {
            if (window.localStorage.getItem('jc_analytics_consent') === 'granted') {
              gtag('consent', 'update', { analytics_storage: 'granted' });
            }
          } catch {}
          gtag('js', new Date());
          gtag('config', '${validId}', { anonymize_ip: true, send_page_view: false });
        `}
      </Script>
    </>
  );
}
