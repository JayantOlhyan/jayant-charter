"use client";

import { useState } from "react";
import { ArrowRight, MapPin, Navigation } from "lucide-react";
import type { FleetAircraftRecord } from "@/content/schemas";
import { reconcileHubRouteMetrics } from "@/lib/route-calculator";
import { cn } from "@/lib/utils";

interface RangeRouteVisualizerProps {
  aircraft: FleetAircraftRecord;
  unitSystem: "metric" | "imperial";
  onSelectRoute?: (route: { from: string; to: string }) => void;
}

const HUB_IATA_BY_ICAO: Record<string, string> = {
  VIDP: "DEL",
  VABB: "BOM",
  VOBL: "BLR",
  VOHS: "HYD",
};

export function RangeRouteVisualizer({
  aircraft,
  unitSystem,
  onSelectRoute,
}: RangeRouteVisualizerProps) {
  const hubs = aircraft.hubRoutes;
  const [selectedHubCode, setSelectedHubCode] = useState<string>(
    hubs[0]?.hubCode ?? "VIDP"
  );
  const activeHub =
    hubs.find((h) => h.hubCode === selectedHubCode) ?? hubs[0];

  const maxRangeVal =
    unitSystem === "metric"
      ? aircraft.performance.maxRangeKm
      : aircraft.performance.maxRangeNm;
  const unitSuffix = unitSystem === "metric" ? "km" : "nm";

  return (
    <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
      <div className="flex flex-col gap-4 border-b border-[var(--jc-line-light)] pb-5 @[680px]:flex-row @[680px]:items-end @[680px]:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
            <Navigation aria-hidden="true" className="size-4 shrink-0" />
            <span>Range reach &amp; sector planner</span>
          </div>
          <h3 className="jc-display-title mt-1.5 m-0 text-[var(--jc-ink)]">
            Indicative sectors from Indian hubs
          </h3>
        </div>

        {/* Modern Web Guidance single-row scrollable accessible tablist */}
        <div
          role="tablist"
          aria-label="Select departure hub"
          className="jc-tablist-scroll gap-1.5 rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-1"
        >
          {hubs.map((hub) => {
            const active = activeHub?.hubCode === hub.hubCode;
            return (
              <button
                key={hub.hubCode}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedHubCode(hub.hubCode)}
                className={cn(
                  "min-h-11 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ink)] hover:bg-[var(--jc-paper)]"
                )}
              >
                {hub.hubCity}
              </button>
            );
          })}
        </div>
      </div>

      {/* Published vs Operational Range Summary Bar */}
      <div className="mt-5 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[13.5px] font-semibold text-[var(--jc-ink)]">
            Maximum published / ferry range
          </span>
          <span className="font-serif text-[22px] text-[var(--jc-teal)] tabular-nums">
            {unitSystem === "metric"
              ? aircraft.performance.rangeLabelMetric
              : aircraft.performance.rangeLabelImperial}
          </span>
        </div>
        <p className="mt-2 mb-0 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
          {aircraft.performance.operationalRangeNote}
        </p>
      </div>

      {/* Route Cards Grid adapting from 1 col (cover) -> 2 cols (foldable/tablet) -> 3 cols (desktop) */}
      {activeHub && (
        <div
          role="tabpanel"
          aria-label={`Indicative charter sectors from ${activeHub.hubCity}`}
          className="mt-6 grid grid-cols-1 gap-3.5 @[480px]:grid-cols-2 @[820px]:grid-cols-3"
        >
          {activeHub.routes.map((route) => {
            const metrics = reconcileHubRouteMetrics(
              activeHub.hubCode,
              route,
              aircraft
            );
            const dist =
              unitSystem === "metric" ? metrics.distanceKm : metrics.distanceNm;
            const pct =
              maxRangeVal && maxRangeVal > 0
                ? Math.min(100, Math.round((dist / maxRangeVal) * 100))
                : 65;

            return (
              <article
                key={`${activeHub.hubCode}-${route.iata}`}
                className="flex flex-col justify-between rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="m-0 flex items-center gap-1.5 text-[12px] font-medium text-[var(--jc-muted)]">
                        <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                        <span>
                          {activeHub.hubCity}
                        </span>
                        <ArrowRight aria-hidden="true" className="size-3 shrink-0" />
                        <span className="tabular-nums">{route.iata}</span>
                      </p>
                      <h4 className="mt-1 m-0 font-serif text-[20px] leading-snug text-[var(--jc-ink)]">
                        {route.destination}
                      </h4>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold",
                        metrics.feasibility === "nonstop"
                          ? "border-[var(--jc-success-border)] bg-[var(--jc-success-bg)] text-[var(--jc-success)]"
                          : metrics.feasibility === "fuel-stop"
                            ? "border-[var(--jc-danger-border)] bg-[var(--jc-danger-bg)] text-[var(--jc-danger)]"
                            : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)]"
                      )}
                    >
                      {metrics.feasibility === "nonstop"
                        ? "Indicative non-stop"
                        : metrics.feasibility === "fuel-stop"
                          ? `Exceeds range (est. ${metrics.suggestedStops} stop)`
                          : "Verify payload"}
                    </span>
                  </div>

                  {/* Proportional range bar */}
                  <div
                    aria-hidden="true"
                    className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--jc-stone)]"
                  >
                    <div
                      className="h-full rounded-full bg-[var(--jc-teal)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <dl className="mt-3.5 flex items-baseline justify-between gap-2 border-t border-[var(--jc-line-light)] pt-3 text-[13px] tabular-nums">
                  <div>
                    <dt className="sr-only">Great-circle distance</dt>
                    <dd className="m-0 font-semibold text-[var(--jc-ink)]">
                      {dist.toLocaleString("en-US")} {unitSuffix}
                    </dd>
                  </div>
                  <div>
                    <dt className="sr-only">Estimated flight time</dt>
                    <dd className="m-0 font-medium text-[var(--jc-muted)]">
                      {metrics.flightTimeLabel}
                    </dd>
                  </div>
                </dl>

                {onSelectRoute && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectRoute({
                        from: `${activeHub.hubCity} (${HUB_IATA_BY_ICAO[activeHub.hubCode] ?? activeHub.hubCode})`,
                        to: `${route.destination} (${route.iata})`,
                      })
                    }
                    className="jc-no-print mt-3 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[3px] border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3 text-[12.5px] font-semibold text-[var(--jc-teal)] transition-colors hover:border-[var(--jc-teal)] hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)] cursor-pointer"
                  >
                    <span>Plan &amp; book this route</span>
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-4 mb-0 text-[12.5px] leading-relaxed text-[var(--jc-muted)]">
        Sector times use great-circle distance and ~88% of published cruise as an indicative block speed plus climb/approach allowance (max or indicated cruise is not average groundspeed). Actual duration, payload, stops, and airport/helipad clearance are confirmed by the licensed operator.
      </p>
    </div>
  );
}
