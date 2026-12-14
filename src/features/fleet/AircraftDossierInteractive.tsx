"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Luggage,
  MinusCircle,
  Plane,
  Printer,
  ShieldAlert,
} from "lucide-react";
import type { CharterCatalog, FleetAircraftRecord } from "@/content/schemas";
import { AircraftSectionNav } from "./AircraftSectionNav";
import {
  AircraftRouteBookingStudio,
  type PlannedRouteState,
} from "./AircraftRouteBookingStudio";
import {
  AircraftPrintBookingBrief,
  BookingPdfDossierCard,
} from "./BookingPdfDossierCard";
import { CabinFitVisualizer } from "./CabinFitVisualizer";
import { CabinFloorplanDiagram } from "./CabinFloorplanDiagram";
import { RangeRouteVisualizer } from "./RangeRouteVisualizer";
import { WeightEnvelopeCard } from "./WeightEnvelopeCard";
import { cn } from "@/lib/utils";

interface AircraftDossierInteractiveProps {
  aircraft: FleetAircraftRecord;
  pricingCard?: CharterCatalog["pricing"]["cards"][number];
  cancellationTiers: CharterCatalog["cancellationPolicy"]["charterTiers"];
}

export function AircraftShareAndPrintButtons({
  displayTitle,
}: {
  displayTitle: string;
}) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2200);
    } catch {
      // Fallback if clipboard blocked
    }
  };

  return (
    <div className="jc-no-print flex flex-wrap gap-2.5">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy shareable link for ${displayTitle}`}
        className="jc-btn-outline-light !min-h-11 !px-4 !text-[13.5px]"
      >
        {copied ? (
          <>
            <Check aria-hidden="true" className="size-4 text-[var(--jc-gold)]" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Copy aria-hidden="true" className="size-4" />
            <span>Share link</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        aria-label={`Print or save PDF dossier for ${displayTitle}`}
        className="jc-btn-outline-light !min-h-11 !px-4 !text-[13.5px]"
      >
        <Printer aria-hidden="true" className="size-4" />
        <span>Print / PDF</span>
      </button>
    </div>
  );
}

export function AircraftDossierInteractive({
  aircraft,
  pricingCard,
  cancellationTiers,
}: AircraftDossierInteractiveProps) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");

  const defaultRoute = (() => {
    const hub = aircraft.hubRoutes[0];
    const firstDest = hub?.routes[0];
    const hubIata =
      hub?.hubCode === "VIDP"
        ? "DEL"
        : hub?.hubCode === "VABB"
          ? "BOM"
          : hub?.hubCode === "VOBL"
            ? "BLR"
            : "HYD";
    return {
      origin: hub ? `${hub.hubCity} (${hubIata})` : "New Delhi (DEL)",
      destination: firstDest
        ? `${firstDest.destination} (${firstDest.iata})`
        : "Mumbai (BOM)",
    };
  })();

  const [plannedRoute, setPlannedRoute] = useState<PlannedRouteState>({
    origin: defaultRoute.origin,
    destination: defaultRoute.destination,
    tripType: "one-way",
    departureDate: "",
    returnDate: "",
    passengers: Math.min(4, aircraft.seating.maxSeatsNumeric),
    notes: "",
  });

  const handleSelectHubRoute = (route: { from: string; to: string }) => {
    setPlannedRoute((prev) => ({
      ...prev,
      origin: route.from,
      destination: route.to,
    }));
    const target = document.getElementById("book-route");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <AircraftSectionNav />
      <div className="jc-container pt-4">
        <AircraftPrintBookingBrief
          aircraft={aircraft}
          plannedRoute={plannedRoute}
        />
      </div>

      {/* Section 2: Cabin Height Fit Studio & Architectural Floorplan */}
      <section
        id="cabin-fit"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container space-y-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[62ch] min-w-0">
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Cabin dimensions &amp; passenger comfort
              </p>
              <h2 className="jc-display-section mt-1.5 m-0 text-[var(--jc-ink)]">
                Cabin height, seats &amp; layout
              </h2>
              <p className="mt-3 mb-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
                {aircraft.cabin.dimensionNote}
              </p>
            </div>

            {/* Metric <-> Imperial Unit Switcher */}
            <div
              role="group"
              aria-label="Measurement units"
              className="jc-no-print inline-flex w-fit shrink-0 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] p-1"
            >
              <button
                type="button"
                aria-pressed={unitSystem === "metric"}
                onClick={() => setUnitSystem("metric")}
                className={cn(
                  "min-h-11 rounded-full px-4 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer",
                  unitSystem === "metric"
                    ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ink)] hover:bg-[var(--jc-paper)]"
                )}
              >
                Metric (m, kg, km)
              </button>
              <button
                type="button"
                aria-pressed={unitSystem === "imperial"}
                onClick={() => setUnitSystem("imperial")}
                className={cn(
                  "min-h-11 rounded-full px-4 text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer",
                  unitSystem === "imperial"
                    ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ink)] hover:bg-[var(--jc-paper)]"
                )}
              >
                Imperial (ft, lbs, nm)
              </button>
            </div>
          </div>

          <CabinFitVisualizer aircraft={aircraft} unitSystem={unitSystem} />
          <CabinFloorplanDiagram aircraft={aircraft} unitSystem={unitSystem} />
        </div>
      </section>

      {/* Section 3: Amenities, Baggage & Ideal Missions */}
      <section
        id="amenities-baggage"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container space-y-10">
          <div className="max-w-[64ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Onboard equipment &amp; luggage allowance
            </p>
            <h2 className="jc-display-section mt-1.5 m-0 text-[var(--jc-ink)]">
              Amenities, baggage &amp; mission fit
            </h2>
          </div>

          <div className="@container grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
            {/* Amenities Checklist Grid */}
            <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
              <div className="flex items-center gap-2 border-b border-[var(--jc-line-light)] pb-4 text-[13px] font-semibold text-[var(--jc-teal)]">
                <Plane aria-hidden="true" className="size-4 shrink-0" />
                <span>Cabin amenities &amp; systems</span>
              </div>

              <ul className="mt-5 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
                {aircraft.amenities.map((amenity) => (
                  <li
                    key={amenity.key}
                    className="flex flex-col justify-between rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[14.5px] font-semibold text-[var(--jc-ink)]">
                        {amenity.label}
                      </span>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold",
                          amenity.status === "included"
                            ? "border-[var(--jc-success-border)] bg-[var(--jc-success-bg)] text-[var(--jc-success)]"
                            : amenity.status === "optional"
                              ? "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)]"
                              : "border-[var(--jc-line-light)] bg-[var(--jc-paper)] text-[var(--jc-muted)]"
                        )}
                      >
                        {amenity.status === "included" ? (
                          <CheckCircle2 aria-hidden="true" className="size-3" />
                        ) : amenity.status === "optional" ? (
                          <ShieldAlert aria-hidden="true" className="size-3" />
                        ) : (
                          <MinusCircle aria-hidden="true" className="size-3" />
                        )}
                        <span>
                          {amenity.status === "included"
                            ? "Equipped"
                            : amenity.status === "optional"
                              ? "Verify tail"
                              : "Not fitted"}
                        </span>
                      </span>
                    </div>
                    <p className="mt-2 mb-0 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
                      {amenity.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Baggage Reality Card */}
            <aside className="flex flex-col justify-between rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
              <div>
                <div className="flex items-center gap-2 border-b border-[var(--jc-line-light)] pb-4 text-[13px] font-semibold text-[var(--jc-teal)]">
                  <Luggage aria-hidden="true" className="size-4 shrink-0" />
                  <span>Baggage &amp; cargo capacity</span>
                </div>

                <dl className="mt-5 space-y-4 text-[14px]">
                  <div className="flex items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                    <dt className="text-[var(--jc-muted)]">Hold volume</dt>
                    <dd className="m-0 font-serif text-[22px] text-[var(--jc-teal)] tabular-nums">
                      {unitSystem === "metric"
                        ? aircraft.baggage.volumeLabelMetric
                        : aircraft.baggage.volumeLabelImperial}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                    <dt className="text-[var(--jc-muted)]">Structural weight limit</dt>
                    <dd className="m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                      {aircraft.baggage.weightLimitLabel}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                    <dt className="text-[var(--jc-muted)]">In-flight access</dt>
                    <dd className="m-0 font-semibold text-[var(--jc-ink)]">
                      {aircraft.baggage.inFlightAccessible
                        ? "Accessible during flight"
                        : "External hold (loaded on ground)"}
                    </dd>
                  </div>
                  {aircraft.baggage.doorDimensions && (
                    <div className="flex items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                      <dt className="text-[var(--jc-muted)]">Cargo / entry door</dt>
                      <dd className="m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                        {aircraft.baggage.doorDimensions}
                      </dd>
                    </div>
                  )}
                </dl>

                <p className="mt-4 mb-0 text-[14px] leading-relaxed text-[var(--jc-ink)]">
                  {aircraft.baggage.practicalGuide}
                </p>
              </div>
            </aside>
          </div>

          {/* Ideal Missions Strip */}
          <div>
            <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
              Typical charter missions for this airframe
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {aircraft.idealMissions.map((mission) => (
                <article
                  key={mission.title}
                  className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5"
                >
                  <h4 className="m-0 font-serif text-[19px] text-[var(--jc-ink)]">
                    {mission.title}
                  </h4>
                  <p className="mt-2 mb-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                    {mission.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Route Planner & Direct Charter Booking Studio */}
      <section
        id="book-route"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container space-y-8">
          <AircraftRouteBookingStudio
            aircraft={aircraft}
            unitSystem={unitSystem}
            plannedRoute={plannedRoute}
            onChangeRoute={setPlannedRoute}
            pricingCard={pricingCard}
            onOpenBookingPdf={() => {
              const el = document.getElementById("booking-pdf");
              el?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </div>
      </section>

      {/* Section 5: Range, Speed, Runway/Helipad Requirements & Real Hub Routes */}
      <section
        id="range-routes"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container space-y-8">
          <div className="max-w-[64ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Maximum route reach &amp; field performance
            </p>
            <h2 className="jc-display-section mt-1.5 m-0 text-[var(--jc-ink)]">
              Range, speed &amp; airfield capabilities
            </h2>
          </div>

          <RangeRouteVisualizer
            aircraft={aircraft}
            unitSystem={unitSystem}
            onSelectRoute={handleSelectHubRoute}
          />

          {/* Performance & Field Requirements Card */}
          <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
            <div className="flex items-center gap-2 border-b border-[var(--jc-line-light)] pb-4 text-[13px] font-semibold text-[var(--jc-teal)]">
              <Plane aria-hidden="true" className="size-4 shrink-0" />
              <span>Flight performance &amp; runway / helipad margins</span>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 text-[14px] @[460px]:grid-cols-2 @[820px]:grid-cols-4">
              <div>
                <dt className="text-[var(--jc-muted)]">Cruise speed</dt>
                <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                  {aircraft.performance.cruiseSpeedLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--jc-muted)]">Certified ceiling</dt>
                <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                  {aircraft.performance.ceilingLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--jc-muted)]">Powerplant</dt>
                <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)]">
                  {aircraft.performance.powerplant}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--jc-muted)]">
                  {aircraft.inquiryServiceKey === "helicopter"
                    ? "Rotor / length envelope"
                    : "Takeoff field length"}
                </dt>
                <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                  {aircraft.inquiryServiceKey === "helicopter"
                    ? aircraft.performance.rotorDiameterM
                      ? `${aircraft.performance.rotorDiameterM} m rotor${aircraft.performance.overallLengthM ? `, ${aircraft.performance.overallLengthM} m overall` : ""}`
                      : "Confirmed per helipad"
                    : aircraft.performance.takeoffLabel || "Confirmed per runway"}
                </dd>
              </div>
            </dl>

            <p className="mt-4 mb-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
              {aircraft.performance.fieldRequirementNote}
            </p>
          </div>
        </div>
      </section>

      {/* Section 6: Weight Envelope & Complete Verified Specification Table */}
      <section
        id="specifications"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container space-y-8">
          <div className="max-w-[66ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Technical reference sheet
            </p>
            <h2 className="jc-display-section mt-1.5 m-0 text-[var(--jc-ink)]">
              Weights, limits &amp; verified specifications
            </h2>
            <p className="mt-3 mb-0 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              Manufacturer and operator reference values for charter planning. Final weight-and-balance, runway performance, and payload margins are confirmed per assigned tail before dispatch.
            </p>
          </div>

          <WeightEnvelopeCard aircraft={aircraft} unitSystem={unitSystem} />

          {aircraft.researchNote && (
            <div
              data-testid="aircraft-research-note"
              className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                <h3 className="m-0 font-serif text-[20px] text-[var(--jc-ink)]">
                  Verified technical reference, mission fit &amp; variant caveats
                </h3>
                <a
                  href={aircraft.researchNote.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[13px] font-medium text-[var(--jc-teal)] underline underline-offset-4 hover:opacity-80"
                >
                  Source: {aircraft.researchNote.sourceLabel}
                </a>
              </div>
              <dl className="mt-4 grid grid-cols-1 gap-4 text-[13.5px] leading-relaxed md:grid-cols-3">
                <div>
                  <dt className="font-semibold text-[var(--jc-ink)]">Reference figures</dt>
                  <dd className="mt-1 m-0 text-[var(--jc-muted)]">
                    {aircraft.researchNote.referenceFacts}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--jc-ink)]">Charter mission fit</dt>
                  <dd className="mt-1 m-0 text-[var(--jc-muted)]">
                    {aircraft.researchNote.missionFit}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--jc-ink)]">Variant &amp; inventory caveats</dt>
                  <dd className="mt-1 m-0 text-[var(--jc-muted)]">
                    {aircraft.researchNote.variantCaveats} Typical seat figures describe one reference cabin; live operator fleet count and tail availability are confirmed only when quoted.
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* Modern Web Guidance Responsive Table (@container stacked on <600px) */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="spec-table-caption"
            className="jc-responsive-table-wrap"
          >
            <table className="jc-responsive-table">
              <caption id="spec-table-caption" className="sr-only">
                Full technical specifications for {aircraft.displayTitle}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  <th scope="col">
                    {unitSystem === "metric" ? "Metric value" : "Imperial value"}
                  </th>
                  <th scope="col">Reference qualification</th>
                  <th scope="col">Primary source</th>
                </tr>
              </thead>
              <tbody>
                {aircraft.specifications.map((spec) => (
                  <tr key={spec.label}>
                    <th scope="row">{spec.label}</th>
                    <td
                      data-label={unitSystem === "metric" ? "Metric" : "Imperial"}
                      className="font-serif text-[18px] text-[var(--jc-teal)] tabular-nums"
                    >
                      {unitSystem === "metric" ? spec.metricValue : spec.imperialValue}
                    </td>
                    <td
                      data-label="Notes"
                      className="text-[13.5px] leading-relaxed text-[var(--jc-muted)]"
                    >
                      {spec.qualification}
                    </td>
                    <td data-label="Source" className="text-[13px]">
                      <a
                        href={spec.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[var(--jc-teal)] underline underline-offset-4 hover:opacity-80"
                      >
                        {spec.sourceLabel}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 7: Booking PDF Dossier & Route Brief */}
      <section
        id="booking-pdf"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container">
          <BookingPdfDossierCard
            aircraft={aircraft}
            plannedRoute={plannedRoute}
            cancellationTiers={cancellationTiers}
          />
        </div>
      </section>
    </>
  );
}
