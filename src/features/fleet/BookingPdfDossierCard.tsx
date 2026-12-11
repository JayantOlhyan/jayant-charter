"use client";

import { CheckCircle2, FileDown, FileText, Printer } from "lucide-react";
import type { CharterCatalog, FleetAircraftRecord } from "@/content/schemas";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import type { PlannedRouteState } from "./AircraftRouteBookingStudio";
import { evaluateAircraftRoute } from "@/lib/route-calculator";

interface BookingPdfDossierCardProps {
  aircraft: FleetAircraftRecord;
  plannedRoute: PlannedRouteState;
  cancellationTiers: CharterCatalog["cancellationPolicy"]["charterTiers"];
}

export function BookingPdfDossierCard({
  aircraft,
  plannedRoute,
  cancellationTiers,
}: BookingPdfDossierCardProps) {
  const pdf = aircraft.bookingPdf;
  const hasOfficialPdf = Boolean(pdf?.url);
  const title =
    pdf?.title || `${aircraft.displayTitle} Charter Booking & Technical Dossier`;
  const highlights = pdf?.highlights ?? [
    `${aircraft.seating.sellablePassengerRange} seating layout, ${aircraft.cabin.heightLabelMetric} cabin height & ${aircraft.baggage.volumeLabelMetric} baggage hold`,
    `Up to ${aircraft.performance.rangeLabelMetric} (${aircraft.performance.rangeLabelImperial}) range & ${aircraft.performance.cruiseSpeedLabel} cruise`,
    "DGCA NSOP / AOC safety standards, MRO tracking & passenger insurance checklist",
    "Route-specific booking brief, GST billing structure & cancellation schedule",
  ];

  const routeLabel =
    plannedRoute.origin.trim() && plannedRoute.destination.trim()
      ? `${plannedRoute.origin.trim()} to ${plannedRoute.destination.trim()}`
      : "Custom route (set in planner above)";

  return (
    <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-8">
      <div className="grid grid-cols-1 gap-8 @[820px]:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] @[820px]:items-center">
        {/* Left: Booking PDF details & cancellation summary */}
        <div className="min-w-0 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
              <FileText aria-hidden="true" className="size-4 shrink-0" />
              <span>Aircraft &amp; booking dossier PDF</span>
            </div>
            <h2 className="jc-display-section mt-1.5 m-0 text-[var(--jc-ink)]">
              {title}
            </h2>
            <p className="mt-3 mb-0 max-w-[58ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              {hasOfficialPdf
                ? "Download the official aircraft charter booking dossier PDF, or print a custom route brief reflecting your selected itinerary above."
                : "Generate an instant printable Route Booking Brief PDF below with your selected itinerary and technical dossier. When the custom official booking PDF is uploaded for this airframe, its direct download replaces this slot automatically."}
            </p>
          </div>

          <ul className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-3 text-[13.5px] leading-snug text-[var(--jc-ink)]"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[var(--jc-teal)]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Compact Charter Cancellation Terms */}
          <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4">
            <p className="m-0 text-[12.5px] font-semibold text-[var(--jc-ink)]">
              Standard charter cancellation schedule
            </p>
            <dl className="mt-2.5 grid grid-cols-1 gap-2 text-[12.5px] sm:grid-cols-3">
              {cancellationTiers.slice(0, 3).map((tier) => (
                <div key={tier.window}>
                  <dt className="text-[var(--jc-muted)]">{tier.window}</dt>
                  <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
                    {tier.refund}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="jc-no-print flex flex-wrap items-center gap-3">
            {hasOfficialPdf && pdf?.url ? (
              <>
                <a
                  href={pdf.url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="jc-btn-gold"
                >
                  <FileDown aria-hidden="true" className="size-4" />
                  <span>
                    Download booking PDF
                    {pdf.fileSizeLabel ? ` (${pdf.fileSizeLabel})` : ""}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="jc-btn-outline-dark"
                >
                  <Printer aria-hidden="true" className="size-4" />
                  <span>Print custom route brief</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="jc-btn-gold"
                >
                  <Printer aria-hidden="true" className="size-4" />
                  <span>Generate &amp; save route booking PDF</span>
                </button>
                <InquiryTriggerButton
                  label="Request booking PDF from desk"
                  variant="outline-dark"
                  prefill={{
                    service: aircraft.inquiryServiceKey,
                    aircraftId: aircraft.id,
                    topic: `${aircraft.displayTitle} Booking PDF Request`,
                    from: plannedRoute.origin.trim() || undefined,
                    to: plannedRoute.destination.trim() || undefined,
                    passengers: plannedRoute.passengers,
                  }}
                />
              </>
            )}
          </div>
        </div>

        {/* Right: Architectural Document Preview Card */}
        <aside className="rounded-[4px] border border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)] p-6 text-[var(--jc-ivory)]">
          <div className="flex items-center justify-between border-b border-[var(--jc-line-dark)] pb-3 text-[12px] text-[var(--jc-gold)]">
            <span className="font-semibold">Jayant Charter Dossier</span>
            <span className="tabular-nums">{pdf?.version || "2026 Edition"}</span>
          </div>

          <h3 className="mt-4 m-0 font-serif text-[24px] leading-tight text-[var(--jc-ivory)]">
            {aircraft.displayTitle}
          </h3>
          <p className="mt-1 m-0 text-[13px] text-[var(--jc-ivory-muted)]">
            {aircraft.classification}
          </p>

          <dl className="mt-5 space-y-2.5 border-t border-[var(--jc-line-dark)] pt-4 text-[13px] tabular-nums">
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--jc-ivory-muted)]">Selected route</dt>
              <dd className="m-0 text-right font-medium text-[var(--jc-ivory)]">
                {routeLabel}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--jc-ivory-muted)]">Passengers</dt>
              <dd className="m-0 font-medium text-[var(--jc-ivory)]">
                {plannedRoute.passengers} ({aircraft.seating.sellablePassengerRange} max)
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--jc-ivory-muted)]">Cabin height</dt>
              <dd className="m-0 font-medium text-[var(--jc-ivory)]">
                {aircraft.cabin.heightLabelMetric}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--jc-ivory-muted)]">Max range</dt>
              <dd className="m-0 font-medium text-[var(--jc-ivory)]">
                {aircraft.performance.rangeLabelMetric} ({aircraft.performance.rangeLabelImperial})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--jc-ivory-muted)]">Baggage hold</dt>
              <dd className="m-0 font-medium text-[var(--jc-ivory)]">
                {aircraft.baggage.volumeLabelMetric}
              </dd>
            </div>
          </dl>

          <p className="mt-5 mb-0 border-t border-[var(--jc-line-dark)] pt-3 text-[12px] leading-relaxed text-[var(--jc-ivory-muted)]">
            {hasOfficialPdf
              ? `Official PDF file: ${pdf?.url}`
              : `Drop-in PDF slot ready: /pdfs/fleet/${aircraft.slug}.pdf (or upload via /admin/fleet).`}
          </p>
        </aside>
      </div>
    </div>
  );
}

export function AircraftPrintBookingBrief({
  aircraft,
  plannedRoute,
}: {
  aircraft: FleetAircraftRecord;
  plannedRoute: PlannedRouteState;
}) {
  const evaluation = evaluateAircraftRoute({
    originQuery: plannedRoute.origin,
    destinationQuery: plannedRoute.destination,
    aircraft,
  });

  return (
    <div className="jc-print-brief hidden print:block mb-6 rounded-[4px] border border-[var(--jc-line-strong)] p-5">
      <div className="flex items-baseline justify-between border-b border-[var(--jc-line-light)] pb-3">
        <div>
          <p className="m-0 text-[12px] font-semibold">
            Jayant Charter - Aircraft &amp; Route Booking Brief
          </p>
          <h2 className="mt-1 m-0 font-serif text-[22px]">
            {aircraft.displayTitle} ({aircraft.classification})
          </h2>
        </div>
        <p className="m-0 text-[12px] tabular-nums">
          Catalog #{aircraft.catalogNumber} | {aircraft.reviewedAt}
        </p>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-3 text-[12.5px] tabular-nums">
        <div>
          <dt className="font-semibold">Planned itinerary</dt>
          <dd className="m-0">
            {plannedRoute.origin || "Origin"} to{" "}
            {plannedRoute.destination || "Destination"} ({plannedRoute.tripType})
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Date &amp; passengers</dt>
          <dd className="m-0">
            {plannedRoute.departureDate || "Flexible"} |{" "}
            {plannedRoute.passengers} pax
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Feasibility &amp; distance</dt>
          <dd className="m-0">
            {evaluation.headline}
            {evaluation.distanceKm ? ` (${evaluation.distanceKm} km / ${evaluation.flightTimeLabel})` : ""}
          </dd>
        </div>
      </dl>
      {plannedRoute.notes && (
        <p className="mt-2 mb-0 text-[12px]">
          <strong>Notes:</strong> {plannedRoute.notes}
        </p>
      )}
    </div>
  );
}
