import { Compass, DoorOpen, MapPinned, ShieldAlert } from "lucide-react";
import type { PublicCatalogueAircraft } from "@/lib/aircraft-catalogue";

export function HelicopterOperationsCard({
  aircraft,
}: {
  aircraft: PublicCatalogueAircraft;
}) {
  if (!aircraft.helicopterOps) return null;
  const ops = aircraft.helicopterOps;

  return (
    <section
      aria-labelledby="helicopter-ops-heading"
      data-nav-theme="light"
      data-surface="light"
      className="surface-ivory border-b border-[var(--jc-line-light)] py-12 md:py-16"
    >
      <div className="jc-container space-y-6">
        <div className="max-w-[64ch]">
          <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
            Rotary-wing operational briefing
          </p>
          <h2
            id="helicopter-ops-heading"
            className="jc-display-section mt-1.5 m-0 text-[var(--jc-ink)]"
          >
            Transfers, boarding &amp; helipad considerations
          </h2>
          <p className="mt-2.5 mb-0 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
            {ops.engineSuitabilityNote}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--jc-studio-navy)]">
              <Compass aria-hidden="true" className="size-4 text-[var(--jc-studio-champagne)]" />
              <span>Typical transfers</span>
            </div>
            <ul className="mt-3 mb-0 list-disc space-y-2 pl-4 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
              {ops.transferModes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--jc-studio-navy)]">
              <DoorOpen aria-hidden="true" className="size-4 text-[var(--jc-studio-champagne)]" />
              <span>Access &amp; baggage</span>
            </div>
            <ul className="mt-3 mb-0 list-disc space-y-2 pl-4 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
              {ops.accessConsiderations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--jc-studio-navy)]">
              <MapPinned aria-hidden="true" className="size-4 text-[var(--jc-studio-champagne)]" />
              <span>Landing &amp; clearances</span>
            </div>
            <ul className="mt-3 mb-0 list-disc space-y-2 pl-4 text-[13.5px] leading-relaxed text-[var(--jc-muted)]">
              {ops.landingConsiderations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>

        <p className="m-0 flex items-start gap-2 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-4 py-3 text-[13px] text-[var(--jc-muted)]">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--jc-studio-champagne)]" />
          <span>
            Final landing feasibility, rotor clearance, and payload limits are confirmed in writing by the licensed NSOP helicopter operator before dispatch.
          </span>
        </p>
      </div>
    </section>
  );
}
