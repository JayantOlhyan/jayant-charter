"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Box,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  FileDown,
  Luggage,
  MessageCircle,
  MinusCircle,
  Plane,
  Scale,
  Sparkles,
} from "lucide-react";
import type { SiteSettings } from "@/content/schemas";
import {
  getVerifiedExteriorHeroPhoto,
  type PublicCatalogueAircraft,
} from "@/lib/aircraft-catalogue";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { MediaPicture } from "@/components/media/MediaPicture";
import { Badge } from "@/components/ui/badge";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { useFleetShortlist } from "./FleetShortlistProvider";
import { useConcierge } from "@/features/concierge/ConciergeProvider";
import { LocalRangeMap } from "./LocalRangeMap";
import { WhatsAppHandoffDialog } from "./WhatsAppHandoffDialog";
import type { CutawayFocus, StudioSceneId } from "./AircraftThreeStage";
import { cn } from "@/lib/utils";

const AircraftThreeStage = dynamic(
  () => import("./AircraftThreeStage").then((m) => m.AircraftThreeStage),
  { ssr: false }
);

const STUDIO_STAGES: Array<{
  id: StudioSceneId;
  step: string;
  label: string;
  shortLabel: string;
}> = [
  { id: "exterior", step: "1", label: "Exterior 3/4", shortLabel: "Exterior" },
  { id: "profile", step: "2", label: "Side view", shortLabel: "Side" },
  { id: "cutaway", step: "3", label: "Cabin cutaway", shortLabel: "Cutaway" },
  { id: "flight", step: "4", label: "Flight & range", shortLabel: "Range" },
  { id: "reassembly", step: "5", label: "Reassembly", shortLabel: "Reassemble" },
];

export interface AircraftSceneEventDetail {
  scene: StudioSceneId;
  focus?: CutawayFocus;
}

interface AircraftStudioExperienceProps {
  aircraft: PublicCatalogueAircraft;
  settings: SiteSettings;
}

// Only the optional deep-link listener depends on client search params.
// Keep the heading, breadcrumbs and aircraft reference text in the static HTML.
function SceneQuery({ activate }: {
  activate: (scene: StudioSceneId, focus?: CutawayFocus) => void;
}) {
  const params = useSearchParams();
  useEffect(() => {
    const scene = STUDIO_STAGES.find(stage => stage.id === params.get("scene"));
    const focus = params.get("focus");
    if (scene) activate(scene.id,
      focus === "seating" || focus === "baggage" || focus === "amenities" ? focus : undefined
    );
  }, [params, activate]);
  return null;
}

export function AircraftStudioExperience({
  aircraft,
  settings,
}: AircraftStudioExperienceProps) {
  const { openDrawer } = useCallbackDrawer();
  const {
    isShortlisted,
    toggleShortlist,
    shortlistSlugs,
    setCompareOpen,
  } = useFleetShortlist();
  const { openConcierge } = useConcierge();

  const studioSectionRef = useRef<HTMLElement>(null);
  const stageFrameRef = useRef<HTMLDivElement>(null);

  const [activeScene, setActiveScene] = useState<StudioSceneId>("exterior");
  const [cutawayFocus, setCutawayFocus] = useState<CutawayFocus>("seating");
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(
    aircraft.seats[0]?.id ?? null
  );
  const [manualLock, setManualLock] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const [inViewport, setInViewport] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userForced3D, setUserForced3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const [copiedLink, setCopiedLink] = useState(false);
  const [shareFallbackUrl, setShareFallbackUrl] = useState<string | null>(null);
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [showStickyDock, setShowStickyDock] = useState(false);

  const shortlisted = isShortlisted(aircraft.slug);
  const heroPhoto = getVerifiedExteriorHeroPhoto(aircraft);

  // Detect reduced motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Lazy-load 3D stage only when visible in viewport
  useEffect(() => {
    const el = stageFrameRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: "160px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const activateScene = useCallback(
    (scene: StudioSceneId, focus?: CutawayFocus, lockManual = true) => {
      if (lockManual) setManualLock(true);
      setActiveScene(scene);
      if (focus) setCutawayFocus(focus);
    },
    []
  );

  // Listen for live Concierge scene commands on this detail page
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<AircraftSceneEventDetail>).detail;
      if (!detail?.scene) return;
      activateScene(detail.scene, detail.focus, true);
      studioSectionRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    };
    window.addEventListener("jc:aircraft-scene", handler);
    return () => window.removeEventListener("jc:aircraft-scene", handler);
  }, [activateScene, reducedMotion]);

  // Reversible scroll choreography + sticky availability bar visibility
  useEffect(() => {
    let raf = 0;
    const updateOnScroll = () => {
      raf = 0;
      const y = window.scrollY;
      setShowStickyDock(y > 320);

      if (reducedMotion || manualLock) return;
      const section = studioSectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const totalTravel = Math.max(320, rect.height - window.innerHeight * 0.85);
      const raw = Math.min(1, Math.max(0, -rect.top / totalTravel));
      setScrollProgress(raw);

      if (raw < 0.16) setActiveScene("exterior");
      else if (raw < 0.36) setActiveScene("profile");
      else if (raw < 0.6) setActiveScene("cutaway");
      else if (raw < 0.82) setActiveScene("flight");
      else setActiveScene("reassembly");
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateOnScroll);
    };

    updateOnScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [manualLock, reducedMotion]);

  // Keyboard shortcuts (1-5) for stage switching
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < STUDIO_STAGES.length) {
        const stage = STUDIO_STAGES[idx]!;
        activateScene(stage.id, undefined, true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activateScene]);

  const shouldRenderWebGL =
    settings.featureFlags.enableLive3D &&
    inViewport &&
    !webglFailed &&
    (!reducedMotion || userForced3D);

  const selectedSeat = useMemo(
    () =>
      aircraft.seats.find((s) => s.id === selectedSeatId) ??
      aircraft.seats[0] ??
      null,
    [aircraft.seats, selectedSeatId]
  );

  const handleShareCanonical = async () => {
    const canonical = `${window.location.origin}/fleet/${aircraft.slug}`;
    try {
      await navigator.clipboard.writeText(canonical);
      setCopiedLink(true);
      setShareFallbackUrl(null);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setShareFallbackUrl(canonical);
    }
  };

  const handleStageKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const nextIdx =
      e.key === "ArrowRight"
        ? (idx + 1) % STUDIO_STAGES.length
        : (idx - 1 + STUDIO_STAGES.length) % STUDIO_STAGES.length;
    const nextStage = STUDIO_STAGES[nextIdx]!;
    activateScene(nextStage.id, undefined, true);
    const nextBtn = document.getElementById(`studio-stage-tab-${nextStage.id}`);
    nextBtn?.focus();
  };

  const openAvailabilityDrawer = () => {
    openDrawer({
      service: aircraft.inquiryServiceKey,
      aircraftId: aircraft.id,
      topic: `${aircraft.displayTitle} Availability Check`,
      passengers: Math.min(4, aircraft.seating.maxSeatsNumeric),
    });
  };

  return (
    <>
      <Suspense fallback={null}>
        <SceneQuery activate={activateScene} />
      </Suspense>
      <section
        id="aircraft-studio"
        ref={studioSectionRef}
        data-nav-theme="light"
        data-surface="light"
        style={{ background: "var(--jc-studio-floor-grad)" }}
        className={cn(
          "relative border-b border-[var(--jc-line-light)] pt-5 pb-12 sm:pt-7 sm:pb-16",
          !reducedMotion && !manualLock && "lg:min-h-[210svh]"
        )}
      >
        <div
          className={cn(
            "jc-container space-y-5",
            !reducedMotion &&
              !manualLock &&
              "lg:sticky lg:top-[calc(var(--header-height)+12px)]"
          )}
        >
          {/* Top Breadcrumbs & Status Badges */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              surface="light"
              items={[
                { label: "Home", href: "/" },
                { label: "Fleet & safety", href: "/fleet" },
                { label: aircraft.displayTitle },
              ]}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-[var(--jc-studio-champagne)]/60 bg-[var(--jc-paper)] text-[12px] font-medium text-[var(--jc-studio-navy)]"
              >
                {aircraft.classification}
              </Badge>
              <Badge
                variant="outline"
                className="border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[11.5px] font-medium text-[var(--jc-muted)]"
              >
                Illustrative reference · No 360° tour
              </Badge>
            </div>
          </div>

          {/* Ivory Studio Stage with Huge Midnight-Navy Backdrop Title */}
          <div className="relative overflow-hidden rounded-[6px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-4 pt-6 pb-5 shadow-[var(--jc-card-shadow)] sm:px-8 sm:pt-8 sm:pb-7">
            {/* Subtle champagne top accent line */}
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-[2px] w-16 rounded-full bg-[var(--jc-studio-champagne)]"
            />

            {/* Header copy */}
            <div className="relative z-10 mx-auto max-w-[66ch] text-center">
              <p className="m-0 text-[12.5px] font-semibold tracking-normal text-[var(--jc-studio-champagne)]">
                {aircraft.manufacturer} · Catalogue {aircraft.catalogNumber}
              </p>
              <h1 className="jc-display-hero mt-1.5 m-0 text-[var(--jc-studio-navy)]">
                {aircraft.displayTitle}
              </h1>
              <p
                data-speakable="true"
                className="mx-auto mt-2.5 mb-0 max-w-[56ch] text-[14.5px] leading-relaxed text-[var(--jc-muted)] sm:text-[15.5px]"
              >
                {aircraft.summary}
              </p>
            </div>

            {/* Layered Studio Visual Canvas: Huge Navy Model Name Behind Foreground Aircraft */}
            <div
              ref={stageFrameRef}
              className="relative mt-4 flex min-h-[290px] w-full items-center justify-center sm:min-h-[380px] lg:min-h-[430px]"
            >
              {/* Huge Midnight Navy Model Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center"
              >
                <span
                  className="jc-wordmark block leading-[0.86] text-[var(--jc-studio-navy-backdrop)]"
                  style={{
                    fontSize: "clamp(2.5rem, 9.5vw, 8.2rem)",
                    letterSpacing: "-0.055em",
                  }}
                >
                  {aircraft.backdropTitle}
                </span>
              </div>

              {/* Soft Ground Contact Shadow */}
              <div
                aria-hidden="true"
                style={{ background: "var(--jc-studio-shadow)" }}
                className="pointer-events-none absolute bottom-4 left-1/2 h-9 w-[72%] max-w-[540px] -translate-x-1/2 rounded-full"
              />

              {/* Interactive 3D Stage OR Lightweight Static Fallback */}
              {shouldRenderWebGL ? (
                <div className="relative z-10 h-[280px] w-full sm:h-[370px] lg:h-[420px]">
                  <AircraftThreeStage
                    aircraft={aircraft}
                    activeScene={activeScene}
                    progress={scrollProgress}
                    selectedSeatId={selectedSeatId}
                    cutawayFocus={cutawayFocus}
                    reducedMotion={reducedMotion}
                    onSelectSeat={(seatId) => {
                      setSelectedSeatId(seatId);
                      setCutawayFocus("seating");
                    }}
                    onSelectBaggage={() => setCutawayFocus("baggage")}
                    onFallbackRequired={() => setWebglFailed(true)}
                  />
                </div>
              ) : (
                <div
                  data-testid="aircraft-static-fallback"
                  className="relative z-10 flex w-full flex-col items-center justify-center py-3"
                >
                  {activeScene === "cutaway" ? (
                    /* Lightweight Static Interactive Cutaway Schematic */
                    <div className="w-full max-w-[660px] rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)]/95 p-4">
                      <p className="m-0 text-[12px] font-semibold text-[var(--jc-studio-navy)]">
                        Illustrative cabin schematic (static view)
                      </p>
                      <svg
                        viewBox="0 0 100 36"
                        role="img"
                        aria-label={`Illustrative cabin schematic for ${aircraft.displayTitle}`}
                        className="mt-2 h-auto w-full"
                      >
                        <rect
                          x="6"
                          y="5"
                          width="88"
                          height="26"
                          rx="11"
                          fill="#fffcf7"
                          stroke="#101c2c"
                          strokeWidth="0.9"
                        />
                        <rect
                          x="73"
                          y="9"
                          width="16"
                          height="18"
                          rx="3"
                          fill={cutawayFocus === "baggage" ? "#b29564" : "#e6ddd0"}
                          stroke="#101c2c"
                          strokeWidth="0.6"
                          className="cursor-pointer"
                          onClick={() => setCutawayFocus("baggage")}
                        />
                        <text
                          x="81"
                          y="19"
                          textAnchor="middle"
                          fontSize="3.2"
                          fill="#101c2c"
                          fontWeight="600"
                        >
                          BAG
                        </text>
                        {aircraft.seats.map((seat) => {
                          const isSel = seat.id === selectedSeat?.id;
                          return (
                            <g
                              key={seat.id}
                              transform={`translate(${seat.layoutX}, ${seat.layoutY * 0.34})`}
                              className="cursor-pointer"
                              onClick={() => {
                                setSelectedSeatId(seat.id);
                                setCutawayFocus("seating");
                              }}
                            >
                              <rect
                                x="-3.4"
                                y="-3.2"
                                width="6.8"
                                height="6.4"
                                rx="1.4"
                                fill={isSel ? "#b29564" : "#f3ece0"}
                                stroke="#101c2c"
                                strokeWidth={isSel ? "0.8" : "0.5"}
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  ) : heroPhoto ? (
                    <div className="relative mx-auto w-full max-w-[680px] overflow-hidden rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)]">
                      <MediaPicture
                        src={heroPhoto.url}
                        alt={heroPhoto.alt}
                        width={heroPhoto.width ?? 1400}
                        height={heroPhoto.height ?? 900}
                        loading="eager"
                        decoding="async"
                        sizes="(max-width: 767px) 92vw, 680px"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="mx-auto flex aspect-[16/9] w-full max-w-[680px] flex-col items-center justify-center rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)]/95 px-6 text-center">
                      <span
                        aria-hidden="true"
                        className="mb-3 h-[2px] w-12 rounded-full bg-[var(--jc-studio-champagne)]"
                      />
                      <p className="m-0 font-serif text-[22px] text-[var(--jc-studio-navy)]">
                        {aircraft.displayTitle}
                      </p>
                      <p className="mt-1.5 mb-0 text-[13px] text-[var(--jc-muted)]">
                        {aircraft.classification} · Dedicated 3D exterior study available in WebGL view; verified commercial exterior photo pending.
                      </p>
                    </div>
                  )}

                  {reducedMotion && !userForced3D && !webglFailed && (
                    <button
                      type="button"
                      onClick={() => setUserForced3D(true)}
                      className="jc-btn-outline-dark mt-3 !min-h-10 !px-3.5 !text-[12.5px]"
                    >
                      <Box aria-hidden="true" className="size-3.5" />
                      <span>Enable interactive 3D view</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Honest 3D Approximation Note */}
            <p className="mt-2 mb-0 text-center text-[12px] text-[var(--jc-muted)]">
              {aircraft.assets3d.approximationLabel}
            </p>

            {/* Stage Choreography Shortcut Tabs (Keys 1-5) */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <div
                role="tablist"
                aria-label="Aircraft studio inspection stages"
                className="jc-tablist-scroll gap-1.5 rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-1"
              >
                {STUDIO_STAGES.map((stage, idx) => {
                  const active = activeScene === stage.id;
                  return (
                    <button
                      key={stage.id}
                      id={`studio-stage-tab-${stage.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => activateScene(stage.id, undefined, true)}
                      onKeyDown={(e) => handleStageKeyDown(e, idx)}
                      className={cn(
                        "min-h-10 rounded-full px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                        active
                          ? "bg-[var(--jc-studio-navy)] text-[var(--jc-ivory)]"
                          : "text-[var(--jc-ink)] hover:bg-[var(--jc-paper)]"
                      )}
                    >
                      <span className="mr-1 text-[11px] opacity-75">{stage.step}.</span>
                      <span className="hidden sm:inline">{stage.label}</span>
                      <span className="sm:hidden">{stage.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {manualLock && !reducedMotion && (
                <button
                  type="button"
                  onClick={() => setManualLock(false)}
                  className="min-h-10 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3 text-[12px] font-medium text-[var(--jc-muted)] hover:text-[var(--jc-ink)] cursor-pointer"
                >
                  Resume scroll sync
                </button>
              )}
            </div>

            {/* Contextual Stage Inspector: Cutaway (Seats/Baggage/Amenities) OR Flight Range Map */}
            {activeScene === "cutaway" && (
              <div
                data-testid="studio-cutaway-panel"
                className="mt-5 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jc-line-light)] pb-3">
                  <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Cutaway inspection focus">
                    {(
                      [
                        { id: "seating", label: "Selectable seats", icon: Plane },
                        { id: "baggage", label: "Baggage bay", icon: Luggage },
                        { id: "amenities", label: "Amenities", icon: Sparkles },
                      ] as const
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = cutawayFocus === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCutawayFocus(tab.id)}
                          className={cn(
                            "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium cursor-pointer transition-colors",
                            active
                              ? "border-[var(--jc-studio-navy)] bg-[var(--jc-studio-navy)] text-[var(--jc-ivory)]"
                              : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)]"
                          )}
                        >
                          <Icon aria-hidden="true" className="size-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[12px] text-[var(--jc-muted)]">
                    Illustrative cabin layout · {aircraft.seating.sellablePassengerRange}
                  </span>
                </div>

                {cutawayFocus === "seating" && (
                  <div className="mt-4 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {aircraft.seats.map((seat) => {
                        const isSel = seat.id === selectedSeat?.id;
                        return (
                          <button
                            key={seat.id}
                            type="button"
                            aria-pressed={isSel}
                            onClick={() => setSelectedSeatId(seat.id)}
                            className={cn(
                              "min-h-9 rounded-[3px] border px-2.5 text-[12px] font-medium cursor-pointer transition-colors",
                              isSel
                                ? "border-[var(--jc-studio-champagne)] bg-[var(--jc-studio-navy)] text-[var(--jc-ivory)]"
                                : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-studio-navy)]"
                            )}
                          >
                            {seat.label}
                          </button>
                        );
                      })}
                    </div>
                    {selectedSeat && (
                      <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3.5 text-[13.5px]">
                        <p className="m-0 font-semibold text-[var(--jc-studio-navy)]">
                          {selectedSeat.label} · {selectedSeat.zone} (Illustrative)
                        </p>
                        <p className="mt-1 mb-0 text-[var(--jc-muted)]">
                          {selectedSeat.detail}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {cutawayFocus === "baggage" && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3.5">
                      <p className="m-0 text-[12px] text-[var(--jc-muted)]">Hold volume</p>
                      <p className="mt-1 m-0 font-serif text-[19px] text-[var(--jc-ink)] tabular-nums">
                        {aircraft.baggage.volumeLabelMetric}
                      </p>
                      <p className="mt-0.5 m-0 text-[12px] text-[var(--jc-muted)]">
                        {aircraft.baggage.volumeLabelImperial}
                      </p>
                    </div>
                    <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3.5">
                      <p className="m-0 text-[12px] text-[var(--jc-muted)]">Weight allowance</p>
                      <p className="mt-1 m-0 font-serif text-[19px] text-[var(--jc-ink)]">
                        {aircraft.baggage.weightLimitLabel}
                      </p>
                      <p className="mt-0.5 m-0 text-[12px] text-[var(--jc-muted)]">
                        {aircraft.baggage.inFlightAccessible
                          ? "In-flight accessible"
                          : "External compartment"}
                      </p>
                    </div>
                    <div className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3.5">
                      <p className="m-0 text-[12px] text-[var(--jc-muted)]">Practical guide</p>
                      <p className="mt-1 m-0 text-[13px] leading-snug text-[var(--jc-ink)]">
                        {aircraft.baggage.practicalGuide}
                      </p>
                    </div>
                  </div>
                )}

                {cutawayFocus === "amenities" && (
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {aircraft.amenities.map((am) => (
                      <div
                        key={am.key}
                        className="rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[var(--jc-ink)]">
                            {am.label}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--jc-muted)]">
                            {am.status === "included" ? (
                              <CheckCircle2 aria-hidden="true" className="size-3.5 text-[var(--jc-success)]" />
                            ) : am.status === "optional" ? (
                              <AlertTriangle aria-hidden="true" className="size-3.5 text-[var(--jc-studio-champagne)]" />
                            ) : (
                              <MinusCircle aria-hidden="true" className="size-3.5" />
                            )}
                            {am.status === "included"
                              ? "Included"
                              : am.status === "optional"
                                ? "Optional"
                                : "Not fitted"}
                          </span>
                        </div>
                        <p className="mt-1 mb-0 text-[12.5px] leading-snug text-[var(--jc-muted)]">
                          {am.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeScene === "flight" && (
              <div data-testid="studio-flight-map-panel" className="mt-5">
                <LocalRangeMap aircraft={aircraft} />
              </div>
            )}
          </div>

          {/* Readable Specs Strip */}
          <dl className="grid grid-cols-2 gap-3 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-4 sm:grid-cols-5 sm:gap-4 sm:p-5 tabular-nums">
            <div>
              <dt className="text-[12px] text-[var(--jc-muted)]">Typical seats (per aircraft)</dt>
              <dd className="mt-1 m-0 font-serif text-[18px] text-[var(--jc-ink)]">
                {aircraft.seating.sellablePassengerRange}
              </dd>
              <p className="mt-0.5 mb-0 text-[11px] text-[var(--jc-muted)]">
                We check aircraft availability for your route and date.
              </p>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--jc-muted)]">Cabin height</dt>
              <dd className="mt-1 m-0 font-serif text-[18px] text-[var(--jc-ink)]">
                {aircraft.cabin.heightLabelMetric}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--jc-muted)]">Max range</dt>
              <dd className="mt-1 m-0 font-serif text-[18px] text-[var(--jc-ink)]">
                {aircraft.performance.rangeLabelMetric}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--jc-muted)]">Cruise speed</dt>
              <dd className="mt-1 m-0 font-serif text-[18px] text-[var(--jc-ink)]">
                {aircraft.performance.cruiseSpeedLabel}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[12px] text-[var(--jc-muted)]">Baggage hold</dt>
              <dd className="mt-1 m-0 font-serif text-[18px] text-[var(--jc-ink)]">
                {aircraft.baggage.volumeLabelMetric}
              </dd>
            </div>
          </dl>

          {/* Primary Actions: Check availability, Shortlist/Compare, Share, PDF, WhatsApp, Concierge */}
          <div className="jc-no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openAvailabilityDrawer}
              className="jc-btn-teal"
            >
              <span>Check availability</span>
            </button>

            <button
              type="button"
              aria-pressed={shortlisted}
              onClick={() => toggleShortlist(aircraft.slug)}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-medium transition-colors cursor-pointer",
                shortlisted
                  ? "border-[var(--jc-studio-navy)] bg-[var(--jc-studio-navy)] text-[var(--jc-ivory)]"
                  : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-studio-navy)]"
              )}
            >
              {shortlisted ? (
                <Check aria-hidden="true" className="size-4 text-[var(--jc-studio-champagne)]" />
              ) : (
                <Scale aria-hidden="true" className="size-4" />
              )}
              <span>
                {shortlisted
                  ? `Shortlisted (${shortlistSlugs.length}/3)`
                  : `Shortlist (${shortlistSlugs.length}/3)`}
              </span>
            </button>

            {shortlistSlugs.length >= 2 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="jc-btn-outline-dark !min-h-11 !px-4 !text-[13.5px]"
              >
                <span>Compare {shortlistSlugs.length}</span>
              </button>
            )}

            <a
              href={aircraft.pdfDownloadUrl}
              download={`jayant-charter-${aircraft.slug}-dossier.pdf`}
              className="jc-btn-outline-dark !min-h-11 !px-4 !text-[13.5px]"
            >
              <FileDown aria-hidden="true" className="size-4" />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={handleShareCanonical}
              className="jc-btn-outline-dark !min-h-11 !px-4 !text-[13.5px]"
            >
              {copiedLink ? (
                <>
                  <Check aria-hidden="true" className="size-4 text-[var(--jc-success)]" />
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
              onClick={() => setWhatsAppOpen(true)}
              className="jc-btn-outline-dark !min-h-11 !px-4 !text-[13.5px]"
            >
              <MessageCircle aria-hidden="true" className="size-4" />
              <span>WhatsApp brief</span>
            </button>

            <button
              type="button"
              onClick={() => openConcierge({ aircraftSlug: aircraft.slug })}
              className="jc-btn-outline-dark !min-h-11 !px-4 !text-[13.5px]"
            >
              <Compass aria-hidden="true" className="size-4 text-[var(--jc-studio-champagne)]" />
              <span>Ask Concierge</span>
            </button>
          </div>

          {shareFallbackUrl && (
            <div className="rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] p-3 text-[12.5px]">
              <p className="m-0 font-medium text-[var(--jc-ink)]">
                Copy canonical aircraft link:
              </p>
              <input
                type="text"
                readOnly
                value={shareFallbackUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Canonical aircraft link"
                className="jc-field mt-1.5 w-full px-3 py-1.5 text-[13px]"
              />
            </div>
          )}

          {aircraft.statusBannerText && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-[4px] border border-[var(--jc-studio-champagne)]/60 bg-[var(--jc-paper)] p-3.5 text-[13px] text-[var(--jc-muted)]"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-[var(--jc-studio-champagne)]"
              />
              <span>{aircraft.statusBannerText}</span>
            </div>
          )}
        </div>
      </section>

      <WhatsAppHandoffDialog
        open={whatsAppOpen}
        onOpenChange={setWhatsAppOpen}
        aircraft={aircraft}
        whatsappChannelUrl={settings.channels.whatsappUrl}
      />

      {/* Sticky Bottom Availability Bar */}
      {showStickyDock && (
        <div
          data-testid="sticky-availability-bar"
          className="jc-no-print jc-safe-bottom-bar fixed inset-x-0 bottom-0 z-40 border-t border-[var(--jc-line-light)] bg-[var(--jc-ivory)]/95 py-2.5 backdrop-blur-md"
        >
          <div className="jc-container flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="m-0 truncate font-serif text-[15px] font-medium text-[var(--jc-studio-navy)]">
                {aircraft.displayTitle}
              </p>
              <p className="m-0 hidden text-[12px] text-[var(--jc-muted)] sm:block tabular-nums">
                {aircraft.seating.sellablePassengerRange} · {aircraft.performance.rangeLabelMetric}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openConcierge({ aircraftSlug: aircraft.slug })}
                aria-label="Ask Jayant Concierge"
                className="jc-btn-outline-dark !min-h-10 !px-3 !text-[12.5px]"
              >
                <Compass aria-hidden="true" className="size-3.5 text-[var(--jc-studio-champagne)]" />
                <span className="hidden sm:inline">Concierge</span>
              </button>
              <span className="hidden sm:inline-flex">
                <a
                  href={aircraft.pdfDownloadUrl}
                  download={`jayant-charter-${aircraft.slug}-dossier.pdf`}
                  aria-label={`Download PDF for ${aircraft.displayTitle}`}
                  className="jc-btn-outline-dark !min-h-10 !px-3 !text-[12.5px]"
                >
                  <FileDown aria-hidden="true" className="size-3.5" />
                  <span>PDF</span>
                </a>
              </span>
              <button
                type="button"
                onClick={openAvailabilityDrawer}
                className="jc-btn-teal !min-h-10 !px-4 !text-[13px]"
              >
                Check availability
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
