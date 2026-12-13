"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  RotateCcw,
  Scale,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";
import type { ConciergeRecommendation } from "@/lib/concierge/types";
import { useConcierge } from "./ConciergeProvider";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { useFleetShortlist } from "@/features/fleet/FleetShortlistProvider";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";

const BASE_CHIPS = [
  "Delhi to Dubai, 8 adults + 2 children, 10 bags",
  "22 passengers group charter",
  "Jaipur shaadi ke liye 5 log helicopter chahiye",
  "Delhi to Jaipur to Udaipur to Mumbai",
];

const DETAIL_SCENE_CHIPS = [
  "Show seating",
  "Show baggage",
  "Show range",
];

export function JayantConciergeDrawer({
  catalogue,
}: {
  catalogue: PublicCatalogueAircraft[];
}) {
  const {
    open,
    closeConcierge,
    currentAircraftSlug,
    trip,
    turns,
    submitPrompt,
    updateTripDirectly,
    clearSession,
  } = useConcierge();
  const { openDrawer } = useCallbackDrawer();
  const { toggleShortlist, isShortlisted } = useFleetShortlist();

  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const currentAircraft = currentAircraftSlug
    ? catalogue.find((a) => a.slug === currentAircraftSlug) ?? null
    : null;

  const latestTurn =
    [...turns].reverse().find((t) => t.response.outcome !== "scene-command") ??
    turns[turns.length - 1] ??
    null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    submitPrompt(input);
    setInput("");
  };

  const buildNotesFromTrip = () => {
    const parts: string[] = [];
    if (trip.legs.length > 1) {
      parts.push(
        `Multi-leg: ${trip.legs.map((l) => `${l.fromRaw} -> ${l.toRaw}`).join(" | ")}`
      );
    }
    if (trip.adults !== null || trip.children !== null) {
      parts.push(
        `Passengers: ${trip.adults ?? 0} adults, ${trip.children ?? 0} children`
      );
    }
    if (trip.bags === 0) {
      parts.push("Bags: 0 (no checked luggage)");
    } else if (trip.bags !== null) {
      parts.push(`Bags: ${trip.bags}`);
    }
    if (trip.purpose) parts.push(`Purpose: ${trip.purpose}`);
    if (trip.preferences.budgetNote) parts.push(trip.preferences.budgetNote);
    if (trip.unknownCities.length > 0) {
      parts.push(`Verify airfields/helipads: ${trip.unknownCities.join(", ")}`);
    }
    return parts.join(" · ");
  };

  const carryToEnquiry = (rec?: ConciergeRecommendation) => {
    const firstLeg = trip.legs[0];
    const lastLeg = trip.legs[trip.legs.length - 1];
    const isRoundTripToOrigin =
      trip.legs.length === 2 &&
      Boolean(
        firstLeg?.fromAirport?.iata &&
          firstLeg?.fromAirport?.iata === lastLeg?.toAirport?.iata
      );
    closeConcierge();
    openDrawer({
      service: rec?.inquiryServiceKey ?? (trip.preferences.helicopterOnly ? "helicopter" : "decide"),
      aircraftId: rec?.id ?? currentAircraft?.id ?? null,
      topic: rec
        ? `${rec.displayTitle} Concierge Brief`
        : "Jayant Concierge Reviewed Trip",
      from: firstLeg?.fromRaw || null,
      to: (isRoundTripToOrigin ? firstLeg?.toRaw : lastLeg?.toRaw) || null,
      passengers: trip.totalPassengers,
      tripType: trip.tripType,
      departureDate: trip.dateLabel,
      returnDate: trip.returnDateLabel,
      notes: buildNotesFromTrip() || null,
    });
  };

  const hasTripSummary =
    trip.legs.length > 0 ||
    trip.totalPassengers !== null ||
    trip.bags !== null ||
    trip.dateLabel !== null ||
    trip.purpose !== null;

  return (
    <Sheet open={open} onOpenChange={(next) => !next && closeConcierge()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        data-surface="light"
        className="flex h-full w-full max-w-[520px] flex-col gap-0 border-l border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-0 text-[var(--jc-ink)] sm:max-w-[520px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Compass
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--jc-studio-champagne)]"
              />
              <SheetTitle className="font-serif text-[20px] leading-tight text-[var(--jc-studio-navy)]">
                Jayant Concierge
              </SheetTitle>
            </div>
            <p className="mt-1 mb-0 flex items-center gap-1.5 text-[12px] text-[var(--jc-muted)]">
              <ShieldCheck aria-hidden="true" className="size-3.5 text-[var(--jc-success)]" />
              <span>100% in-browser · Zero AI API calls or telemetry</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={clearSession}
              aria-label="Clear Concierge session"
              className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] px-3 text-[12px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-studio-navy)] cursor-pointer"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={closeConcierge}
              aria-label="Close Jayant Concierge"
              className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:bg-[var(--jc-stone)] cursor-pointer"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>

        {/* Correctable Trip Summary */}
        {hasTripSummary && (
          <div
            data-testid="concierge-trip-summary"
            className="border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-5 py-3 text-[12.5px]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--jc-studio-navy)]">
                Reviewed trip summary (tap to adjust)
              </span>
              <button
                type="button"
                onClick={() => carryToEnquiry()}
                className="text-[12px] font-semibold text-[var(--jc-studio-navy)] underline underline-offset-4 cursor-pointer"
              >
                Carry to enquiry
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {trip.legs.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    updateTripDirectly((p) => ({
                      ...p,
                      legs: [],
                      unknownCities: [],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-2.5 py-1 text-[12px] cursor-pointer"
                >
                  <span>
                    {trip.legs.map((l) => `${l.fromRaw} -> ${l.toRaw}`).join(" -> ")}
                  </span>
                  <X aria-hidden="true" className="size-3" />
                </button>
              )}
              {trip.totalPassengers !== null && (
                <div className="inline-flex items-center gap-1 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-2.5 py-1 text-[12px]">
                  <button
                    type="button"
                    aria-label="Decrease passengers"
                    onClick={() =>
                      updateTripDirectly((p) => ({
                        ...p,
                        adults: null,
                        children: null,
                        totalPassengers: Math.max(1, (p.totalPassengers ?? 1) - 1),
                      }))
                    }
                    className="px-1 font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span>
                    {trip.totalPassengers} pax
                    {trip.adults !== null || trip.children !== null
                      ? ` (${trip.adults ?? 0}A + ${trip.children ?? 0}C)`
                      : ""}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase passengers"
                    onClick={() =>
                      updateTripDirectly((p) => ({
                        ...p,
                        adults: null,
                        children: null,
                        totalPassengers: (p.totalPassengers ?? 1) + 1,
                      }))
                    }
                    className="px-1 font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              )}
              {trip.bags !== null && (
                <button
                  type="button"
                  onClick={() =>
                    updateTripDirectly((p) => ({ ...p, bags: null }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-2.5 py-1 text-[12px] cursor-pointer"
                >
                  <span>
                    {trip.bags === 0 ? "0 bags (no luggage)" : `${trip.bags} bags`}
                  </span>
                  <X aria-hidden="true" className="size-3" />
                </button>
              )}
              {trip.purpose && (
                <button
                  type="button"
                  onClick={() =>
                    updateTripDirectly((p) => ({ ...p, purpose: null }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-2.5 py-1 text-[12px] cursor-pointer"
                >
                  <span>{trip.purpose}</span>
                  <X aria-hidden="true" className="size-3" />
                </button>
              )}
              {trip.dateLabel && (
                <span className="inline-flex items-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-2.5 py-1 text-[12px]">
                  {trip.dateLabel}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Scrollable Conversation & Recommendations */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Guided Chips */}
          <div className="space-y-2">
            {currentAircraft && (
              <div className="flex flex-wrap gap-1.5">
                {DETAIL_SCENE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => submitPrompt(chip)}
                    className="min-h-9 rounded-full border border-[var(--jc-studio-champagne)] bg-[var(--jc-paper)] px-3 text-[12px] font-medium text-[var(--jc-studio-navy)] hover:bg-[var(--jc-stone)] cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {BASE_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => submitPrompt(chip)}
                  className="min-h-9 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3 text-left text-[12px] text-[var(--jc-ink)] hover:border-[var(--jc-studio-navy)] cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {turns.length === 0 && (
            <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-4 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
              Ask in English, Hindi, or Hinglish — e.g. routes, passenger counts with kids, luggage, wedding helicopters, multi-leg trips, or corrections like &ldquo;make it 6 passengers&rdquo;.
            </div>
          )}

          {turns.map((turn) => (
            <div key={turn.id} data-testid="concierge-turn" className="space-y-2.5">
              <div className="ml-8 rounded-[4px] bg-[var(--jc-studio-navy)] px-3.5 py-2.5 text-[13.5px] text-[var(--jc-ivory)]">
                {turn.userText}
              </div>

              <div className="space-y-2.5 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3.5 text-[13.5px]">
                <p className="m-0 font-medium text-[var(--jc-ink)]">
                  {turn.response.reply}
                </p>

                {turn.response.unknownFlags.length > 0 && (
                  <div className="rounded-[4px] border border-[var(--jc-studio-champagne)]/60 bg-[var(--jc-ivory)] p-2.5 text-[12.5px] text-[var(--jc-ink)]">
                    <p className="m-0 flex items-center gap-1.5 font-semibold text-[var(--jc-studio-navy)]">
                      <AlertTriangle aria-hidden="true" className="size-3.5 text-[var(--jc-studio-champagne)]" />
                      <span>Flagged for operator review</span>
                    </p>
                    <ul className="mt-1 mb-0 list-disc space-y-1 pl-4 text-[var(--jc-muted)]">
                      {turn.response.unknownFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {turn.response.rejectionSummary.length > 0 &&
                  turn.response.outcome === "no-match" && (
                    <ul className="m-0 list-disc space-y-1 pl-4 text-[12.5px] text-[var(--jc-muted)]">
                      {turn.response.rejectionSummary.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  )}

                {turn.response.clarifyingQuestions.length > 0 && (
                  <ul className="m-0 list-disc space-y-1 pl-4 text-[12.5px] text-[var(--jc-muted)]">
                    {turn.response.clarifyingQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}

          {/* Latest Top 3 Recommendations */}
          {latestTurn && latestTurn.response.recommendations.length > 0 && (
            <div className="space-y-3" data-testid="concierge-recommendations">
              {latestTurn.response.recommendations.map((rec) => {
                const shortlisted = isShortlisted(rec.slug);
                return (
                  <article
                    key={rec.slug}
                    className="rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="m-0 text-[11.5px] font-medium text-[var(--jc-muted)]">
                          {rec.classification}
                        </p>
                        <h3 className="mt-0.5 m-0 font-serif text-[19px] text-[var(--jc-studio-navy)]">
                          {rec.displayTitle}
                        </h3>
                      </div>
                    </div>

                    <ul className="mt-2.5 mb-0 list-disc space-y-1 pl-4 text-[12.5px] text-[var(--jc-ink)]">
                      {rec.fitReasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                      {rec.tradeoffs.map((t) => (
                        <li key={t} className="text-[var(--jc-muted)]">
                          Tradeoff: {t}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/fleet/${rec.slug}`}
                        onClick={closeConcierge}
                        className="jc-btn-outline-dark !min-h-9 !px-3 !text-[12px]"
                      >
                        <span>Open profile</span>
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleShortlist(rec.slug)}
                        className="jc-btn-outline-dark !min-h-9 !px-3 !text-[12px]"
                      >
                        <Scale aria-hidden="true" className="size-3.5" />
                        <span>{shortlisted ? "Shortlisted" : "Compare"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => carryToEnquiry(rec)}
                        className="jc-btn-teal !min-h-9 !px-3 !text-[12px]"
                      >
                        Carry to enquiry
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {latestTurn && latestTurn.response.outcome === "no-match" && (
            <button
              type="button"
              onClick={() => carryToEnquiry()}
              className="jc-btn-teal w-full"
            >
              Carry custom request to Jayant
            </button>
          )}
        </div>

        {/* Input Footer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-5 py-3.5"
        >
          <div className="flex items-center gap-2">
            <Input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                currentAircraft
                  ? "Ask route, seats, or type 'show baggage'..."
                  : "Route, pax + kids, bags (EN / HI / Hinglish)..."
              }
              aria-label="Ask Jayant Concierge"
              className="jc-field min-h-11 flex-1"
            />
            <button
              type="submit"
              aria-label="Send to Concierge"
              className="jc-btn-teal !min-h-11 !px-4"
            >
              <Send aria-hidden="true" className="size-4" />
            </button>
          </div>
          <p className="mt-2 mb-0 text-[11px] leading-snug text-[var(--jc-muted)]">
            Illustrative local guidance only. Licensed operating carriers confirm availability, feasibility, and pricing in writing.
          </p>
        </form>
      </SheetContent>
    </Sheet>
  );
}
