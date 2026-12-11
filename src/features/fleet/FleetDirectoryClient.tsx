"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Scale, Search, X } from "lucide-react";
import type { FleetAircraftRecord } from "@/content/schemas";
import { MediaPicture } from "@/components/media/MediaPicture";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface FleetDirectoryClientProps {
  aircraftList: FleetAircraftRecord[];
}

const CATEGORY_TABS = [
  { id: "all", label: "All models" },
  { id: "light-midsize", label: "Light & Midsize jets" },
  { id: "business-jet", label: "Super-Midsize & Large jets" },
  { id: "ultra-long-range", label: "Ultra-Long-Range" },
  { id: "group-airliner", label: "Group jets & Airliners" },
  { id: "turboprop", label: "Turboprop" },
  { id: "single-engine-helicopter", label: "Single-engine heli" },
  { id: "twin-engine-helicopter", label: "Twin & Heavy heli" },
] as const;

type CategoryTabId = (typeof CATEGORY_TABS)[number]["id"];

export function FleetDirectoryClient({
  aircraftList,
}: FleetDirectoryClientProps) {
  const [activeTab, setActiveTab] = useState<CategoryTabId>("all");
  const [query, setQuery] = useState("");
  const [minSeats, setMinSeats] = useState<number>(0);
  const [standUpOnly, setStandUpOnly] = useState(false);
  const [lavatoryOnly, setLavatoryOnly] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filteredAircraft = useMemo(() => {
    const q = query.trim().toLowerCase();
    return aircraftList.filter((ac) => {
      if (activeTab === "light-midsize") {
        if (ac.category !== "light-jet" && ac.category !== "midsize-jet") {
          return false;
        }
      } else if (activeTab === "group-airliner") {
        if (
          ac.category !== "group-jet" &&
          ac.category !== "chartered-airliner"
        ) {
          return false;
        }
      } else if (activeTab === "twin-engine-helicopter") {
        if (
          ac.category !== "twin-engine-helicopter" &&
          ac.category !== "heavy-helicopter"
        ) {
          return false;
        }
      } else if (activeTab !== "all" && ac.category !== activeTab) {
        return false;
      }

      if (minSeats > 0 && ac.seating.maxSeatsNumeric < minSeats) {
        return false;
      }

      if (standUpOnly && (ac.cabin.heightM ?? 0) < 1.8) {
        return false;
      }

      if (lavatoryOnly) {
        const hasLav = ac.amenities.some(
          (a) => a.key === "lavatory" && a.status === "included"
        );
        if (!hasLav) return false;
      }

      if (q) {
        const hay = `${ac.displayTitle} ${ac.manufacturer} ${ac.classification} ${ac.summary} ${ac.performance.powerplant}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [aircraftList, activeTab, minSeats, standUpOnly, lavatoryOnly, query]);

  const comparedItems = useMemo(
    () =>
      compareSlugs
        .map((slug) => aircraftList.find((a) => a.slug === slug))
        .filter((a): a is FleetAircraftRecord => Boolean(a)),
    [aircraftList, compareSlugs]
  );

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  return (
    <div className="@container space-y-6">
      {/* Scrollable Category Tabs (single row, touch & keyboard friendly) */}
      <div
        role="tablist"
        aria-label="Filter aircraft catalogue by category"
        className="jc-tablist-scroll gap-2 pb-1"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                active
                  ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                  : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4 @[760px]:flex-row @[760px]:items-center @[760px]:justify-between">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by model, seats, engine, or helicopter type..."
            aria-label={`Search all ${aircraftList.length} aircraft profiles`}
            className="jc-field min-h-11 pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Minimum seats"
            value={String(minSeats)}
            onChange={(e) => setMinSeats(Number(e.target.value))}
            className="jc-field min-h-11 rounded-[3px] px-3 text-[13.5px]"
          >
            <option value="0">Any seats</option>
            <option value="6">6+ seats</option>
            <option value="9">9+ seats</option>
            <option value="12">12+ seats</option>
            <option value="25">25+ group seats</option>
          </select>

          <button
            type="button"
            aria-pressed={standUpOnly}
            onClick={() => setStandUpOnly((v) => !v)}
            className={cn(
              "min-h-11 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
              standUpOnly
                ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)]"
            )}
          >
            Stand-up cabin
          </button>

          <button
            type="button"
            aria-pressed={lavatoryOnly}
            onClick={() => setLavatoryOnly((v) => !v)}
            className={cn(
              "min-h-11 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
              lavatoryOnly
                ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)]"
            )}
          >
            Enclosed lavatory
          </button>
        </div>
      </div>

      <p className="m-0 text-[13.5px] text-[var(--jc-muted)] tabular-nums">
        Showing {filteredAircraft.length} of {aircraftList.length} aircraft reference pages. Select up to 3 models to compare side by side.
      </p>

      {/* Responsive Aircraft Cards Grid: 1 col cover/phone -> 2 cols foldable/tablet -> 3 cols desktop */}
      {filteredAircraft.length === 0 ? (
        <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-8 text-center">
          <p className="m-0 text-[16px] font-medium text-[var(--jc-ink)]">
            No aircraft matched your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab("all");
              setQuery("");
              setMinSeats(0);
              setStandUpOnly(false);
              setLavatoryOnly(false);
            }}
            className="jc-btn-outline-dark mt-4"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 @[540px]:grid-cols-2 @[980px]:grid-cols-3">
          {filteredAircraft.map((ac) => {
            const heroPhoto = ac.gallery[0];
            const isSelected = compareSlugs.includes(ac.slug);
            const isPending = ac.verificationStatus !== "dgca-permit-listed";

            return (
              <article
                key={ac.slug}
                className="jc-editorial-card flex flex-col overflow-hidden border border-[var(--jc-line-light)] bg-[var(--jc-paper)]"
              >
                <Link
                  href={`/fleet/${ac.slug}`}
                  className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)]"
                >
                  {heroPhoto && (
                    <MediaPicture
                      src={heroPhoto.url}
                      sizes="(max-width: 539px) 94vw, (max-width: 979px) 46vw, 420px"
                      alt={heroPhoto.alt}
                      width={heroPhoto.width ?? 1400}
                      height={heroPhoto.height ?? 900}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        variant="outline"
                        className="border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[12px] font-medium text-[var(--jc-ink)]"
                      >
                        {ac.classification}
                      </Badge>
                      {isPending && (
                        <span className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--jc-muted)]">
                          Pending confirmation
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 m-0 font-serif text-[23px] leading-snug text-[var(--jc-ink)]">
                      <Link
                        href={`/fleet/${ac.slug}`}
                        className="hover:text-[var(--jc-teal)] hover:underline underline-offset-4"
                      >
                        {ac.displayTitle}
                      </Link>
                    </h3>

                    <p className="mt-2 mb-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                      {ac.summary}
                    </p>

                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--jc-line-light)] pt-4 text-[13px] tabular-nums">
                      <div>
                        <dt className="text-[var(--jc-muted)]">Seats</dt>
                        <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
                          {ac.seating.sellablePassengerRange}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--jc-muted)]">Cabin height</dt>
                        <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
                          {ac.cabin.heightLabelMetric}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--jc-muted)]">Max range</dt>
                        <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
                          {ac.performance.rangeLabelMetric}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--jc-muted)]">MTOW</dt>
                        <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
                          {ac.weights.mtowLabelMetric}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--jc-line-light)] pt-4">
                    <Link
                      href={`/fleet/${ac.slug}`}
                      className="jc-btn-teal min-h-11 flex-1 !px-4 !text-[13.5px]"
                    >
                      <span>Open profile</span>
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>

                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleCompare(ac.slug)}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors cursor-pointer",
                        isSelected
                          ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                          : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                      )}
                    >
                      {isSelected ? (
                        <Check aria-hidden="true" className="size-3.5" />
                      ) : (
                        <Scale aria-hidden="true" className="size-3.5" />
                      )}
                      <span>{isSelected ? "Selected" : "Compare"}</span>
                    </button>

                    <InquiryTriggerButton
                      label="Quote"
                      variant="outline-dark"
                      className="!min-h-11 !px-3.5 !text-[13px]"
                      prefill={{
                        service: ac.inquiryServiceKey,
                        aircraftId: ac.id,
                        topic: ac.displayTitle,
                      }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sticky Safe-Area Comparison Dock */}
      {comparedItems.length > 0 && (
        <div className="jc-safe-bottom-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)]/95 py-3 text-[var(--jc-ivory)] backdrop-blur-md">
          <div className="jc-container flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold text-[var(--jc-gold)]">
                Comparing ({comparedItems.length}/3):
              </span>
              {comparedItems.map((item) => (
                <button
                  key={`chip-${item.slug}`}
                  type="button"
                  onClick={() => toggleCompare(item.slug)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] px-3 text-[12.5px] text-[var(--jc-ivory)] cursor-pointer"
                >
                  <span>{item.displayTitle}</span>
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="jc-btn-outline-light !min-h-11 !px-3.5 !text-[13px]"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={comparedItems.length < 2}
                onClick={() => setCompareOpen(true)}
                className="jc-btn-gold !min-h-10 !px-4 !text-[13px]"
              >
                {comparedItems.length < 2
                  ? "Pick 1 more to compare"
                  : `Compare ${comparedItems.length} aircraft`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Dialog */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="max-h-[88dvh] max-w-5xl overflow-y-auto border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 text-[var(--jc-ink)] sm:max-w-5xl sm:p-7">
          <DialogHeader>
            <DialogTitle className="font-serif text-[26px] text-[var(--jc-ink)]">
              Side-by-side aircraft comparison
            </DialogTitle>
            <DialogDescription className="text-[14px] text-[var(--jc-muted)]">
              Compare cabin headroom, passenger seats, baggage hold, range, speed, and onboard amenities.
            </DialogDescription>
          </DialogHeader>

          <div
            tabIndex={0}
            role="region"
            aria-label="Side-by-side aircraft comparison table"
            className="jc-responsive-table-wrap mt-4"
          >
            <table className="jc-responsive-table">
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  {comparedItems.map((item) => (
                    <th key={`th-${item.slug}`} scope="col">
                      <Link
                        href={`/fleet/${item.slug}`}
                        className="underline underline-offset-4 hover:text-[var(--jc-teal)]"
                      >
                        {item.displayTitle}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    label: "Classification",
                    get: (a: FleetAircraftRecord) => a.classification,
                  },
                  {
                    label: "Sellable seats (DGCA)",
                    get: (a: FleetAircraftRecord) =>
                      `${a.seating.sellablePassengerRange} (${a.seating.dgcaListedRange})`,
                  },
                  {
                    label: "Cabin height & fit",
                    get: (a: FleetAircraftRecord) =>
                      `${a.cabin.heightLabelMetric} (${a.cabin.heightLabelImperial})`,
                  },
                  {
                    label: "Cabin width x length",
                    get: (a: FleetAircraftRecord) =>
                      `${a.cabin.widthLabelMetric} x ${a.cabin.lengthLabelMetric}`,
                  },
                  {
                    label: "Baggage volume",
                    get: (a: FleetAircraftRecord) => a.baggage.volumeLabelMetric,
                  },
                  {
                    label: "Max range",
                    get: (a: FleetAircraftRecord) => a.performance.rangeLabelMetric,
                  },
                  {
                    label: "Cruise speed",
                    get: (a: FleetAircraftRecord) => a.performance.cruiseSpeedLabel,
                  },
                  {
                    label: "MTOW",
                    get: (a: FleetAircraftRecord) => a.weights.mtowLabelMetric,
                  },
                  {
                    label: "Powerplant",
                    get: (a: FleetAircraftRecord) => a.performance.powerplant,
                  },
                  {
                    label: "Lavatory",
                    get: (a: FleetAircraftRecord) =>
                      a.amenities.find((x) => x.key === "lavatory")?.detail ||
                      "Confirm per tail",
                  },
                ].map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {comparedItems.map((item) => (
                      <td key={`${row.label}-${item.slug}`} data-label={item.displayTitle}>
                        {row.get(item)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
