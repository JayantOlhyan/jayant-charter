"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import type { MediaAsset } from "@/content/schemas";
import { useLocalClock } from "@/lib/use-local-clock";
import { MediaPicture } from "@/components/media/MediaPicture";
import { cn } from "@/lib/utils";

interface TrustEditorialSplitProps {
  mediaById: Record<string, MediaAsset>;
}

const EXPERIENCE_ROWS = [
  {
    id: "first-contact",
    number: "01",
    title: "Tell Jayant about the trip",
    summary:
      "Your inquiry comes directly to Jayant. Only your name, international phone number, and contact permission are required to start a calm, direct conversation around your schedule.",
    detail:
      "No call queues, no automated instant-booking screens pretending to hold live aircraft availability.",
    mediaId: "cabin-editorial",
    mediaNote: "Illustrative sunlit cabin mood. Direct first contact from your very first message.",
  },
  {
    id: "feasibility",
    number: "02",
    title: "Feasibility checked first",
    summary:
      "Once route, dates, luggage, and venue details are clear and you confirm permission for onward sharing, aviation partners verify runway suitability, positioning, and helipad clearances.",
    detail:
      "Non-stop range under actual payload and helicopter landing permissions are checked leg by leg.",
    mediaId: "falcon-hero",
    mediaNote: "Illustrative Dassault Falcon 2000 Classic. Range and runway margins verified per leg.",
  },
  {
    id: "carrier-clarity",
    number: "03",
    title: "Clear operating authority",
    summary:
      "Before anything is confirmed or paid, you review written aircraft options clearly naming the contracting party and the licensed air carrier operating the flight.",
    detail:
      "Jayant Charter is an independent private aviation brokerage. We compare options across licensed operators.",
    mediaId: "group-charter-editorial",
    mediaNote: "Written quotes name the confirmed aircraft class and licensed operating carrier.",
  },
  {
    id: "discretion",
    number: "04",
    title: "Discretion & staged consent",
    summary:
      "Initial permission covers Jayant's callback only. Contact details are never automatically forwarded onward on form submission, and sensitive documents are never collected online.",
    detail:
      "Built for principals, family offices, executive assistants, and private event planners.",
    mediaId: "helicopter-editorial",
    mediaNote: "Illustrative arrival terrace. Built for private families, advisors, and wedding teams.",
  },
];

/**
 * Jesko step_20 synced Benefits/Advantages split:
 * - Spacious horizontal-rule expandable rows with rotating + icon
 * - Right-hand flush architectural frame with counter-parallax slide-up & de-zoom reveal (initBenefitsAccordion parity)
 * - Lower 3-column honest status strip with visitor local time (IP-aware / browser timezone)
 */
export function TrustEditorialSplit({ mediaById }: TrustEditorialSplitProps) {
  const [activeId, setActiveId] = useState<string>(EXPERIENCE_ROWS[0].id);
  const localClock = useLocalClock();
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const frameImgRef = useRef<HTMLImageElement>(null);
  const didMountRef = useRef(false);

  const activeRow =
    EXPERIENCE_ROWS.find((row) => row.id === activeId) || EXPERIENCE_ROWS[0];
  const activeMedia = mediaById[activeRow.mediaId] || mediaById["hawker-hero"];
  const isRender = activeMedia.type === "render";

  // Jesko exact counter-parallax slide-up + scale 1.32 -> 1 reveal on row switch
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const wrap = frameWrapRef.current;
    const img = frameImgRef.current;
    if (prefersReduced || !wrap || !img) return;

    let cancelled = false;
    import("gsap")
      .then(({ default: gsap }) => {
        if (cancelled) return;
        gsap.killTweensOf([wrap, img]);
        gsap.fromTo(
          wrap,
          { clipPath: "inset(100% 0 0 0)" },
          { clipPath: "inset(0% 0 0 0)", duration: 0.85, ease: "power3.out" }
        );
        gsap.fromTo(
          img,
          { scale: 1.32, yPercent: -12 },
          { scale: 1, yPercent: 0, duration: 0.9, ease: "power3.out" }
        );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeId]);

  return (
    <div>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:items-start lg:gap-16">
        {/* Left: Spacious horizontal-rule expandable rows */}
        <div className="border-t border-[var(--jc-line-light)]">
          {EXPERIENCE_ROWS.map((row) => {
            const isOpen = row.id === activeId;
            const rowMedia = mediaById[row.mediaId] || activeMedia;
            const rowIsRender = rowMedia.type === "render";
            return (
              <div
                key={row.id}
                className="border-b border-[var(--jc-line-light)]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`trust-panel-${row.id}`}
                  onClick={() => setActiveId(row.id)}
                  className="flex min-h-[76px] w-full items-center justify-between gap-4 py-6 text-left cursor-pointer"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
                      {row.number}
                    </span>
                    <span
                      className={cn(
                        "jc-display-title transition-colors",
                        isOpen
                          ? "text-[var(--jc-ink)]"
                          : "text-[var(--jc-muted)] hover:text-[var(--jc-ink)]"
                      )}
                    >
                      {row.title}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--jc-line-strong)] text-[var(--jc-ink)] transition-transform duration-300",
                      isOpen && "rotate-45"
                    )}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>

                <div
                  id={`trust-panel-${row.id}`}
                  data-trust-panel="true"
                  hidden={!isOpen}
                  className="pb-7 pl-0 sm:pl-10"
                >
                  <p className="m-0 max-w-[50ch] text-[15px] leading-relaxed text-[var(--jc-ink)] sm:text-[16px]">
                    {row.summary}
                  </p>
                  <p className="mt-3 mb-0 max-w-[50ch] text-[14px] leading-relaxed text-[var(--jc-muted)] sm:text-[15px]">
                    {row.detail}
                  </p>

                  {/* Mobile inline image & noscript progressive enhancement per row */}
                  <div className="mt-5 overflow-hidden bg-[var(--jc-stone)] lg:hidden">
                    <div
                      className={cn(
                        "flex aspect-[4/3] w-full items-center justify-center overflow-hidden",
                        rowIsRender ? "bg-[var(--jc-stone)] p-6" : "bg-[var(--jc-teal-deep)]"
                      )}
                    >
                      <MediaPicture
                        src={rowMedia.path}
                        sizes="(max-width: 1023px) 92vw, 680px"
                        alt={rowMedia.alt}
                        width={rowMedia.width}
                        height={rowMedia.height}
                        loading="lazy"
                        decoding="async"
                        className={cn(
                          rowIsRender
                            ? "jc-aircraft-shadow-light max-h-full w-full object-contain"
                            : "h-full w-full object-cover"
                        )}
                      />
                    </div>
                    <p className="m-0 border-t border-[var(--jc-line-light)] bg-[var(--jc-ivory)] py-3 text-[12px] text-[var(--jc-muted)]">
                      {row.mediaNote}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Desktop flush Jesko counter-parallax editorial visual frame */}
        <div className="hidden overflow-hidden bg-[var(--jc-stone)] lg:block">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--jc-stone)]">
            <div
              ref={frameWrapRef}
              className={cn(
                "flex h-full w-full items-center justify-center overflow-hidden will-change-transform",
                isRender ? "bg-[var(--jc-stone)] p-8 sm:p-12" : "bg-[var(--jc-teal-deep)]"
              )}
            >
              <MediaPicture
                imgRef={frameImgRef}
                key={activeRow.id}
                src={activeMedia.path}
                sizes="680px"
                alt={activeMedia.alt}
                width={activeMedia.width}
                height={activeMedia.height}
                loading="lazy"
                decoding="async"
                className={cn(
                  "will-change-transform",
                  isRender
                    ? "jc-aircraft-shadow-light max-h-full w-full object-contain"
                    : "h-full w-full object-cover"
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[var(--jc-line-light)] bg-[var(--jc-ivory)] py-4 text-[13px] text-[var(--jc-muted)]">
            <span className="font-semibold text-[var(--jc-ink)] tabular-nums">
              {activeRow.number}
            </span>
            <span className="flex-1">{activeRow.mediaNote}</span>
          </div>
        </div>
      </div>

      {/* Jesko step_22 honest lower architectural strip (balanced mobile stack -> 3-col desktop) */}
      <div className="mt-12 grid grid-cols-1 gap-5 border-t border-[var(--jc-line-light)] pt-7 sm:mt-16 sm:grid-cols-3 sm:gap-6 lg:mt-20">
        <div className="flex items-start justify-between gap-4 sm:block">
          <div>
            <p className="m-0 text-[12px] font-medium text-[var(--jc-muted)]">
              Inquiry desk
            </p>
            <p className="mt-1 m-0 text-[15px] font-semibold text-[var(--jc-ink)]">
              Founder-led, direct first contact
            </p>
          </div>
          <div className="shrink-0 text-right sm:hidden">
            <p className="m-0 text-[12px] font-medium text-[var(--jc-muted)]">
              Local ({localClock.zoneLabel})
            </p>
            <p className="jc-display-title mt-0.5 m-0 text-[var(--jc-ink)] tabular-nums">
              {localClock.time}
            </p>
          </div>
        </div>

        <div>
          <p className="m-0 text-[12px] font-medium text-[var(--jc-muted)]">
            Active focus markets
          </p>
          <p className="mt-1 m-0 text-[14.5px] font-semibold text-[var(--jc-ink)] sm:text-[15px]">
            Delhi NCR, Mumbai, Rajasthan, Goa &amp; international
          </p>
        </div>

        <div className="hidden text-right sm:block">
          <p className="m-0 text-[12px] font-medium text-[var(--jc-muted)]">
            Local time ({localClock.zoneLabel})
          </p>
          <p className="jc-display-title mt-0.5 m-0 text-[var(--jc-ink)] tabular-nums">
            {localClock.time}
          </p>
        </div>
      </div>
    </div>
  );
}
