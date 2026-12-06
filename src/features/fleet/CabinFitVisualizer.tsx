"use client";

import { useId, useMemo, useState } from "react";
import { Ruler, UserCheck } from "lucide-react";
import type { FleetAircraftRecord } from "@/content/schemas";
import { cn } from "@/lib/utils";

interface CabinFitVisualizerProps {
  aircraft: FleetAircraftRecord;
  unitSystem: "metric" | "imperial";
}

const HEIGHT_PRESETS = [
  { labelMetric: "165 cm", labelImperial: "5'5\"", cm: 165 },
  { labelMetric: "175 cm", labelImperial: "5'9\"", cm: 175 },
  { labelMetric: "183 cm", labelImperial: "6'0\"", cm: 183 },
  { labelMetric: "191 cm", labelImperial: "6'3\"", cm: 191 },
] as const;

function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export function CabinFitVisualizer({
  aircraft,
  unitSystem,
}: CabinFitVisualizerProps) {
  const sliderId = useId();
  const [personHeightCm, setPersonHeightCm] = useState<number>(178);

  const cabinHeightCm = useMemo(() => {
    if (aircraft.cabin.heightM) return Math.round(aircraft.cabin.heightM * 100);
    return aircraft.cabin.maxStandingHeightCm > 0
      ? aircraft.cabin.maxStandingHeightCm
      : 140;
  }, [aircraft.cabin.heightM, aircraft.cabin.maxStandingHeightCm]);

  const cabinWidthCm = useMemo(() => {
    if (aircraft.cabin.widthM) return Math.round(aircraft.cabin.widthM * 100);
    return 195;
  }, [aircraft.cabin.widthM]);

  const isMeasured =
    aircraft.cabin.heightM !== null && aircraft.cabin.widthM !== null;
  const clearanceCm = cabinHeightCm - personHeightCm;
  const fitsUpright = clearanceCm >= 0;

  const fitVerdict = useMemo(() => {
    if (cabinHeightCm >= 182) {
      if (clearanceCm >= 6) {
        return {
          headline: "Full stand-up comfort",
          tone: "success" as const,
          detail: `At ${personHeightCm} cm (${cmToFeetInches(personHeightCm)}), you can walk upright down the cabin aisle with ${clearanceCm} cm (${(clearanceCm / 2.54).toFixed(1)} in) overhead clearance.`,
        };
      }
      if (clearanceCm >= 0) {
        return {
          headline: "Stand-up aisle fit",
          tone: "success" as const,
          detail: `At ${personHeightCm} cm (${cmToFeetInches(personHeightCm)}), you stand upright at the aisle centre with ${clearanceCm} cm clearance before stepping into club seating.`,
        };
      }
      return {
        headline: "Slight head tilt at crown",
        tone: "neutral" as const,
        detail: `At ${personHeightCm} cm (${cmToFeetInches(personHeightCm)}), your height exceeds the ${cabinHeightCm} cm aisle crown by ${Math.abs(clearanceCm)} cm, so a slight tilt is needed while moving to your seat.`,
      };
    }

    if (cabinHeightCm >= 140) {
      return {
        headline: "Stoop entry, generous seated headroom",
        tone: "neutral" as const,
        detail: `With a ${cabinHeightCm} cm (${cmToFeetInches(cabinHeightCm)}) cabin height, passengers bend briefly while boarding and sit comfortably upright with generous legroom and window clearance.`,
      };
    }

    return {
      headline: "Direct seated boarding",
      tone: "neutral" as const,
      detail: `Compact rotorcraft cabin (${cabinHeightCm} cm / ${cmToFeetInches(cabinHeightCm)} interior height). Passengers step directly from the door into upright seated posture without standing inside.`,
    };
  }, [cabinHeightCm, clearanceCm, personHeightCm]);

  // SVG Cross-section coordinate math (scale 1px = 1cm inside a 320x250 viewBox)
  const svgW = 340;
  const svgH = 260;
  const floorY = 224;
  const scale = 0.85;
  const drawW = Math.min(260, Math.max(110, Math.round(cabinWidthCm * scale)));
  const drawH = Math.min(182, Math.max(96, Math.round(cabinHeightCm * scale)));
  const leftX = (svgW - drawW) / 2;
  const rightX = leftX + drawW;
  const topY = floorY - drawH;
  const archR = Math.round(drawW * 0.28);

  // Person height scaled to same coordinate space; clamp visual crouch if taller than cabin
  const rawPersonDrawH = Math.round(personHeightCm * scale);
  const personHeadY = fitsUpright
    ? floorY - rawPersonDrawH
    : Math.max(topY + 12, floorY - Math.round(drawH * 0.88));
  const personCenterX = svgW / 2 - (drawW > 175 ? 24 : 0);

  return (
    <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
      <div className="flex flex-col gap-3 border-b border-[var(--jc-line-light)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
            <Ruler aria-hidden="true" className="size-4 shrink-0" />
            <span>Interactive cabin height &amp; headroom fit</span>
          </div>
          <h3 className="jc-display-title mt-1.5 m-0 text-[var(--jc-ink)]">
            See how your height fits inside
          </h3>
        </div>
        <span
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-full border px-3.5 py-1 text-[12.5px] font-semibold",
            fitVerdict.tone === "success"
              ? "border-[var(--jc-success-border)] bg-[var(--jc-success-bg)] text-[var(--jc-success)]"
              : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)]"
          )}
        >
          <UserCheck aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{fitVerdict.headline}</span>
        </span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 @[640px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] @[640px]:items-center">
        {/* Scaled SVG Cross-Section */}
        <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-4">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label={`Scaled cabin cross-section of ${aircraft.displayTitle}: height ${cabinHeightCm} cm, width ${cabinWidthCm} cm, compared with a ${personHeightCm} cm passenger.`}
            className="mx-auto block h-auto w-full max-w-[340px]"
          >
            {/* Outer fuselage ring */}
            <path
              d={`M ${leftX + 10} ${floorY} L ${leftX} ${floorY - 26} L ${leftX} ${topY + archR} Q ${leftX} ${topY} ${svgW / 2} ${topY} Q ${rightX} ${topY} ${rightX} ${topY + archR} L ${rightX} ${floorY - 26} L ${rightX - 10} ${floorY} Z`}
              fill="var(--jc-paper)"
              stroke="var(--jc-teal)"
              strokeWidth="2.5"
            />

            {/* Cabin flat floor line */}
            <line
              x1={leftX - 16}
              y1={floorY}
              x2={rightX + 16}
              y2={floorY}
              stroke="var(--jc-line-strong)"
              strokeWidth="1.5"
            />

            {/* Side seat silhouette when wide enough */}
            {drawW >= 145 && (
              <g opacity="0.45" fill="var(--jc-stone)" stroke="var(--jc-muted)" strokeWidth="1.2">
                <rect x={rightX - 38} y={floorY - 46} width="26" height="46" rx="3" />
                <rect x={rightX - 44} y={floorY - 22} width="32" height="12" rx="2" />
              </g>
            )}

            {/* Vertical cabin height dimension line */}
            <g stroke="var(--jc-gold-muted)" strokeWidth="1.25" strokeDasharray="3 3">
              <line x1={leftX - 18} y1={topY} x2={leftX - 18} y2={floorY} />
              <line x1={leftX - 24} y1={topY} x2={leftX + 12} y2={topY} />
            </g>
            <text
              x={leftX - 22}
              y={topY + drawH / 2}
              textAnchor="end"
              dominantBaseline="middle"
              fill="var(--jc-ink)"
              fontSize="11"
              fontWeight="600"
            >
              {unitSystem === "metric"
                ? `${(cabinHeightCm / 100).toFixed(2)}m`
                : cmToFeetInches(cabinHeightCm)}
            </text>

            {/* Horizontal cabin width dimension line */}
            <line
              x1={leftX}
              y1={floorY + 18}
              x2={rightX}
              y2={floorY + 18}
              stroke="var(--jc-gold-muted)"
              strokeWidth="1.25"
            />
            <text
              x={svgW / 2}
              y={floorY + 31}
              textAnchor="middle"
              fill="var(--jc-muted)"
              fontSize="11"
              fontWeight="600"
            >
              Width:{" "}
              {unitSystem === "metric"
                ? `${(cabinWidthCm / 100).toFixed(2)} m`
                : cmToFeetInches(cabinWidthCm)}
            </text>

            {/* Scaled passenger figure */}
            <g
              fill="var(--jc-teal)"
              stroke="var(--jc-teal)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Head */}
              <circle cx={personCenterX} cy={personHeadY + 10} r="8.5" />
              {/* Torso */}
              <path
                d={
                  fitsUpright
                    ? `M ${personCenterX - 11} ${personHeadY + 23} Q ${personCenterX} ${personHeadY + 20} ${personCenterX + 11} ${personHeadY + 23} L ${personCenterX + 9} ${personHeadY + (floorY - personHeadY) * 0.56} L ${personCenterX - 9} ${personHeadY + (floorY - personHeadY) * 0.56} Z`
                    : `M ${personCenterX - 10} ${personHeadY + 21} Q ${personCenterX + 4} ${personHeadY + 20} ${personCenterX + 12} ${personHeadY + 26} L ${personCenterX + 7} ${floorY - 38} L ${personCenterX - 10} ${floorY - 38} Z`
                }
              />
              {/* Legs */}
              <line
                x1={personCenterX - 5}
                y1={personHeadY + (floorY - personHeadY) * 0.56}
                x2={personCenterX - 6}
                y2={floorY}
                strokeWidth="5"
              />
              <line
                x1={personCenterX + 5}
                y1={personHeadY + (floorY - personHeadY) * 0.56}
                x2={personCenterX + 6}
                y2={floorY}
                strokeWidth="5"
              />
            </g>

            {/* Clearance callout pill */}
            <text
              x={svgW / 2}
              y={18}
              textAnchor="middle"
              fill={fitsUpright ? "var(--jc-success)" : "var(--jc-ink)"}
              fontSize="11.5"
              fontWeight="600"
            >
              {fitsUpright
                ? `+${clearanceCm} cm (${(clearanceCm / 2.54).toFixed(1)} in) aisle clearance`
                : `${Math.abs(clearanceCm)} cm taller than ceiling - seated cabin`}
            </text>
          </svg>
          {!isMeasured && (
            <p className="mt-2 mb-0 text-center text-[12px] text-[var(--jc-muted)]">
              Cross-section uses reference family geometry pending tail confirmation.
            </p>
          )}
        </div>

        {/* Interactive Height Controls & Verdict */}
        <div className="min-w-0 space-y-5">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor={sliderId}
                className="text-[14px] font-semibold text-[var(--jc-ink)]"
              >
                Test passenger height
              </label>
              <span className="font-serif text-[22px] text-[var(--jc-teal)] tabular-nums">
                {personHeightCm} cm ({cmToFeetInches(personHeightCm)})
              </span>
            </div>

            <input
              id={sliderId}
              type="range"
              min={152}
              max={198}
              step={1}
              value={personHeightCm}
              onChange={(e) => setPersonHeightCm(Number(e.target.value))}
              className="mt-3 h-11 w-full cursor-pointer accent-[var(--jc-teal)]"
            />

            <div className="mt-2 flex flex-wrap gap-2">
              {HEIGHT_PRESETS.map((preset) => {
                const active = personHeightCm === preset.cm;
                return (
                  <button
                    key={preset.cm}
                    type="button"
                    onClick={() => setPersonHeightCm(preset.cm)}
                    className={cn(
                      "min-h-11 rounded-full border px-3.5 text-[13px] font-medium tabular-nums transition-colors cursor-pointer",
                      active
                        ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                        : "border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                    )}
                  >
                    {unitSystem === "metric" ? preset.labelMetric : preset.labelImperial}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="m-0 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4 text-[14.5px] leading-relaxed text-[var(--jc-ink)]">
            {fitVerdict.detail}
          </p>

          <dl className="grid grid-cols-2 gap-3 border-t border-[var(--jc-line-light)] pt-4 text-[13.5px]">
            <div>
              <dt className="text-[var(--jc-muted)]">Cabin height</dt>
              <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                {unitSystem === "metric"
                  ? aircraft.cabin.heightLabelMetric
                  : aircraft.cabin.heightLabelImperial}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--jc-muted)]">Cabin width</dt>
              <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                {unitSystem === "metric"
                  ? aircraft.cabin.widthLabelMetric
                  : aircraft.cabin.widthLabelImperial}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--jc-muted)]">Cabin length</dt>
              <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                {unitSystem === "metric"
                  ? aircraft.cabin.lengthLabelMetric
                  : aircraft.cabin.lengthLabelImperial}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--jc-muted)]">Cabin volume</dt>
              <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                {unitSystem === "metric"
                  ? aircraft.cabin.volumeLabelMetric
                  : aircraft.cabin.volumeLabelImperial}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
