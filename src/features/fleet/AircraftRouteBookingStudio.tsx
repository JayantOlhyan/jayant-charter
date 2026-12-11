"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileDown,
  MapPin,
  Minus,
  Navigation,
  PlaneTakeoff,
  Plus,
  Users,
} from "lucide-react";
import type { CharterCatalog, FleetAircraftRecord } from "@/content/schemas";
import {
  CHARTER_AIRPORTS,
  evaluateAircraftRoute,
  formatAirportLabel,
} from "@/lib/route-calculator";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { buildInquireHref } from "@/lib/inquire-links";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface PlannedRouteState {
  origin: string;
  destination: string;
  tripType: "one-way" | "return" | "multi-stop";
  departureDate: string;
  returnDate: string;
  passengers: number;
  notes: string;
}

interface AircraftRouteBookingStudioProps {
  aircraft: FleetAircraftRecord;
  unitSystem: "metric" | "imperial";
  plannedRoute: PlannedRouteState;
  onChangeRoute: (next: PlannedRouteState) => void;
  pricingCard?: CharterCatalog["pricing"]["cards"][number];
  onOpenBookingPdf: () => void;
}

export function AircraftRouteBookingStudio({
  aircraft,
  unitSystem,
  plannedRoute,
  onChangeRoute,
  pricingCard,
  onOpenBookingPdf,
}: AircraftRouteBookingStudioProps) {
  const { openDrawer } = useCallbackDrawer();
  const baseId = useId();
  const originListId = `${baseId}-origins`;
  const destListId = `${baseId}-dests`;
  const [touched, setTouched] = useState<{
    origin: boolean;
    destination: boolean;
  }>({ origin: false, destination: false });

  const evaluation = useMemo(
    () =>
      evaluateAircraftRoute({
        originQuery: plannedRoute.origin,
        destinationQuery: plannedRoute.destination,
        aircraft,
      }),
    [plannedRoute.origin, plannedRoute.destination, aircraft]
  );

  const quickPresets = useMemo(() => {
    const primaryHub = aircraft.hubRoutes[0];
    if (!primaryHub) return [];
    return primaryHub.routes.slice(0, 4).map((r) => ({
      label: `${primaryHub.hubCity} -> ${r.destination}`,
      origin: `${primaryHub.hubCity} (${primaryHub.hubCode === "VIDP" ? "DEL" : primaryHub.hubCode === "VABB" ? "BOM" : primaryHub.hubCode === "VOBL" ? "BLR" : "HYD"})`,
      destination: `${r.destination} (${r.iata})`,
    }));
  }, [aircraft.hubRoutes]);

  const originMissing = touched.origin && plannedRoute.origin.trim().length < 2;
  const destMissing =
    touched.destination && plannedRoute.destination.trim().length < 2;

  const seatsExceeded = plannedRoute.passengers > aircraft.seating.maxSeatsNumeric;
  const maxRangeKm = aircraft.performance.maxRangeKm;
  const barPct =
    evaluation.distanceKm && maxRangeKm && maxRangeKm > 0
      ? Math.min(100, Math.round((evaluation.distanceKm / maxRangeKm) * 100))
      : 0;

  const routeSuffix =
    plannedRoute.origin.trim() && plannedRoute.destination.trim()
      ? ` (${plannedRoute.origin.trim()} to ${plannedRoute.destination.trim()})`
      : "";

  const inquiryPrefill = {
    service: aircraft.inquiryServiceKey,
    aircraftId: aircraft.id,
    topic: `${aircraft.displayTitle}${routeSuffix}`,
    from: plannedRoute.origin.trim() || undefined,
    to: plannedRoute.destination.trim() || undefined,
    passengers: plannedRoute.passengers,
  };

  const handleBookClick = () => {
    setTouched({ origin: true, destination: true });
    openDrawer(inquiryPrefill);
  };

  return (
    <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-[var(--jc-line-light)] pb-5 @[720px]:flex-row @[720px]:items-end @[720px]:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
            <PlaneTakeoff aria-hidden="true" className="size-4 shrink-0" />
            <span>Route planner &amp; direct charter booking</span>
          </div>
          <h3 className="jc-display-title mt-1.5 m-0 text-[var(--jc-ink)]">
            Plan your {aircraft.model} flight &amp; request booking
          </h3>
        </div>

        {pricingCard && (
          <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-4 py-2.5 text-left @[720px]:text-right">
            <p className="m-0 text-[12px] text-[var(--jc-muted)]">
              {pricingCard.title} indicative baseline
            </p>
            <p className="mt-0.5 m-0 font-serif text-[20px] text-[var(--jc-teal)] tabular-nums">
              {pricingCard.displayPrice}{" "}
              <span className="font-sans text-[12.5px] font-medium text-[var(--jc-muted)]">
                {pricingCard.unit} + 18% GST
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Quick Route Presets */}
      {quickPresets.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] font-semibold text-[var(--jc-muted)]">
            Popular sectors:
          </span>
          {quickPresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                onChangeRoute({
                  ...plannedRoute,
                  origin: preset.origin,
                  destination: preset.destination,
                })
              }
              className="min-h-11 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] px-3.5 text-[12.5px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] hover:bg-[var(--jc-ivory)] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-7 @[860px]:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        {/* Left: Interactive Route & Passenger Form */}
        <div className="min-w-0 space-y-5">
          {/* Trip Type Tabs */}
          <div
            role="group"
            aria-label="Trip type"
            className="inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] p-1"
          >
            {(
              [
                { id: "one-way", label: "One-way" },
                { id: "return", label: "Return" },
                { id: "multi-stop", label: "Multi-stop" },
              ] as const
            ).map((opt) => {
              const active = plannedRoute.tripType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onChangeRoute({ ...plannedRoute, tripType: opt.id })
                  }
                  className={cn(
                    "min-h-11 rounded-full px-4 text-[13px] font-semibold transition-colors cursor-pointer",
                    active
                      ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                      : "text-[var(--jc-ink)] hover:bg-[var(--jc-paper)]"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor={`${baseId}-origin`}
                className="text-[13px] font-semibold text-[var(--jc-ink)]"
              >
                Departure city or airport
              </Label>
              <div className="relative mt-1.5">
                <MapPin
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
                />
                <Input
                  id={`${baseId}-origin`}
                  list={originListId}
                  value={plannedRoute.origin}
                  aria-invalid={originMissing}
                  aria-describedby={
                    originMissing ? `${baseId}-origin-err` : undefined
                  }
                  onBlur={() => setTouched((t) => ({ ...t, origin: true }))}
                  onChange={(e) =>
                    onChangeRoute({ ...plannedRoute, origin: e.target.value })
                  }
                  placeholder="e.g. New Delhi (DEL)"
                  className="jc-field min-h-12 pl-9"
                />
                <datalist id={originListId}>
                  {CHARTER_AIRPORTS.map((ap) => (
                    <option key={`orig-${ap.iata}`} value={formatAirportLabel(ap)} />
                  ))}
                </datalist>
              </div>
              {originMissing && (
                <p
                  id={`${baseId}-origin-err`}
                  className="mt-1 m-0 text-[12.5px] font-medium text-[var(--jc-danger)]"
                >
                  Enter a departure city, airport code, or helipad.
                </p>
              )}
            </div>

            <div>
              <Label
                htmlFor={`${baseId}-dest`}
                className="text-[13px] font-semibold text-[var(--jc-ink)]"
              >
                Destination city or helipad
              </Label>
              <div className="relative mt-1.5">
                <Navigation
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
                />
                <Input
                  id={`${baseId}-dest`}
                  list={destListId}
                  value={plannedRoute.destination}
                  aria-invalid={destMissing}
                  aria-describedby={
                    destMissing ? `${baseId}-dest-err` : undefined
                  }
                  onBlur={() =>
                    setTouched((t) => ({ ...t, destination: true }))
                  }
                  onChange={(e) =>
                    onChangeRoute({
                      ...plannedRoute,
                      destination: e.target.value,
                    })
                  }
                  placeholder="e.g. Dubai Al Maktoum (DWC)"
                  className="jc-field min-h-12 pl-9"
                />
                <datalist id={destListId}>
                  {CHARTER_AIRPORTS.map((ap) => (
                    <option key={`dest-${ap.iata}`} value={formatAirportLabel(ap)} />
                  ))}
                </datalist>
              </div>
              {destMissing && (
                <p
                  id={`${baseId}-dest-err`}
                  className="mt-1 m-0 text-[12.5px] font-medium text-[var(--jc-danger)]"
                >
                  Enter a destination city, airport code, or helipad.
                </p>
              )}
            </div>
          </div>

          {/* Dates & Passenger Count */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label
                htmlFor={`${baseId}-dep-date`}
                className="text-[13px] font-semibold text-[var(--jc-ink)]"
              >
                Preferred departure date
              </Label>
              <div className="relative mt-1.5">
                <Calendar
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
                />
                <Input
                  id={`${baseId}-dep-date`}
                  type="date"
                  value={plannedRoute.departureDate}
                  onChange={(e) =>
                    onChangeRoute({
                      ...plannedRoute,
                      departureDate: e.target.value,
                    })
                  }
                  className="jc-field min-h-12 pl-9 tabular-nums"
                />
              </div>
            </div>

            {plannedRoute.tripType === "return" ? (
              <div>
                <Label
                  htmlFor={`${baseId}-ret-date`}
                  className="text-[13px] font-semibold text-[var(--jc-ink)]"
                >
                  Return date
                </Label>
                <div className="relative mt-1.5">
                  <Calendar
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
                  />
                  <Input
                    id={`${baseId}-ret-date`}
                    type="date"
                    value={plannedRoute.returnDate}
                    onChange={(e) =>
                      onChangeRoute({
                        ...plannedRoute,
                        returnDate: e.target.value,
                      })
                    }
                    className="jc-field min-h-12 pl-9 tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <div>
                <Label
                  htmlFor={`${baseId}-pax`}
                  className="text-[13px] font-semibold text-[var(--jc-ink)]"
                >
                  Passengers (max {aircraft.seating.maxSeatsNumeric})
                </Label>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease passengers"
                    onClick={() =>
                      onChangeRoute({
                        ...plannedRoute,
                        passengers: Math.max(1, plannedRoute.passengers - 1),
                      })
                    }
                    className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[3px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)] cursor-pointer"
                  >
                    <Minus aria-hidden="true" className="size-4" />
                  </button>
                  <div className="relative flex-1">
                    <Users
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
                    />
                    <Input
                      id={`${baseId}-pax`}
                      type="number"
                      min={1}
                      max={220}
                      value={plannedRoute.passengers}
                      onChange={(e) =>
                        onChangeRoute({
                          ...plannedRoute,
                          passengers: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="jc-field min-h-12 pl-9 text-center font-semibold tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Increase passengers"
                    onClick={() =>
                      onChangeRoute({
                        ...plannedRoute,
                        passengers: Math.min(220, plannedRoute.passengers + 1),
                      })
                    }
                    className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[3px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)] cursor-pointer"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {plannedRoute.tripType === "return" && (
            <div>
              <Label
                htmlFor={`${baseId}-pax-return`}
                className="text-[13px] font-semibold text-[var(--jc-ink)]"
              >
                Passengers (max {aircraft.seating.maxSeatsNumeric})
              </Label>
              <div className="mt-1.5 flex max-w-[260px] items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease passengers"
                  onClick={() =>
                    onChangeRoute({
                      ...plannedRoute,
                      passengers: Math.max(1, plannedRoute.passengers - 1),
                    })
                  }
                  className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[3px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)] cursor-pointer"
                >
                  <Minus aria-hidden="true" className="size-4" />
                </button>
                <Input
                  id={`${baseId}-pax-return`}
                  type="number"
                  min={1}
                  max={220}
                  value={plannedRoute.passengers}
                  onChange={(e) =>
                    onChangeRoute({
                      ...plannedRoute,
                      passengers: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="jc-field min-h-12 text-center font-semibold tabular-nums"
                />
                <button
                  type="button"
                  aria-label="Increase passengers"
                  onClick={() =>
                    onChangeRoute({
                      ...plannedRoute,
                      passengers: Math.min(220, plannedRoute.passengers + 1),
                    })
                  }
                  className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[3px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)] cursor-pointer"
                >
                  <Plus aria-hidden="true" className="size-4" />
                </button>
              </div>
            </div>
          )}

          {seatsExceeded && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-[4px] border border-[var(--jc-gold-muted)] bg-[var(--jc-stone)] p-3.5 text-[13.5px] text-[var(--jc-ink)]"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-[var(--jc-gold-muted)]"
              />
              <span>
                {plannedRoute.passengers} passengers exceeds the{" "}
                {aircraft.displayTitle}&apos;s listed{" "}
                {aircraft.seating.maxSeatsNumeric}-seat limit. You can still
                submit this route and Jayant will propose a larger aircraft class
                or multi-aircraft pairing.
              </span>
            </div>
          )}

          <div>
            <Label
              htmlFor={`${baseId}-notes`}
              className="text-[13px] font-semibold text-[var(--jc-ink)]"
            >
              Baggage, catering, or timing notes (optional)
            </Label>
            <Input
              id={`${baseId}-notes`}
              value={plannedRoute.notes}
              onChange={(e) =>
                onChangeRoute({ ...plannedRoute, notes: e.target.value })
              }
              placeholder="e.g. 8 suitcases, morning slot, airport ground transfer"
              className="jc-field mt-1.5 min-h-12"
            />
          </div>
        </div>

        {/* Right: Live Feasibility & Charter Brief */}
        <aside className="flex flex-col justify-between rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-5 sm:p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3.5">
              <span className="text-[13px] font-semibold text-[var(--jc-teal)]">
                Live route feasibility
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold",
                  evaluation.feasibility === "nonstop"
                    ? "border-[var(--jc-success-border)] bg-[var(--jc-success-bg)] text-[var(--jc-success)]"
                    : evaluation.feasibility === "fuel-stop"
                      ? "border-[var(--jc-danger-border)] bg-[var(--jc-danger-bg)] text-[var(--jc-danger)]"
                      : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)]"
                )}
              >
                {evaluation.feasibility === "nonstop" ? (
                  <CheckCircle2 aria-hidden="true" className="size-3.5" />
                ) : (
                  <AlertTriangle aria-hidden="true" className="size-3.5" />
                )}
                <span>{evaluation.headline}</span>
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-[13.5px] tabular-nums sm:grid-cols-3">
              <div>
                <dt className="text-[var(--jc-muted)]">Great-circle distance</dt>
                <dd className="mt-1 m-0 font-serif text-[22px] text-[var(--jc-ink)]">
                  {evaluation.distanceKm !== null
                    ? unitSystem === "metric"
                      ? `${evaluation.distanceKm.toLocaleString("en-US")} km`
                      : `${(evaluation.distanceNm ?? 0).toLocaleString("en-US")} nm`
                    : "Custom"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--jc-muted)]">Est. flight time</dt>
                <dd className="mt-1 m-0 font-serif text-[22px] text-[var(--jc-ink)]">
                  {evaluation.flightTimeLabel || "Verify track"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--jc-muted)]">Range used</dt>
                <dd className="mt-1 m-0 font-serif text-[22px] text-[var(--jc-teal)]">
                  {evaluation.rangeUtilizationPct !== null
                    ? `${evaluation.rangeUtilizationPct}%`
                    : "Per tail"}
                </dd>
              </div>
            </dl>

            {evaluation.distanceKm !== null && maxRangeKm && (
              <div>
                <div
                  aria-hidden="true"
                  className="h-2 w-full overflow-hidden rounded-full bg-[var(--jc-stone)]"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-300",
                      evaluation.feasibility === "fuel-stop"
                        ? "bg-[var(--jc-danger)]"
                        : "bg-[var(--jc-teal)]"
                    )}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <p className="mt-1.5 mb-0 text-[12px] text-[var(--jc-muted)] tabular-nums">
                  Published max range:{" "}
                  {unitSystem === "metric"
                    ? aircraft.performance.rangeLabelMetric
                    : aircraft.performance.rangeLabelImperial}
                </p>
              </div>
            )}

            <p className="m-0 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
              {evaluation.detail}
            </p>

            <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3.5 text-[13px] leading-relaxed text-[var(--jc-muted)]">
              <strong className="text-[var(--jc-ink)]">Runway &amp; billing:</strong>{" "}
              {aircraft.performance.fieldRequirementNote} Quotes itemize ferry
              positioning, airport handling, and 18% GST separately before any
              commitment.
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-[var(--jc-line-light)] pt-5">
            <button
              type="button"
              onClick={handleBookClick}
              className="jc-btn-gold w-full justify-center"
            >
              <span>Book / request quote on this route</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenBookingPdf}
                className="jc-btn-outline-dark min-h-11 flex-1 justify-center !px-3.5 !text-[13px]"
              >
                <FileDown aria-hidden="true" className="size-4" />
                <span>Route booking PDF</span>
              </button>
              <Link
                href={buildInquireHref(inquiryPrefill)}
                className="jc-btn-outline-dark min-h-11 flex-1 justify-center !px-3.5 !text-[13px]"
              >
                <span>Open full form</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
