"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { MediaPicture } from "@/components/media/MediaPicture";
import type { MediaAsset } from "@/content/schemas";

type GsapCore = typeof import("gsap").default;
type GsapTimeline = ReturnType<GsapCore["timeline"]>;
type GsapContext = ReturnType<GsapCore["context"]>;

interface JeskoOpeningHeroProps {
  skyDaylight: MediaAsset;
  cloudsMarquee: MediaAsset;
  cabinWindowPhoto: MediaAsset;
  windowShadePhoto: MediaAsset;
  brandName: string;
}

const ALTIMETER_TICKS = [
  4500, 4000, 3500, 3000, 2500, 2000, 1500, 1000, 500, 0,
];

/**
 * Multi-aspect-ratio photographic cabin-window opening experience tuned for phones (360-430px),
 * tablets (768x1024), laptops (1280x720 / 1440x900), and ultrawide (2560x1080):
 * 1. Snappy symmetric aviation altimeter intro climb (0 -> FL410, ~0.6s once per session, non-blocking).
 * 2. Real photographed espresso-suede cabin bulkhead + sculpted 2-step bezel seamlessly extended via
 *    matching #17120d suede surround so the full oval bezel frames cleanly on every aspect ratio.
 * 3. Real photographed woven pleated cabin blind with interactive handle tug + mouse-parallax depth.
 * 4. Smooth scroll-scrubbed zoom-through on mobile, tablet, AND desktop (auto-disabled under reduced motion).
 */
export function JeskoOpeningHero({
  skyDaylight,
  cloudsMarquee,
  cabinWindowPhoto,
  windowShadePhoto,
  brandName,
}: JeskoOpeningHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const preloaderRef = useRef<HTMLDivElement>(null);
  const introLogoRef = useRef<HTMLDivElement>(null);
  const leftScaleRef = useRef<HTMLDivElement>(null);
  const rightScaleRef = useRef<HTMLDivElement>(null);
  const flReadoutRef = useRef<HTMLSpanElement>(null);

  const windowZoomRef = useRef<HTMLDivElement>(null);
  const windowParallaxRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLImageElement>(null);
  const glassSheenRef = useRef<HTMLDivElement>(null);
  const skyParallaxRef = useRef<HTMLDivElement>(null);
  const skyLayerRef = useRef<HTMLDivElement>(null);
  const cabinDimRef = useRef<HTMLDivElement>(null);
  const leftCopyRef = useRef<HTMLDivElement>(null);
  const rightCopyRef = useRef<HTMLDivElement>(null);
  const bottomLeftRef = useRef<HTMLDivElement>(null);
  const bottomRightRef = useRef<HTMLDivElement>(null);
  const centerWordmarkRef = useRef<HTMLDivElement>(null);

  const [usePinnedZoom, setUsePinnedZoom] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [showAltimeter, setShowAltimeter] = useState(false);
  const [shadePeeking, setShadePeeking] = useState(false);

  // Enable smooth scroll zoom-through across ALL viewports (mobile, tablet, desktop) unless reduced motion is requested
  useEffect(() => {
    const syncViewport = () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      setUsePinnedZoom(!prefersReduced);
      setIsDesktop(window.matchMedia("(min-width: 1024px)").matches);
    };
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  // Respect jc_intro_seen across soft navigation + handle manual Replay
  useEffect(() => {
    const shadeEl = shadeRef.current;
    const dimEl = cabinDimRef.current;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem("jc_intro_seen") === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      if (shadeEl) {
        shadeEl.style.animation = "none";
        shadeEl.style.transform = "translateY(-73%)";
      }
      if (dimEl) dimEl.style.opacity = "0";
    } else {
      try {
        window.sessionStorage.setItem("jc_intro_seen", "1");
      } catch {
        // ignore private-mode storage errors
      }
    }

    let cancelled = false;
    let rafId: number | null = null;
    let preTl: GsapTimeline | null = null;
    let shadeTl: GsapTimeline | null = null;

    const cleanupTimelines = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      preTl?.kill();
      preTl = null;
      shadeTl?.kill();
      shadeTl = null;
    };

    const startShadeTimeline = (
      gsap: GsapCore,
      delaySec: number,
      startYPercent = -24,
      withDimLift = false
    ) => {
      const tl = gsap.timeline({ delay: delaySec });
      if (shadeEl) {
        shadeEl.style.animation = "none";
        tl.fromTo(
          shadeEl,
          { yPercent: startYPercent },
          { yPercent: -73, duration: 0.85, ease: "power3.inOut" },
          0
        );
      }
      if (dimEl && withDimLift) {
        tl.fromTo(
          dimEl,
          { opacity: 0.42 },
          { opacity: 0, duration: 0.85, ease: "power2.out" },
          0.04
        );
      }
      if (glassSheenRef.current) {
        tl.fromTo(
          glassSheenRef.current,
          { xPercent: -90, opacity: 0 },
          {
            xPercent: 110,
            opacity: 0.34,
            duration: 1.05,
            ease: "power2.inOut",
          },
          0.2
        ).to(glassSheenRef.current, { opacity: 0, duration: 0.3 }, 0.95);
      }
      return tl;
    };

    const runIntroSequence = async (isManualReplay = false) => {
      cleanupTimelines();
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced && !isManualReplay) {
        setShowAltimeter(false);
        if (shadeEl) {
          shadeEl.style.animation = "none";
          shadeEl.style.transform = "translateY(-73%)";
        }
        if (dimEl) dimEl.style.opacity = "0";
        return;
      }

      const { default: gsap } = await import("gsap");
      if (cancelled) return;

      setShowAltimeter(true);
      try {
        window.sessionStorage.setItem("jc_intro_seen", "1");
      } catch {
        // ignore private-mode storage errors
      }

      if (prefersReduced && isManualReplay) {
        if (shadeEl) {
          shadeEl.style.animation = "none";
          gsap.set(shadeEl, { yPercent: -73 });
        }
        if (dimEl) gsap.set(dimEl, { opacity: 0 });
        rafId = window.requestAnimationFrame(() => {
          if (introLogoRef.current) {
            gsap.set(introLogoRef.current, { opacity: 1, y: 0 });
          }
          if (flReadoutRef.current) {
            flReadoutRef.current.textContent = "FL410";
          }
          preTl = gsap.timeline({
            onComplete: () => setShowAltimeter(false),
          });
          if (preloaderRef.current) {
            preTl.fromTo(
              preloaderRef.current,
              { opacity: 1 },
              { opacity: 0, duration: 0.35, ease: "power2.out" },
              0.9
            );
          }
        });
        return;
      }

      shadeTl = startShadeTimeline(gsap, 1.32, 0, true);

      rafId = window.requestAnimationFrame(() => {
        const altimeterObj = { fl: 0 };
        preTl = gsap.timeline({
          onComplete: () => {
            setShowAltimeter(false);
          },
        });

        if (introLogoRef.current) {
          preTl.fromTo(
            introLogoRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 1.0, ease: "power2.out" },
            0
          );
        }

        if (leftScaleRef.current && rightScaleRef.current) {
          preTl.fromTo(
            [leftScaleRef.current, rightScaleRef.current],
            { yPercent: -52 },
            { yPercent: 0, duration: 1.05, ease: "power3.inOut" },
            0
          );
        }

        preTl.to(
          altimeterObj,
          {
            fl: 410,
            duration: 1.05,
            ease: "power2.inOut",
            onUpdate: () => {
              if (flReadoutRef.current) {
                const v = Math.round(altimeterObj.fl);
                flReadoutRef.current.textContent = `FL${String(v).padStart(3, "0")}`;
              }
            },
          },
          0
        );

        if (preloaderRef.current) {
          preTl.fromTo(
            preloaderRef.current,
            { opacity: 1 },
            { opacity: 0, duration: 0.48, ease: "power2.inOut" },
            1.4
          );
        }
      });
    };

    const handleReplay = () => {
      void runIntroSequence(true);
    };
    window.addEventListener("jc:replay-intro", handleReplay);

    return () => {
      cancelled = true;
      window.removeEventListener("jc:replay-intro", handleReplay);
      cleanupTimelines();
    };
  }, []);

  // Interactive pleated shade pull handle toggle
  const handleToggleShade = () => {
    const shadeEl = shadeRef.current;
    if (!shadeEl) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const nextPeek = !shadePeeking;
    setShadePeeking(nextPeek);
    const targetY = nextPeek ? -36 : -73;
    shadeEl.style.animation = "none";
    if (prefersReduced) {
      shadeEl.style.transform = `translateY(${targetY}%)`;
      return;
    }
    import("gsap")
      .then(({ default: gsap }) => {
        gsap.killTweensOf(shadeEl);
        const currentY = Number(gsap.getProperty(shadeEl, "yPercent"));
        const fromY = Number.isFinite(currentY) ? currentY : nextPeek ? -73 : -36;
        gsap.fromTo(
          shadeEl,
          { yPercent: fromY },
          {
            yPercent: targetY,
            duration: 0.65,
            ease: "power3.out",
          }
        );
      })
      .catch(() => {});
  };

  // Subtle 3D desktop mouse-parallax depth (fine pointer desktop only)
  useEffect(() => {
    if (!usePinnedZoom || !isDesktop) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    let cancelled = false;
    let loaded = false;
    let winX: ((v: number) => unknown) | null = null;
    let winY: ((v: number) => unknown) | null = null;
    let skyX: ((v: number) => unknown) | null = null;
    let skyY: ((v: number) => unknown) | null = null;

    const ensureParallax = () => {
      if (loaded) return;
      loaded = true;
      import("gsap")
        .then(({ default: gsap }) => {
          if (cancelled) return;
          winX = windowParallaxRef.current
            ? gsap.quickTo(windowParallaxRef.current, "x", {
                duration: 1.1,
                ease: "power3.out",
              })
            : null;
          winY = windowParallaxRef.current
            ? gsap.quickTo(windowParallaxRef.current, "y", {
                duration: 1.1,
                ease: "power3.out",
              })
            : null;
          skyX = skyParallaxRef.current
            ? gsap.quickTo(skyParallaxRef.current, "x", {
                duration: 1.2,
                ease: "power3.out",
              })
            : null;
          skyY = skyParallaxRef.current
            ? gsap.quickTo(skyParallaxRef.current, "y", {
                duration: 1.2,
                ease: "power3.out",
              })
            : null;
        })
        .catch(() => {});
    };

    const onMove = (e: MouseEvent) => {
      ensureParallax();
      if (window.scrollY > window.innerHeight * 0.45) {
        winX?.(0);
        winY?.(0);
        skyX?.(0);
        skyY?.(0);
        return;
      }
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      winX?.(nx * 14);
      winY?.(ny * 8);
      skyX?.(-nx * 24);
      skyY?.(-ny * 14);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener("mousemove", onMove);
    };
  }, [usePinnedZoom, isDesktop]);

  // Jesko Scroll-Through-the-Cabin-Window Scrub Choreography (deferred until first interaction or 1200ms idle)
  useEffect(() => {
    if (!usePinnedZoom) return;
    const track = trackRef.current;
    if (!track) return;

    const targetScale = isDesktop ? 5.2 : 4.4;
    let cancelled = false;
    let started = false;
    let ctx: GsapContext | null = null;
    let idleTimer: number | null = null;

    const detachListeners = () => {
      window.removeEventListener("scroll", initScrollChoreography);
      window.removeEventListener("wheel", initScrollChoreography);
      window.removeEventListener("touchstart", initScrollChoreography);
      window.removeEventListener("pointerdown", initScrollChoreography);
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
    };

    function initScrollChoreography() {
      const trackEl = trackRef.current;
      if (started || cancelled || !trackEl) return;
      started = true;
      detachListeners();

      Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
        .then(([gsapMod, stMod]) => {
          if (cancelled) return;
          const gsap = gsapMod.default;
          gsap.registerPlugin(stMod.ScrollTrigger);

          ctx = gsap.context(() => {
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: trackEl,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.55,
              },
            });

            if (windowZoomRef.current) {
              tl.fromTo(
                windowZoomRef.current,
                { scale: 1, opacity: 1 },
                { scale: targetScale, ease: "power2.in", duration: 0.9 },
                0
              ).to(
                windowZoomRef.current,
                { opacity: 0, duration: 0.25, ease: "power1.out" },
                0.62
              );
            }

            if (skyLayerRef.current) {
              tl.fromTo(
                skyLayerRef.current,
                { scale: 1.12 },
                { scale: 1.0, ease: "none", duration: 1 },
                0
              );
            }

            if (leftCopyRef.current) {
              tl.to(
                leftCopyRef.current,
                { xPercent: -26, opacity: 0, duration: 0.4, ease: "power2.in" },
                0.02
              );
            }
            if (rightCopyRef.current) {
              tl.to(
                rightCopyRef.current,
                { xPercent: 26, opacity: 0, duration: 0.4, ease: "power2.in" },
                0.02
              );
            }
            if (bottomLeftRef.current) {
              tl.to(
                bottomLeftRef.current,
                { yPercent: 28, opacity: 0, duration: 0.36, ease: "power2.in" },
                0.04
              );
            }
            if (bottomRightRef.current) {
              tl.to(
                bottomRightRef.current,
                { yPercent: 28, opacity: 0, duration: 0.36, ease: "power2.in" },
                0.04
              );
            }
            if (centerWordmarkRef.current) {
              tl.to(
                centerWordmarkRef.current,
                { y: -180, opacity: 0, scale: 0.85, duration: 0.48, ease: "power2.in" },
                0.06
              );
            }
          }, trackEl);
        })
        .catch(() => {});
    }

    if (window.scrollY > 0) {
      initScrollChoreography();
    } else {
      window.addEventListener("scroll", initScrollChoreography, { passive: true, once: true });
      window.addEventListener("wheel", initScrollChoreography, { passive: true, once: true });
      window.addEventListener("touchstart", initScrollChoreography, { passive: true, once: true });
      window.addEventListener("pointerdown", initScrollChoreography, { passive: true, once: true });
      idleTimer = window.setTimeout(initScrollChoreography, 1200);
    }

    return () => {
      cancelled = true;
      detachListeners();
      ctx?.revert();
    };
  }, [usePinnedZoom, isDesktop]);

  return (
    <section
      id="hero"
      ref={trackRef}
      data-chapter="arrival"
      data-nav-theme="dark"
      data-surface="dark"
      className={
        usePinnedZoom
          ? "relative h-[175svh] bg-[var(--jc-sky-deep)] text-[var(--jc-ivory)] lg:h-[225svh]"
          : "relative min-h-[100svh] overflow-hidden bg-[var(--jc-cabin-wall)] text-[var(--jc-ivory)]"
      }
    >
      {/* Midnight-Navy Brand Intro + Aviation Altimeter Climb (once per session or via Replay intro) */}
      {showAltimeter && (
        <div
          ref={preloaderRef}
          aria-hidden="true"
          className="jc-intro-stage pointer-events-none fixed inset-0 z-[var(--z-preloader)] flex items-center justify-between px-6 text-[var(--jc-ivory)] sm:px-10 md:px-16"
        >
          <div className="jc-altimeter-mask relative hidden h-[60vh] w-20 overflow-hidden opacity-55 sm:block md:w-24">
            <div
              ref={leftScaleRef}
              className="flex flex-col gap-10 py-6 text-[11px] font-medium text-[var(--jc-ivory-muted)] tabular-nums"
            >
              {ALTIMETER_TICKS.map((alt) => (
                <div key={`l-${alt}`} className="flex items-center gap-3">
                  <span className="h-px w-5 bg-[var(--jc-line-dark-strong)]" />
                  <span>{alt}</span>
                </div>
              ))}
            </div>
            <span className="absolute left-0 top-1/2 -translate-y-1/2 border-y-[4px] border-l-[6px] border-y-transparent border-l-[var(--jc-gold)]" />
          </div>

          <div
            ref={introLogoRef}
            className="mx-auto flex flex-col items-center text-center will-change-transform"
          >
            <BrandLogo
              variant="primary"
              tone="on-dark"
              priority
              alt={brandName}
              className="h-auto max-h-[38svh] w-[min(78vw,520px)]"
            />
            <span
              ref={flReadoutRef}
              className="mt-5 inline-block text-[12px] font-semibold text-[var(--jc-gold)] tabular-nums"
            >
              FL410
            </span>
          </div>

          <div className="jc-altimeter-mask relative hidden h-[60vh] w-20 overflow-hidden opacity-55 sm:block md:w-24">
            <div
              ref={rightScaleRef}
              className="flex flex-col items-end gap-10 py-6 text-[11px] font-medium text-[var(--jc-ivory-muted)] tabular-nums"
            >
              {ALTIMETER_TICKS.map((alt) => (
                <div key={`r-${alt}`} className="flex items-center gap-3">
                  <span>{alt}</span>
                  <span className="h-px w-5 bg-[var(--jc-line-dark-strong)]" />
                </div>
              ))}
            </div>
            <span className="absolute right-0 top-1/2 -translate-y-1/2 border-y-[4px] border-r-[6px] border-y-transparent border-r-[var(--jc-gold)]" />
          </div>
        </div>
      )}

      <div
        className={
          usePinnedZoom
            ? "jc-hero-stage sticky top-0 h-[100svh] w-full overflow-hidden"
            : "jc-hero-stage relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden"
        }
      >
        {/* LAYER 0: Luminous daylight high-altitude sky + infinite 2-tile 48s cloud drift */}
        <div
          ref={skyLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-center will-change-transform"
        >
          <div ref={skyParallaxRef} className="absolute -inset-6">
            <MediaPicture
              src={skyDaylight.path}
              sizes="(max-width: 767px) 400px, 1376px"
              alt=""
              width={skyDaylight.width}
              height={skyDaylight.height}
              decoding="async"
              className="h-full w-full object-cover object-center"
            />

            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45">
              <MediaPicture
                src={cloudsMarquee.path}
                sizes="(max-width: 767px) 400px, 1376px"
                alt=""
                width={cloudsMarquee.width}
                height={cloudsMarquee.height}
                decoding="async"
                className="jc-cloud-tile-a absolute inset-0 h-full w-full object-cover"
              />
              <MediaPicture
                src={cloudsMarquee.path}
                sizes="(max-width: 767px) 400px, 1376px"
                alt=""
                width={cloudsMarquee.width}
                height={cloudsMarquee.height}
                decoding="async"
                className="jc-cloud-tile-b absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="jc-sky-hero-over absolute inset-x-0 bottom-0 h-[42%]" />
        </div>

        {/* LAYER 1: UNIVERSAL MULTI-ASPECT-RATIO PHOTOGRAPHIC CABIN WINDOW + PLEATED BLIND */}
        <div
          ref={windowZoomRef}
          data-plane="hero-window"
          style={{ transformOrigin: "50% 49.5%" }}
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden will-change-transform"
        >
          <div
            ref={windowParallaxRef}
            className="absolute -inset-8 flex flex-col items-center justify-center"
          >
            <div className="-mb-[2px] min-h-0 w-full flex-1 bg-[var(--jc-cabin-wall)]" />
            <div className="flex w-full shrink-0 items-stretch justify-center">
              <div className="-mr-[2px] min-w-0 flex-1 bg-[var(--jc-cabin-wall)]" />
              <div className="jc-window-cover-stage relative shrink-0">
                {/* Exact oval glass aperture slot (x: 38.6%..61.4%, y: 21.3%..77.7%) holding the pleated blind */}
                <div
                  style={{
                    left: "38.6%",
                    top: "21.3%",
                    width: "22.8%",
                    height: "56.4%",
                  }}
                  className="absolute overflow-hidden"
                >
                  <div
                    ref={glassSheenRef}
                    aria-hidden="true"
                    className="jc-glass-sheen pointer-events-none absolute inset-0 z-20 opacity-0"
                  />

                  <MediaPicture
                    imgRef={shadeRef}
                    src={windowShadePhoto.path}
                    sizes="(max-width: 767px) 360px, 440px"
                    alt=""
                    width={windowShadePhoto.width}
                    height={windowShadePhoto.height}
                    decoding="async"
                    className="jc-shade-lift relative z-10 h-full w-full object-cover object-bottom"
                  />
                </div>

                {/* Real photographed espresso suede bulkhead & sculpted 2-step bezel with feathered transparent oval glass */}
                <MediaPicture
                  src={cabinWindowPhoto.path}
                  sizes="(max-width: 767px) 400px, 1376px"
                  alt=""
                  width={cabinWindowPhoto.width}
                  height={cabinWindowPhoto.height}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  className="relative z-20 h-full w-full object-fill select-none"
                />

                {/* Soft inset perimeter blend sealing the photograph invisibly into the #17120d surround */}
                <div
                  aria-hidden="true"
                  className="jc-cabin-edge-blend pointer-events-none absolute inset-0 z-30"
                />
              </div>
              <div className="-ml-[2px] min-w-0 flex-1 bg-[var(--jc-cabin-wall)]" />
            </div>
            <div className="-mt-[2px] min-h-0 w-full flex-1 bg-[var(--jc-cabin-wall)]" />
          </div>
        </div>

        {/* Initial dark cabin interior wash that lifts as the blind opens */}
        <div
          ref={cabinDimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-15 bg-[var(--jc-teal-deep)] opacity-0"
        />

        {/* Interactive invisible hit target over the upper window shade pull handle (desktop) */}
        <button
          type="button"
          onClick={handleToggleShade}
          aria-label={
            shadePeeking
              ? "Raise cabin window shade"
              : "Lower cabin window shade partially"
          }
          title={
            shadePeeking ? "Raise window blind" : "Pull window blind down"
          }
          className="hidden lg:block absolute left-1/2 top-[22%] z-30 h-14 w-36 -translate-x-1/2 cursor-grab rounded-full active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[var(--jc-gold)]"
        />

        {/* Window-centered official JC Monogram (fluidly scaled to both viewport width & height so it stays inside the oval glass on every ratio including 844x390 landscape) */}
        <div
          ref={centerWordmarkRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[52%] z-20 flex -translate-y-1/2 items-center justify-center sm:top-[53%] will-change-transform"
        >
          <BrandLogo
            variant="monogram"
            tone="on-light"
            priority
            decorative
            className="jc-window-monogram jc-window-monogram-fluid"
          />
        </div>

        {/* LAYER 2: Jesko Monumental Split-Corner Editorial Typography tuned for every aspect ratio */}
        <div className="jc-hero-shell relative z-20 mx-auto flex h-full w-full max-w-[1600px] flex-1 flex-col justify-between px-[var(--gutter)]">
          {/* Upper-left primary display half */}
          <div
            ref={leftCopyRef}
            className="max-w-[540px] will-change-transform"
          >
            <h1 className="jc-display-monumental jc-hero-outline m-0 text-[var(--jc-ivory)]">
              Private
              <br />
              charter
              <span className="sr-only"> for your itinerary.</span>
            </h1>
          </div>

          {/* Lower-right on portrait phones/tablets/square (clear of oval bezel!) -> middle-right on landscape & desktop */}
          <div
            ref={rightCopyRef}
            className="jc-hero-right-copy ml-auto max-w-[600px] text-right will-change-transform"
          >
            <p
              aria-hidden="true"
              className="jc-display-monumental jc-hero-outline m-0 text-[var(--jc-ivory)]"
            >
              for your
              <br />
              itinerary.
            </p>
          </div>

          {/* Bottom split architectural strip (clean & uncluttered on phones, full descriptor on lg+) */}
          <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[minmax(0,300px)_1fr_minmax(0,340px)] xl:grid-cols-[minmax(0,360px)_1fr_minmax(0,380px)] lg:gap-8">
            <div ref={bottomLeftRef} className="will-change-transform">
              <p className="jc-display-title jc-hero-outline m-0 text-[16px] text-[var(--jc-ivory)] sm:text-[20px] lg:text-[clamp(1.2rem,1.65vw,1.6rem)]">
                Your trip arranged
                <br />
                around your time
              </p>
              <div className="my-3.5 hidden h-px w-8 bg-[var(--jc-line-dark-strong)] lg:block" />
              <p className="m-0 hidden max-w-[30ch] text-[13.5px] leading-relaxed text-[var(--jc-ivory-soft)] lg:block xl:max-w-[36ch] xl:text-[14px]">
                Private jets, group charters, and helicopters coordinated around your schedule, with Jayant as your first point of contact.
              </p>
            </div>

            <div className="hidden lg:block" />

            <div
              ref={bottomRightRef}
              className="hidden lg:block will-change-transform"
            >
              <div className="mb-3.5 h-px w-full bg-[var(--jc-line-dark-strong)]" />
              <div className="flex items-center justify-between gap-4 text-[12px] font-medium text-[var(--jc-ivory)]">
                <a
                  href="#about"
                  className="group inline-flex items-center gap-2 transition-opacity hover:opacity-80"
                >
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 text-[var(--jc-ivory-soft)] transition-transform duration-300 ease-out group-hover:translate-y-0.5"
                  />
                  <span>Scroll down</span>
                </a>
                <span className="text-[var(--jc-ivory-soft)]">
                  To begin the journey
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
