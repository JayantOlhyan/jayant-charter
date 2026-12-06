"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ServiceRecord } from "@/content/schemas";
import { DirectoryFilterBar } from "@/components/blocks/DirectoryFilterBar";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";

interface ServicesDirectoryClientProps {
  services: ServiceRecord[];
}

const CATEGORIES = [
  { id: "all", label: "All 18 services" },
  { id: "passenger", label: "Passenger & Executive" },
  { id: "mission-critical", label: "Urgent & Specialist" },
  { id: "events-lifestyle", label: "Events, Lifestyle & Custom" },
] as const;

export function ServicesDirectoryClient({
  services,
}: ServicesDirectoryClientProps) {
  const { openDrawer } = useCallbackDrawer();
  const [activeCategory, setActiveCategory] = useState<
    "all" | "passenger" | "mission-critical" | "events-lifestyle"
  >("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((svc) => {
      if (activeCategory !== "all" && svc.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        svc.title.toLowerCase().includes(q) ||
        svc.shortSummary.toLowerCase().includes(q) ||
        svc.headline.toLowerCase().includes(q) ||
        svc.categoryLabel.toLowerCase().includes(q) ||
        svc.inquiryTopic.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query, services]);

  return (
    <div>
      {/* Filter Controls */}
      <DirectoryFilterBar
        options={CATEGORIES}
        activeId={activeCategory}
        onSelect={setActiveCategory}
        groupLabel="Filter charter services by category"
        query={query}
        onQueryChange={setQuery}
        searchLabel="Search charter services"
        searchPlaceholder="Filter by mission (cargo, medevac, pet...)"
      />

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[17px] text-[var(--jc-ink)]">
            No preset service matched &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-2 text-[15px] text-[var(--jc-muted)]">
            Every custom aviation request is welcomed directly through our Inquiry Center.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
              }}
              className="jc-btn-outline-dark"
            >
              Show all services
            </button>
            <button
              type="button"
              onClick={() =>
                openDrawer({
                  service: "decide",
                  topic: query ? `Custom request: ${query.slice(0, 60)}` : "Custom Mission",
                })
              }
              className="jc-btn-teal"
            >
              Ask Jayant directly
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc, idx) => (
            <article
              key={svc.id}
              className="jc-editorial-card flex flex-col justify-between border border-[var(--jc-line-light)] p-7"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3 border-b border-[var(--jc-line-light)] pb-3.5 text-[13px] text-[var(--jc-muted)]">
                  <span>{svc.categoryLabel}</span>
                  <span className="tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-[25px] leading-snug text-[var(--jc-ink)]">
                  <Link
                    href={`/services/${svc.slug}`}
                    className="transition-colors hover:text-[var(--jc-muted)]"
                  >
                    {svc.title}
                  </Link>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {svc.shortSummary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-light)] pt-4">
                <Link
                  href={`/services/${svc.slug}`}
                  className="text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
                >
                  Open service guide
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openDrawer({
                      service: svc.inquiryServiceKey,
                      topic: svc.inquiryTopic,
                    })
                  }
                  className="min-h-10 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-4 text-[13px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)] cursor-pointer"
                >
                  Request callback
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
