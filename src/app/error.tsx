"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Route-level 500/runtime error boundary rendered inside RootLayout.
 * Exposes safe recovery actions and an optional digest reference without
 * revealing stack traces, internal diagnostics, or sensitive messages.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[route-error]", {
      name: error?.name || "Error",
      digest: error?.digest ?? null,
    });
  }, [error]);

  return (
    <section
      role="alert"
      data-nav-theme="light"
      data-surface="light"
      data-hide-floating-cta="true"
      className="jc-light-stone relative flex min-h-[84svh] items-center overflow-hidden py-14 text-[var(--jc-ink)] sm:py-20 lg:py-24"
    >
      {/* Stacked giant translucent 500 numerals behind the recovery panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center overflow-hidden select-none"
      >
        {[0, 1, 2].map((idx) => (
          <span
            key={idx}
            className="jc-wordmark block text-[clamp(6rem,20vw,16rem)] leading-[0.82] tracking-[-0.06em] text-[var(--jc-ink)] opacity-[0.06]"
          >
            500
          </span>
        ))}
      </div>

      <div className="jc-container relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div>
          <BrandLogo
            variant="monogram"
            tone="on-light"
            decorative
            className="mb-4 h-[30px] w-auto"
          />
          <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
            Flight status 500
          </p>
          <h1 className="jc-display-section mt-3 m-0 text-[var(--jc-ink)]">
            Temporary turbulence on this route.
          </h1>
          <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[var(--jc-muted)]">
            This page encountered an unexpected interruption while loading. Your
            entered inquiry details remain private and were not exposed. Retry
            below or continue to another desk route.
          </p>
          {error?.digest && (
            <p className="mt-4 inline-block rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-3 py-1.5 text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
              Reference: {error.digest}
            </p>
          )}
        </div>

        <div className="lg:text-right">
          <p className="m-0 text-[14px] font-medium text-[var(--jc-ink)]">
            Recovery options
          </p>
          <div className="mt-5 flex flex-wrap gap-3 lg:justify-end">
            <button
              type="button"
              onClick={() => reset()}
              className="jc-btn-teal"
            >
              Try again
            </button>
            <Link href="/" className="jc-btn-outline-dark">
              Return home
            </Link>
            <Link href="/inquire" className="jc-btn-outline-dark">
              Inquiry desk
            </Link>
            <Link href="/contact" className="jc-btn-outline-dark">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
