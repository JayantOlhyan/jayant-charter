"use client";

import { useEffect, useState } from "react";

const CONSENT_STORAGE_KEY = "jc_analytics_consent";

interface ConsentBannerProps {
  measurementId?: string;
}

export function ConsentBanner({ measurementId }: ConsentBannerProps) {
  const validId =
    measurementId && /^G-[A-Z0-9]+$/i.test(measurementId.trim())
      ? measurementId.trim()
      : null;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!validId) return;
    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved !== "granted" && saved !== "denied") {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }

    const onOpen = () => setOpen(true);
    window.addEventListener("jc:open-consent", onOpen);
    return () => window.removeEventListener("jc:open-consent", onOpen);
  }, [validId]);

  if (!validId || !open) return null;

  const choose = (choice: "granted" | "denied") => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // ignore storage errors
    }
    window.gtag?.("consent", "update", {
      analytics_storage: choice,
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    setOpen(false);
  };

  return (
    <aside
      aria-label="Analytics privacy preferences"
      data-surface="light"
      className="jc-no-print fixed bottom-4 left-4 right-4 z-[var(--z-sticky)] mx-auto max-w-[680px] rounded-[14px] border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] p-4 text-[var(--jc-ink)] sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
          Essential session state stays local. Optional analytics cookies remain disabled unless you accept below.
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="jc-btn-outline-dark !min-h-11 !px-4 !text-[13px]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="jc-btn-teal !min-h-11 !px-4 !text-[13px]"
          >
            Accept analytics
          </button>
        </div>
      </div>
    </aside>
  );
}

export function ConsentPreferencesButton({
  measurementId,
}: {
  measurementId?: string;
}) {
  const validId =
    measurementId && /^G-[A-Z0-9]+$/i.test(measurementId.trim())
      ? measurementId.trim()
      : null;
  if (!validId) return null;

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("jc:open-consent"))}
      className="min-h-11 underline underline-offset-4 transition-colors hover:text-[var(--jc-ivory)] cursor-pointer"
    >
      Privacy preferences
    </button>
  );
}
