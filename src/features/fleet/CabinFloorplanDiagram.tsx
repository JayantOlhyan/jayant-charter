"use client";

import { useState } from "react";
import { Compass, Info } from "lucide-react";
import type { FleetAircraftRecord } from "@/content/schemas";
import { cn } from "@/lib/utils";

interface CabinFloorplanDiagramProps {
  aircraft: FleetAircraftRecord;
  unitSystem: "metric" | "imperial";
}

interface FloorZone {
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function buildZones(aircraft: FleetAircraftRecord): FloorZone[] {
  const arch = aircraft.cabin.floorplanArchetype;
  const bagLabel =
    aircraft.baggage.volumeM3 !== null
      ? `${aircraft.baggage.volumeLabelMetric} (${aircraft.baggage.volumeLabelImperial})`
      : aircraft.baggage.volumeLabelMetric;

  switch (arch) {
    case "three-zone-legacy":
      return [
        {
          id: "cockpit",
          label: "Flight deck",
          detail: "Two-pilot flight deck plus forward refreshment galley and crew area.",
          x: 24,
          y: 34,
          w: 62,
          h: 82,
        },
        {
          id: "galley",
          label: "Full galley",
          detail: "Forward full-service galley with oven, microwave, cold storage, and espresso station.",
          x: 90,
          y: 34,
          w: 58,
          h: 82,
        },
        {
          id: "zone1",
          label: "Forward 4-club",
          detail: "Zone 1: Four facing executive seats convertible into sleeping berths.",
          x: 152,
          y: 34,
          w: 98,
          h: 82,
        },
        {
          id: "zone2",
          label: "Mid conference",
          detail: "Zone 2: Four-place dining/conference table opposite credenza for work or meals.",
          x: 254,
          y: 34,
          w: 96,
          h: 82,
        },
        {
          id: "zone3",
          label: "Aft lounge",
          detail: "Zone 3: Private aft lounge/divan zone; up to 6 convertible beds total across cabin.",
          x: 354,
          y: 34,
          w: 96,
          h: 82,
        },
        {
          id: "lav-bag",
          label: "Lavatory + 8.1 m³ hold",
          detail: `Enclosed aft lavatory plus ${bagLabel} baggage hold (240 cu ft in-flight accessible).`,
          x: 454,
          y: 34,
          w: 112,
          h: 82,
        },
      ];

    case "light-midsize-jet":
      return [
        {
          id: "cockpit",
          label: "2-pilot cockpit",
          detail: "Two-pilot flight deck with integral forward airstair entry door.",
          x: 28,
          y: 34,
          w: 76,
          h: 82,
        },
        {
          id: "galley",
          label: "Refreshment unit",
          detail: "Forward refreshment center for chilled beverages, espresso/coffee, and executive catering.",
          x: 108,
          y: 34,
          w: 66,
          h: 82,
        },
        {
          id: "cabin",
          label: "Club / divan cabin",
          detail: `${aircraft.seating.layoutSummary}`,
          x: 178,
          y: 34,
          w: 230,
          h: 82,
        },
        {
          id: "lav",
          label: "Aft lavatory",
          detail: "Enclosed private rear lavatory compartment.",
          x: 412,
          y: 34,
          w: 74,
          h: 82,
        },
        {
          id: "baggage",
          label: "Baggage hold",
          detail: `${bagLabel} baggage capacity (${aircraft.baggage.inFlightAccessible ? "in-flight accessible" : "external nose/tail bays"}).`,
          x: 490,
          y: 34,
          w: 74,
          h: 82,
        },
      ];

    case "ultra-long-range-jet":
      return [
        {
          id: "cockpit",
          label: "Crew & galley",
          detail: "2-pilot flight deck, dedicated crew rest area, forward crew lavatory, and full intercontinental galley.",
          x: 24,
          y: 34,
          w: 88,
          h: 82,
        },
        {
          id: "zone1",
          label: "Fwd 4-club",
          detail: "Zone 1: Four facing executive club chairs convertible for work or rest.",
          x: 116,
          y: 34,
          w: 98,
          h: 82,
        },
        {
          id: "zone2",
          label: "Conference suite",
          detail: "Zone 2: Four-place dining and conference table opposite credenza.",
          x: 218,
          y: 34,
          w: 98,
          h: 82,
        },
        {
          id: "zone3",
          label: "Aft stateroom",
          detail: "Zone 3: Private aft stateroom with convertible divans for flat-bed overnight sleeping.",
          x: 320,
          y: 34,
          w: 116,
          h: 82,
        },
        {
          id: "lav-bag",
          label: "Aft lav + walk-in hold",
          detail: `Private aft stateroom lavatory plus ${bagLabel} walk-in pressurized baggage compartment.`,
          x: 440,
          y: 34,
          w: 126,
          h: 82,
        },
      ];

    case "narrowbody-airliner":
      return [
        {
          id: "cockpit",
          label: "Flight deck",
          detail: "2-pilot commercial flight deck plus forward cabin crew and galley station.",
          x: 24,
          y: 34,
          w: 66,
          h: 82,
        },
        {
          id: "galley-fwd",
          label: "Fwd galley & lav",
          detail: "Forward commercial galley service and crew/passenger lavatory zone.",
          x: 94,
          y: 34,
          w: 66,
          h: 82,
        },
        {
          id: "main-cabin",
          label: `${aircraft.seating.sellablePassengerRange}`,
          detail: `${aircraft.seating.layoutSummary}`,
          x: 164,
          y: 34,
          w: 256,
          h: 82,
        },
        {
          id: "aft-galley",
          label: "Aft galley & lavs",
          detail: "Rear cabin lavatories and aft hospitality galley.",
          x: 424,
          y: 34,
          w: 72,
          h: 82,
        },
        {
          id: "cargo",
          label: "Cargo / belly hold",
          detail: `${bagLabel} group luggage & event cargo capacity.`,
          x: 500,
          y: 34,
          w: 72,
          h: 82,
        },
      ];

    case "wide-jet-club":
    case "super-midsize-jet":
      return [
        {
          id: "cockpit",
          label: "Cockpit",
          detail: "2-crew flight deck with forward airstair entry door.",
          x: 30,
          y: 34,
          w: 74,
          h: 82,
        },
        {
          id: "galley",
          label: "Galley",
          detail: "Forward refreshment galley for hot catering, coffee service, and chilled beverages.",
          x: 108,
          y: 34,
          w: 66,
          h: 82,
        },
        {
          id: "club",
          label: "Executive cabin",
          detail: `${aircraft.seating.layoutSummary}`,
          x: 178,
          y: 34,
          w: 230,
          h: 82,
        },
        {
          id: "lav",
          label: "Aft lavatory",
          detail: "Fully enclosed private aft lavatory with vanity and sink.",
          x: 412,
          y: 34,
          w: 72,
          h: 82,
        },
        {
          id: "baggage",
          label: "In-flight hold",
          detail: `${bagLabel} rear pressurized baggage compartment, accessible during flight.`,
          x: 488,
          y: 34,
          w: 76,
          h: 82,
        },
      ];

    case "regional-37-seat":
      return [
        {
          id: "cockpit",
          label: "Flight deck",
          detail: "2-pilot regional jet flight deck.",
          x: 24,
          y: 34,
          w: 62,
          h: 82,
        },
        {
          id: "galley",
          label: "Galley & attendant",
          detail: "Forward starboard galley and cabin attendant station at main entry door.",
          x: 90,
          y: 34,
          w: 66,
          h: 82,
        },
        {
          id: "rows",
          label: "37 seats (1+2 abreast)",
          detail: "12+ rows in 1+2 abreast layout (zero middle seats). Overhead bins + under-seat storage.",
          x: 160,
          y: 34,
          w: 274,
          h: 82,
        },
        {
          id: "lav",
          label: "Aft lavatory",
          detail: "Enclosed rear cabin lavatory.",
          x: 438,
          y: 34,
          w: 58,
          h: 82,
        },
        {
          id: "baggage",
          label: "Rear cargo",
          detail: `${bagLabel} main rear baggage compartment for group luggage.`,
          x: 500,
          y: 34,
          w: 72,
          h: 82,
        },
      ];

    case "turboprop-cargo":
      return [
        {
          id: "cockpit",
          label: "Cockpit",
          detail: "Pressurized cockpit (single or dual pilot certified).",
          x: 34,
          y: 34,
          w: 74,
          h: 82,
        },
        {
          id: "lav",
          label: "Fwd lavatory",
          detail: "Enclosed forward flushing lavatory between cockpit and main cabin.",
          x: 112,
          y: 34,
          w: 64,
          h: 82,
        },
        {
          id: "cabin",
          label: "6-8 exec seats",
          detail: `${aircraft.seating.layoutSummary}`,
          x: 180,
          y: 34,
          w: 230,
          h: 82,
        },
        {
          id: "cargo",
          label: "Aft hold & cargo door",
          detail: `${bagLabel} baggage area (${aircraft.baggage.weightLimitLabel}) served by oversized ${aircraft.baggage.doorDimensions || "1.35 m x 1.32 m"} cargo door.`,
          x: 414,
          y: 34,
          w: 146,
          h: 82,
        },
      ];

    case "light-single-heli":
      return [
        {
          id: "pilot",
          label: "Pilot + front",
          detail: aircraft.seating.pilotSeatCaveat || "Pilot station in front row; DGCA permit seat count includes crew station.",
          x: 68,
          y: 34,
          w: 120,
          h: 82,
        },
        {
          id: "aft-cabin",
          label: "Passenger cabin",
          detail: `${aircraft.seating.layoutSummary}`,
          x: 192,
          y: 34,
          w: 196,
          h: 82,
        },
        {
          id: "baggage",
          label: "External aft hold",
          detail: `${bagLabel} external baggage compartment (${aircraft.baggage.weightLimitLabel}). Soft bags advised.`,
          x: 392,
          y: 34,
          w: 132,
          h: 82,
        },
      ];

    case "heavy-26-heli":
      return [
        {
          id: "cockpit",
          label: "3-crew flight deck",
          detail: "Pilot, co-pilot, and flight engineer station.",
          x: 34,
          y: 34,
          w: 88,
          h: 82,
        },
        {
          id: "main-cabin",
          label: "26-seat stand-up cabin",
          detail: `${aircraft.seating.layoutSummary}`,
          x: 126,
          y: 34,
          w: 294,
          h: 82,
        },
        {
          id: "clamshell",
          label: "Rear clamshell & stowage",
          detail: "Large rear loading clamshell doors and rear cabin luggage stowage (confirm baggage budget on full 26-seat loads).",
          x: 424,
          y: 34,
          w: 140,
          h: 82,
        },
      ];

    case "medium-twin-heli":
    default:
      return [
        {
          id: "cockpit",
          label: "Dual-pilot IFR deck",
          detail: "2-pilot IFR-capable cockpit separated by bulkhead or sliding divider.",
          x: 42,
          y: 34,
          w: 102,
          h: 82,
        },
        {
          id: "cabin",
          label: "Passenger cabin",
          detail: `${aircraft.seating.layoutSummary}`,
          x: 148,
          y: 34,
          w: 266,
          h: 82,
        },
        {
          id: "baggage",
          label: "Aft baggage hold",
          detail: `${bagLabel} dedicated rear/external luggage compartment.`,
          x: 418,
          y: 34,
          w: 130,
          h: 82,
        },
      ];
  }
}

export function CabinFloorplanDiagram({
  aircraft,
  unitSystem,
}: CabinFloorplanDiagramProps) {
  const zones = buildZones(aircraft);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    zones[Math.min(2, zones.length - 1)]?.id ?? zones[0]?.id ?? "cabin"
  );
  const activeZone =
    zones.find((z) => z.id === selectedZoneId) ?? zones[0];

  const isHeli = aircraft.inquiryServiceKey === "helicopter";

  return (
    <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
      <div className="flex flex-col gap-2 border-b border-[var(--jc-line-light)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
            <Compass aria-hidden="true" className="size-4 shrink-0" />
            <span>Top-down cabin &amp; seating architecture</span>
          </div>
          <h3 className="jc-display-title mt-1.5 m-0 text-[var(--jc-ink)]">
            Seating zones, doors &amp; baggage hold
          </h3>
        </div>
        <p className="m-0 text-[13px] text-[var(--jc-muted)] tabular-nums">
          {aircraft.seating.sellablePassengerRange} ({aircraft.seating.dgcaListedRange} DGCA)
        </p>
      </div>

      {/* Architectural Top-Down SVG Schematic */}
      <div className="mt-6 overflow-x-auto rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-4">
        <svg
          viewBox="0 0 600 150"
          role="img"
          aria-label={`Architectural top-down cabin schematic for ${aircraft.displayTitle}`}
          className="mx-auto block h-auto w-full min-w-[460px] max-w-[680px]"
        >
          {/* Outer cabin envelope */}
          <rect
            x="14"
            y="22"
            width="572"
            height="106"
            rx={isHeli ? "28" : "46"}
            fill="var(--jc-paper)"
            stroke="var(--jc-teal)"
            strokeWidth="2"
          />

          {/* Interactive Cabin Zones */}
          <g role="group" aria-label="Interactive cabin zones">
            {zones.map((zone) => {
              const active = activeZone?.id === zone.id;
              return (
                <g
                  key={zone.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`${zone.label}: ${zone.detail}`}
                  onClick={() => setSelectedZoneId(zone.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedZoneId(zone.id);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jc-teal)]"
                >
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.w}
                    height={zone.h}
                    rx="4"
                    fill={active ? "var(--jc-teal)" : "var(--jc-stone)"}
                    stroke={active ? "var(--jc-gold)" : "var(--jc-line-strong)"}
                    strokeWidth={active ? "2" : "1"}
                  />
                  <text
                    x={zone.x + zone.w / 2}
                    y={zone.y + zone.h / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={active ? "var(--jc-ivory)" : "var(--jc-ink)"}
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {zone.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Nose direction indicator */}
          <text
            x="18"
            y="14"
            fill="var(--jc-muted)"
            fontSize="10"
            fontWeight="600"
          >
            Nose / Forward
          </text>
          <text
            x="582"
            y="14"
            textAnchor="end"
            fill="var(--jc-muted)"
            fontSize="10"
            fontWeight="600"
          >
            Aft / Baggage
          </text>
        </svg>
      </div>

      {/* Touch-friendly zone selector pills for narrow foldable screens */}
      <div className="mt-4 flex flex-wrap gap-2">
        {zones.map((zone) => {
          const active = activeZone?.id === zone.id;
          return (
            <button
              key={`btn-${zone.id}`}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedZoneId(zone.id)}
              className={cn(
                "min-h-11 rounded-full border px-3.5 text-[13px] font-medium transition-colors cursor-pointer",
                active
                  ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                  : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
              )}
            >
              {zone.label}
            </button>
          );
        })}
      </div>

      {activeZone && (
        <div className="mt-4 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4">
          <div className="flex items-start gap-2.5">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--jc-teal)]" />
            <div className="min-w-0">
              <p className="m-0 text-[14px] font-semibold text-[var(--jc-ink)]">
                {activeZone.label}
              </p>
              <p className="mt-1 mb-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                {activeZone.detail}
              </p>
            </div>
          </div>
        </div>
      )}

      <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--jc-line-light)] pt-4 text-[13.5px] @[520px]:grid-cols-3">
        <div>
          <dt className="text-[var(--jc-muted)]">Sellable seats</dt>
          <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
            {aircraft.seating.sellablePassengerRange}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">Flight crew</dt>
          <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)]">
            {aircraft.seating.crewNote}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">Baggage volume</dt>
          <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
            {unitSystem === "metric"
              ? aircraft.baggage.volumeLabelMetric
              : aircraft.baggage.volumeLabelImperial}
          </dd>
        </div>
      </dl>

      {aircraft.seating.pilotSeatCaveat && (
        <p className="mt-4 mb-0 rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-4 py-3 text-[13.5px] leading-relaxed text-[var(--jc-ink)]">
          <strong>Seat count note:</strong> {aircraft.seating.pilotSeatCaveat}
        </p>
      )}
    </div>
  );
}
