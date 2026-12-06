"use client";

import { Scale } from "lucide-react";
import type { FleetAircraftRecord } from "@/content/schemas";

interface WeightEnvelopeCardProps {
  aircraft: FleetAircraftRecord;
  unitSystem: "metric" | "imperial";
}

function formatWeight(kg: number | null | undefined, unit: "metric" | "imperial"): string {
  if (!kg) return "Confirm per tail";
  if (unit === "metric") return `${kg.toLocaleString("en-US")} kg`;
  return `${Math.round(kg * 2.20462).toLocaleString("en-US")} lbs`;
}

export function WeightEnvelopeCard({
  aircraft,
  unitSystem,
}: WeightEnvelopeCardProps) {
  const { weights } = aircraft;
  const mtow = weights.mtowKg;
  const empty = weights.emptyWeightKg;
  const usefulLoadKg =
    mtow && empty && mtow > empty ? mtow - empty : null;
  const emptyPct =
    mtow && empty ? Math.min(85, Math.max(25, Math.round((empty / mtow) * 100))) : 56;
  const usefulPct = 100 - emptyPct;

  return (
    <div className="@container rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
          <Scale aria-hidden="true" className="size-4 shrink-0" />
          <span>Weight &amp; payload envelope</span>
        </div>
        <span className="font-serif text-[22px] text-[var(--jc-teal)] tabular-nums">
          MTOW:{" "}
          {unitSystem === "metric"
            ? weights.mtowLabelMetric
            : weights.mtowLabelImperial}
        </span>
      </div>

      {/* Visual structural weight breakdown bar */}
      {mtow && (
        <div className="mt-5">
          <div
            role="img"
            aria-label={`Weight envelope breakdown: empty weight ${emptyPct}%, fuel and payload allowance ${usefulPct}% of MTOW`}
            className="flex h-4 w-full overflow-hidden rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-stone)]"
          >
            <div
              className="h-full bg-[var(--jc-teal)]"
              style={{ width: `${emptyPct}%` }}
            />
            <div
              className="h-full bg-[var(--jc-gold)]"
              style={{ width: `${usefulPct}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap justify-between gap-3 text-[12.5px] text-[var(--jc-muted)]">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-xs bg-[var(--jc-teal)]"
              />
              Basic / Empty weight ({emptyPct}%)
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-xs bg-[var(--jc-gold)]"
              />
              Fuel + passenger &amp; baggage useful load ({usefulPct}%)
            </span>
          </div>
        </div>
      )}

      <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-[var(--jc-line-light)] pt-5 text-[14px] @[460px]:grid-cols-2 @[800px]:grid-cols-4">
        <div>
          <dt className="text-[var(--jc-muted)]">Max takeoff weight (MTOW)</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
            {unitSystem === "metric"
              ? weights.mtowLabelMetric
              : weights.mtowLabelImperial}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">Empty / Basic operating</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
            {empty
              ? formatWeight(empty, unitSystem)
              : weights.emptyWeightLabel || "Confirm per tail"}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">Max landing weight</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
            {weights.mlwKg
              ? formatWeight(weights.mlwKg, unitSystem)
              : weights.mlwLabel || "Per flight manual"}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--jc-muted)]">Max payload / Useful load</dt>
          <dd className="mt-1 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
            {weights.maxPayloadKg
              ? formatWeight(weights.maxPayloadKg, unitSystem)
              : usefulLoadKg
                ? `~${formatWeight(usefulLoadKg, unitSystem)} combined`
                : weights.maxPayloadLabel || "Confirmed per sector"}
          </dd>
        </div>
      </dl>

      <p className="mt-4 mb-0 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
        {weights.weightNote}
      </p>
    </div>
  );
}
