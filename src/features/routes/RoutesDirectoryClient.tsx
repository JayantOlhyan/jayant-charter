"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { GlobalRoute } from "@/content/schemas";
import { Input } from "@/components/ui/input";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { cn } from "@/lib/utils";

interface RoutesDirectoryClientProps {
  routes: GlobalRoute[];
}

const REGION_BANDS = [
  "All corridors",
  "Transatlantic",
  "Europe",
  "Middle East & Europe",
  "Middle East & Asia",
  "North America",
  "South Asia",
  "Asia-Pacific",
] as const;

export function RoutesDirectoryClient({ routes }: RoutesDirectoryClientProps) {
  const { openDrawer } = useCallbackDrawer();
  const [activeBand, setActiveBand] = useState<string>("All corridors");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return routes.filter((rt) => {
      if (activeBand !== "All corridors" && rt.regionBand !== activeBand) {
        return false;
      }
      if (!q) return true;
      return (
        rt.originCity.toLowerCase().includes(q) ||
        rt.destinationCity.toLowerCase().includes(q) ||
        rt.originCode.toLowerCase().includes(q) ||
        rt.destinationCode.toLowerCase().includes(q) ||
        rt.regionBand.toLowerCase().includes(q)
      );
    });
  }, [activeBand, query, routes]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-[var(--jc-line-light)] pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter charter corridors by region"
          className="flex flex-wrap gap-2"
        >
          {REGION_BANDS.map((band) => {
            const active = activeBand === band;
            return (
              <button
                key={band}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveBand(band)}
                className={cn(
                  "min-h-11 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                )}
              >
                {band}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-[340px]">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search routes by city or ICAO code"
            placeholder="Search city or ICAO (London, Dubai...)"
            className="jc-field pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[17px] text-[var(--jc-ink)]">
            No listed route matched &ldquo;{query}&rdquo;. Custom city pairs are scoped on demand anywhere worldwide.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveBand("All corridors");
              }}
              className="jc-btn-outline-dark"
            >
              Show all corridors
            </button>
            <button
              type="button"
              onClick={() =>
                openDrawer({
                  service: "decide",
                  from: query || undefined,
                  topic: query ? `Custom route: ${query.slice(0, 50)}` : "Custom Route Inquiry",
                })
              }
              className="jc-btn-teal"
            >
              Request this route
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
          {filtered.map((rt) => (
            <article
              key={rt.id}
              className="jc-editorial-card flex flex-col justify-between border border-[var(--jc-line-light)] p-7"
            >
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3 text-[13px] text-[var(--jc-muted)]">
                  <span>{rt.regionBand}</span>
                  <span className="tabular-nums">
                    {rt.indicativeDistanceNm} / {rt.indicativeFlightTime}
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-[26px] leading-snug text-[var(--jc-ink)]">
                  <Link
                    href={`/routes/${rt.slug}`}
                    className="transition-colors hover:text-[var(--jc-muted)]"
                  >
                    {rt.originCity} ({rt.originCode}) to {rt.destinationCity} ({rt.destinationCode})
                  </Link>
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {rt.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-light)] pt-4">
                <Link
                  href={`/routes/${rt.slug}`}
                  className="text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
                >
                  Open corridor guide
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openDrawer({
                      service: rt.inquiryServiceKey,
                      from: `${rt.originCity} (${rt.originCode})`,
                      to: `${rt.destinationCity} (${rt.destinationCode})`,
                      topic: rt.inquiryTopic,
                    })
                  }
                  className="min-h-10 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-4 text-[13px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)] cursor-pointer"
                >
                  Inquire on route
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
