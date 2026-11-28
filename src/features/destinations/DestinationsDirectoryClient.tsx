"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { GlobalDestination } from "@/content/schemas";
import { Input } from "@/components/ui/input";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { cn } from "@/lib/utils";

interface DestinationsDirectoryClientProps {
  destinations: GlobalDestination[];
}

const REGIONS = [
  "All regions",
  "Europe",
  "Middle East",
  "North America",
  "South Asia",
  "Asia-Pacific",
  "Oceania",
] as const;

export function DestinationsDirectoryClient({
  destinations,
}: DestinationsDirectoryClientProps) {
  const { openDrawer } = useCallbackDrawer();
  const [activeRegion, setActiveRegion] = useState<string>("All regions");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((dest) => {
      if (activeRegion !== "All regions" && dest.region !== activeRegion) {
        return false;
      }
      if (!q) return true;
      return (
        dest.city.toLowerCase().includes(q) ||
        dest.country.toLowerCase().includes(q) ||
        dest.region.toLowerCase().includes(q) ||
        dest.airports.some(
          (ap) =>
            ap.name.toLowerCase().includes(q) ||
            ap.icao.toLowerCase().includes(q) ||
            ap.iata.toLowerCase().includes(q)
        )
      );
    });
  }, [activeRegion, destinations, query]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-[var(--jc-line-light)] pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter global hubs by region"
          className="flex flex-wrap gap-2"
        >
          {REGIONS.map((region) => {
            const active = activeRegion === region;
            return (
              <button
                key={region}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveRegion(region)}
                className={cn(
                  "min-h-11 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                )}
              >
                {region}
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
            aria-label="Search city, country, or ICAO code"
            placeholder="Search city or ICAO (e.g. KTEB, EGLF, OMDW)"
            className="jc-field pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[17px] text-[var(--jc-ink)]">
            No hub guide matched &ldquo;{query}&rdquo;, but we arrange flights to any public airport worldwide.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveRegion("All regions");
              }}
              className="jc-btn-outline-dark"
            >
              Show all hubs
            </button>
            <button
              type="button"
              onClick={() =>
                openDrawer({
                  service: "decide",
                  from: query || undefined,
                  topic: query ? `Airport request: ${query.slice(0, 50)}` : "Worldwide Airport Charter",
                })
              }
              className="jc-btn-teal"
            >
              Request this airport
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <article
              key={dest.id}
              className="jc-editorial-card flex flex-col justify-between border border-[var(--jc-line-light)] p-7"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3 border-b border-[var(--jc-line-light)] pb-3 text-[13px] text-[var(--jc-muted)]">
                  <span>{dest.region}</span>
                  <span>{dest.country}</span>
                </div>
                <h2 className="mt-4 font-serif text-[28px] leading-tight text-[var(--jc-ink)]">
                  <Link
                    href={`/destinations/${dest.slug}`}
                    className="transition-colors hover:text-[var(--jc-muted)]"
                  >
                    {dest.city}
                  </Link>
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                  {dest.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[var(--jc-line-light)] pt-4 text-[13px] text-[var(--jc-ink)]">
                  {dest.airports.slice(0, 3).map((ap) => (
                    <li key={ap.icao} className="flex items-baseline justify-between gap-2">
                      <span className="truncate">{ap.name}</span>
                      <span className="shrink-0 font-semibold text-[var(--jc-teal)] tabular-nums">
                        {ap.icao}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-light)] pt-4">
                <Link
                  href={`/destinations/${dest.slug}`}
                  className="text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
                >
                  Airport &amp; FBO guide
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openDrawer({
                      service: "private-jet",
                      from: dest.city,
                      topic: `${dest.city} Charter Inquiry`,
                    })
                  }
                  className="min-h-10 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-4 text-[13px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)] cursor-pointer"
                >
                  Fly from {dest.city}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
