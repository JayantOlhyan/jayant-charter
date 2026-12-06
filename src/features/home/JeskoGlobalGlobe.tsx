"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plane } from "lucide-react";
import type { Topology, GeometryCollection } from "topojson-specification";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { cn } from "@/lib/utils";

const CORRIDOR_CITIES = [
  { name: "London", slug: "london", lat: 51.5072, lng: -0.1276 },
  { name: "New York", slug: "new-york", lat: 40.7128, lng: -74.006 },
  { name: "Dubai", slug: "dubai", lat: 25.2048, lng: 55.2708 },
  { name: "Geneva", slug: "geneva", lat: 46.2044, lng: 6.1432 },
  { name: "Delhi NCR", slug: "delhi-ncr", lat: 28.6139, lng: 77.209 },
  { name: "Mumbai", slug: "mumbai", lat: 19.076, lng: 72.8777 },
  { name: "Singapore", slug: "singapore", lat: 1.3521, lng: 103.8198 },
  { name: "Tokyo", slug: "tokyo", lat: 35.6762, lng: 139.6503 },
  { name: "Paris", slug: "paris", lat: 48.8566, lng: 2.3522 },
  { name: "Zurich", slug: "zurich", lat: 47.3769, lng: 8.5417 },
  { name: "Miami", slug: "miami", lat: 25.7617, lng: -80.1918 },
  { name: "Los Angeles", slug: "los-angeles", lat: 34.0522, lng: -118.2437 },
  { name: "Riyadh", slug: "riyadh", lat: 24.7136, lng: 46.6753 },
  { name: "Hong Kong", slug: "hong-kong", lat: 22.3193, lng: 114.1694 },
  { name: "Sydney", slug: "sydney", lat: -33.8688, lng: 151.2093 },
  { name: "Nice & Monaco", slug: "nice-monaco", lat: 43.7102, lng: 7.262 },
  { name: "Rajasthan", slug: "rajasthan-udaipur-jaipur", lat: 24.5854, lng: 73.7125 },
  { name: "Goa", slug: "goa", lat: 15.2993, lng: 74.124 },
];

const FLIGHT_ARCS = [
  { startLat: 40.7128, startLng: -74.006, endLat: 51.5072, endLng: -0.1276 },
  { startLat: 51.5072, startLng: -0.1276, endLat: 25.2048, endLng: 55.2708 },
  { startLat: 51.5072, startLng: -0.1276, endLat: 46.2044, endLng: 6.1432 },
  { startLat: 25.2048, startLng: 55.2708, endLat: 19.076, endLng: 72.8777 },
  { startLat: 28.6139, startLng: 77.209, endLat: 51.5072, endLng: -0.1276 },
  { startLat: 28.6139, startLng: 77.209, endLat: 1.3521, endLng: 103.8198 },
  { startLat: 1.3521, startLng: 103.8198, endLat: 35.6762, endLng: 139.6503 },
  { startLat: 1.3521, startLng: 103.8198, endLat: -33.8688, endLng: 151.2093 },
  { startLat: 40.7128, startLng: -74.006, endLat: 25.7617, endLng: -80.1918 },
  { startLat: 40.7128, startLng: -74.006, endLat: 34.0522, endLng: -118.2437 },
  { startLat: 25.2048, startLng: 55.2708, endLat: 46.2044, endLng: 6.1432 },
  { startLat: 48.8566, startLng: 2.3522, endLat: 43.7102, endLng: 7.262 },
];

/**
 * Jesko step_22 -> step_28 Global finale rebuilt 100% originally for Jayant Charter:
 * - Top band: Feathered vertical looping city wheel ("Custom routes" --- plane --- Delhi NCR / Mumbai / London...)
 * - Bottom band: Giant rising "Global" display wordmark behind a live rotating 3D WebGL Globe.gl Earth
 *   rendered with self-hosted Natural Earth country polygons + animated flight arcs + cursor-following spotlight mask.
 */
export function JeskoGlobalGlobe() {
  const { openDrawer } = useCallbackDrawer();
  const sectionRef = useRef<HTMLElement>(null);
  const globeHostRef = useRef<HTMLDivElement>(null);
  const globeMaskRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const planeIconRef = useRef<HTMLSpanElement>(null);
  const globeInstanceRef = useRef<{
    pointOfView: (
      pov: { lat?: number; lng?: number; altitude?: number },
      transitionMs?: number
    ) => unknown;
    pauseAnimation?: () => void;
    resumeAnimation?: () => void;
    controls?: () => { autoRotate?: boolean };
  } | null>(null);
  const wheelTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const [activeCityIdx, setActiveCityIdx] = useState(0);
  const activeCityRef = useRef(CORRIDOR_CITIES[0]);
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [globeMounted, setGlobeMounted] = useState(false);
  const [globeInView, setGlobeInView] = useState(false);
  const globeInViewRef = useRef(false);
  const [globeReady, setGlobeReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const isWheelPaused = manualPaused || hoverPaused || focusPaused;
  const activeCity = CORRIDOR_CITIES[activeCityIdx];

  useEffect(() => {
    activeCityRef.current = activeCity;
  }, [activeCity]);

  const formatCoord = (lat: number, lng: number) => {
    const ns = lat >= 0 ? "N" : "S";
    const ew = lng >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(2)}° ${ns}  ${Math.abs(lng).toFixed(2)}° ${ew}`;
  };

  // Subtle airplane tick motion on city cycle (only once globe section is near viewport)
  useEffect(() => {
    if (!globeInView) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const planeEl = planeIconRef.current;
    if (prefersReduced || !planeEl) return;
    let cancelled = false;
    import("gsap")
      .then(({ default: gsap }) => {
        if (cancelled) return;
        gsap.fromTo(
          planeEl,
          { x: -5, opacity: 0.55 },
          { x: 0, opacity: 1, duration: 0.45, ease: "power2.out" }
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeCityIdx, globeInView]);

  // Smoothly fly the live 3D WebGL Globe to the selected city when user clicks a corridor
  const handleSelectCity = (idx: number) => {
    setManualPaused(true);
    setActiveCityIdx(idx);
    const target = CORRIDOR_CITIES[idx];
    if (target) {
      activeCityRef.current = target;
      if (globeInstanceRef.current) {
        const prefersReduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        globeInstanceRef.current.pointOfView(
          { lat: target.lat, lng: target.lng, altitude: 1.95 },
          prefersReduced ? 0 : 950
        );
      }
    }
  };

  // Smooth looping city wheel (exact Jesko initLoopingWords rhythm: ~1.5s cycle, pauses on hover/focus/manual/reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || isWheelPaused) return;

    const timer = window.setInterval(() => {
      setActiveCityIdx((prev) => (prev + 1) % CORRIDOR_CITIES.length);
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isWheelPaused]);

  // Lazy-mount WebGL Globe near viewport & pause animation whenever scrolled away
  useEffect(() => {
    const el = globeMaskRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        globeInViewRef.current = visible;
        setGlobeInView(visible);
        if (visible) {
          setGlobeMounted(true);
        }
      },
      { rootMargin: "420px 0px", threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe) return;
    const controls = globe.controls?.();
    if (controls) {
      controls.autoRotate = !prefersReduced && globeInView;
    }
    if (globeInView && !prefersReduced) {
      globe.resumeAnimation?.();
    } else {
      globe.pauseAnimation?.();
    }
  }, [globeInView, prefersReduced]);

  // Initialize live 3D Globe.gl with self-hosted Natural Earth polygons & curved flight arcs
  useEffect(() => {
    if (!globeMounted || !globeHostRef.current) return;
    const container = globeHostRef.current;

    let disposed = false;
    let resizeHandler: (() => void) | null = null;
    let rendererCleanup: (() => void) | null = null;

    (async () => {
      try {
        const [mod, topojsonMod, atlasMod] = await Promise.all([
          import("globe.gl"),
          import("topojson-client"),
          import("world-atlas/countries-110m.json"),
        ]);
        if (disposed || !container) return;
        const GlobeCtor = mod.default;

        const styles = getComputedStyle(document.documentElement);
        const cssVar = (name: string, fallback: string) =>
          styles.getPropertyValue(name).trim() || fallback;

        const landCapColor = cssVar("--jc-muted", "#635b57");
        const sideColor = cssVar("--jc-teal-deep", "#141010");
        const strokeColor = cssVar("--jc-teal", "#312726");
        const goldColor = cssVar("--jc-gold", "#e8c184");
        const ivoryMutedColor = cssVar("--jc-ivory-muted", "#a89c95");

        const topology = (atlasMod.default ?? atlasMod) as unknown as Topology<{
          countries: GeometryCollection;
        }>;
        const geo = topojsonMod.feature(topology, topology.objects.countries);

        container.replaceChildren();
        const size = Math.min(container.clientWidth || 560, 620);
        const globe = new GlobeCtor(container, { animateIn: false })
          .width(size)
          .height(size)
          .backgroundColor("rgba(0,0,0,0)")
          .showGlobe(true)
          .showAtmosphere(false)
          .polygonsData(geo.features)
          .polygonCapColor(() => landCapColor)
          .polygonSideColor(() => sideColor)
          .polygonStrokeColor(() => strokeColor)
          .polygonAltitude(0.008)
          .arcsData(FLIGHT_ARCS)
          .arcColor(() => [ivoryMutedColor, goldColor])
          .arcStroke(0.55)
          .arcDashLength(0.58)
          .arcDashGap(0.24)
          .arcDashAnimateTime(prefersReduced ? 0 : 7500)
          .arcsTransitionDuration(0)
          .pointsData(CORRIDOR_CITIES)
          .pointColor(() => goldColor)
          .pointAltitude(0.015)
          .pointRadius(0.55)
          .pointsTransitionDuration(0);

        const mat = globe.globeMaterial() as {
          color?: { set: (hex: string) => void };
          shininess?: number;
          needsUpdate?: boolean;
        };
        if (mat) {
          mat.color?.set(sideColor);
          mat.shininess = 0;
          mat.needsUpdate = true;
        }

        const initialCity = activeCityRef.current;
        globe.pointOfView(
          { lat: initialCity.lat, lng: initialCity.lng, altitude: 2.1 },
          0
        );
        globeInstanceRef.current = globe;

        const controls = globe.controls() as {
          enableZoom: boolean;
          enablePan: boolean;
          autoRotate: boolean;
          autoRotateSpeed: number;
          minPolarAngle: number;
          maxPolarAngle: number;
        };
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.autoRotate = !prefersReduced && globeInViewRef.current;
        controls.autoRotateSpeed = 1.6;
        controls.minPolarAngle = Math.PI * 0.36;
        controls.maxPolarAngle = Math.PI * 0.64;

        resizeHandler = () => {
          const next = Math.min(container.clientWidth || 560, 620);
          globe.width(next).height(next);
        };
        window.addEventListener("resize", resizeHandler);

        rendererCleanup = () => {
          globeInstanceRef.current = null;
          try {
            globe.pauseAnimation?.();
            globe._destructor?.();
          } catch {
            // ignore disposal race on unmount
          }
          container.replaceChildren();
        };

        if (!disposed) setGlobeReady(true);
      } catch {
        if (!disposed) setGlobeReady(false);
      }
    })();

    return () => {
      disposed = true;
      if (resizeHandler) window.removeEventListener("resize", resizeHandler);
      if (rendererCleanup) rendererCleanup();
    };
  }, [globeMounted, prefersReduced]);

  // Jesko initGlobeMaskFollow scoped to section + rising "Global" background typography parallax
  useEffect(() => {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const sectionEl = sectionRef.current;
    if (prefersReduced || !isDesktop || !sectionEl) return;

    let cancelled = false;
    let gsapRef: typeof import("gsap").default | null = null;
    let ctx: { revert: () => void } | null = null;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapMod, stMod]) => {
        if (cancelled) return;
        const gsap = gsapMod.default;
        gsapRef = gsap;
        gsap.registerPlugin(stMod.ScrollTrigger);

        ctx = gsap.context(() => {
          if (titleRef.current && sectionRef.current) {
            gsap.fromTo(
              titleRef.current,
              { yPercent: 32 },
              {
                yPercent: -6,
                ease: "none",
                scrollTrigger: {
                  trigger: sectionRef.current,
                  start: "center bottom",
                  end: "bottom bottom",
                  scrub: true,
                },
              }
            );
          }
        }, sectionRef);
      })
      .catch(() => {});

    const onMouseMove = (e: MouseEvent) => {
      if (!globeMaskRef.current || !gsapRef) return;
      const offset = 35 * (0.5 - e.clientX / window.innerWidth);
      gsapRef.to(globeMaskRef.current, {
        "--mask-x": `${(50 + offset).toFixed(1)}%`,
        duration: 2.0,
        ease: "power3.out",
        overwrite: "auto",
      });
    };
    sectionEl.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      cancelled = true;
      sectionEl.removeEventListener("mousemove", onMouseMove);
      ctx?.revert();
    };
  }, [prefersReduced]);

  // Build visible 7-city window centered on activeCityIdx so the wheel loops seamlessly
  const visibleWheel = [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const idx =
      (activeCityIdx + offset + CORRIDOR_CITIES.length) % CORRIDOR_CITIES.length;
    return { ...CORRIDOR_CITIES[idx], offset, idx };
  });

  return (
    <section
      id="global"
      ref={sectionRef}
      data-nav-theme="dark"
      data-surface="dark"
      className="jc-dark-espresso relative overflow-hidden text-[var(--jc-ivory)]"
    >
      {/* =====================================================================
          UPPER BAND: Jesko step_22 Feathered Looping City Wheel
      ===================================================================== */}
      <div
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onFocusCapture={() => setFocusPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocusPaused(false);
          }
        }}
        className="jc-container flex min-h-[68svh] flex-col justify-center py-20 md:min-h-[76svh] md:py-32"
      >
        <div className="grid grid-cols-1 items-center gap-6 text-center lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-12 lg:text-left">
          <div className="lg:text-right">
            <h2 className="jc-display-section m-0 text-[var(--jc-ivory)]">
              Custom routes
            </h2>
            <p className="mt-2 m-0 text-[14px] text-[var(--jc-ivory-muted)]">
              Select a corridor to orient the globe below
            </p>
            <p className="mt-2.5 m-0 text-[12px] font-medium text-[var(--jc-gold)] tabular-nums">
              {activeCity.name} / {formatCoord(activeCity.lat, activeCity.lng)}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[12.5px] lg:justify-end">
              <Link
                href={`/destinations/${activeCity.slug}`}
                className="text-[var(--jc-ivory-soft)] underline underline-offset-4 hover:text-[var(--jc-ivory)]"
              >
                Explore {activeCity.name} hub
              </Link>
              <button
                type="button"
                aria-pressed={manualPaused}
                onClick={() => setManualPaused((prev) => !prev)}
                className="text-[var(--jc-gold)] underline underline-offset-4 cursor-pointer"
              >
                {manualPaused ? "Resume wheel" : "Pause wheel"}
              </button>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mx-auto flex flex-col items-center gap-2 lg:flex-row lg:gap-4"
          >
            <span className="h-5 w-px bg-[var(--jc-line-dark-strong)] lg:h-px lg:w-16" />
            <span ref={planeIconRef} className="inline-flex will-change-transform">
              <Plane className="size-4 text-[var(--jc-ivory)]" />
            </span>
            <span className="h-5 w-px bg-[var(--jc-line-dark-strong)] lg:h-px lg:w-16" />
          </div>

          <div
            className="jc-city-mask mx-auto flex flex-col items-center gap-1 py-4 lg:mx-0 lg:items-start lg:gap-1.5 lg:py-6"
            role="tablist"
            aria-label="Active charter focus corridors"
            onKeyDown={(e) => {
              let nextIdx: number | null = null;
              if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                nextIdx = (activeCityIdx + 1) % CORRIDOR_CITIES.length;
              } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                nextIdx =
                  (activeCityIdx - 1 + CORRIDOR_CITIES.length) %
                  CORRIDOR_CITIES.length;
              } else if (e.key === "Home") {
                nextIdx = 0;
              } else if (e.key === "End") {
                nextIdx = CORRIDOR_CITIES.length - 1;
              }
              if (nextIdx !== null) {
                e.preventDefault();
                handleSelectCity(nextIdx);
                window.requestAnimationFrame(() => {
                  wheelTabRefs.current[3]?.focus();
                });
              }
            }}
          >
            {visibleWheel.map((item, wheelIdx) => {
              const isCenter = item.offset === 0;
              const abs = Math.abs(item.offset);
              return (
                <button
                  key={item.name}
                  ref={(el) => {
                    wheelTabRefs.current[wheelIdx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isCenter}
                  tabIndex={isCenter ? 0 : -1}
                  onClick={() => handleSelectCity(item.idx)}
                  className={cn(
                    "jc-wordmark min-h-11 w-fit text-center leading-[1.14] transition-[opacity,color] duration-300 cursor-pointer lg:text-left",
                    isCenter
                      ? "text-[32px] text-[var(--jc-ivory)] opacity-100 sm:text-[42px]"
                      : abs === 1
                        ? "text-[23px] text-[var(--jc-ivory-soft)] opacity-55 hover:opacity-85 sm:text-[30px]"
                        : "text-[19px] text-[var(--jc-ivory-muted)] opacity-25 hover:opacity-65 sm:text-[24px]"
                  )}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-8 mb-0 text-center text-[13px] text-[var(--jc-ivory-muted)]">
          Custom charters worldwide, tailored around every departure window. Not a fixed scheduled route network.
        </p>
      </div>

      {/* =====================================================================
          LOWER BAND: Jesko step_28 Giant "Global" Wordmark + Live 3D Globe.gl
      ===================================================================== */}
      <div className="relative flex min-h-[84svh] flex-col justify-end pb-16 pt-10 md:min-h-[92svh] md:pb-24 md:pt-12">
        {/* Giant background display title rising behind the globe */}
        <p
          ref={titleRef}
          aria-hidden="true"
          className="jc-wordmark pointer-events-none absolute inset-x-0 top-6 z-0 select-none text-center text-[clamp(4.8rem,23vw,20rem)] leading-[0.86] tracking-[-0.06em] text-[var(--jc-ghost-wordmark)] whitespace-nowrap"
        >
          Global
        </p>

        {/* Centered Live 3D WebGL Globe with cursor-following radial spotlight */}
        <div
          ref={globeMaskRef}
          className="jc-globe-spotlight relative z-10 mx-auto flex w-full max-w-[360px] items-center justify-center px-4 sm:max-w-[460px] lg:max-w-[620px]"
        >
          <div className="relative flex aspect-square w-full max-w-[580px] items-center justify-center">
            {/* Dedicated child-free WebGL host div so Globe.gl DOM mutations never collide with React */}
            <div
              ref={globeHostRef}
              role="img"
              aria-label="Interactive 3D globe illustrating custom international aviation corridors"
              className="absolute inset-0 flex items-center justify-center"
            />
            {!globeReady && (
              <div className="pointer-events-none relative z-10 flex size-[min(78vw,320px)] items-center justify-center rounded-full border border-[var(--jc-line-dark)] bg-[var(--jc-panel-dark)] sm:size-[440px]">
                <span className="text-[13px] text-[var(--jc-ivory-muted)]">
                  Custom worldwide itineraries
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Left & Right closing editorial anchors framing the sphere */}
        <div className="jc-container relative z-20 mt-6 grid grid-cols-1 items-end gap-10 sm:-mt-8 lg:-mt-44 lg:grid-cols-[minmax(0,1fr)_minmax(240px,1.1fr)_minmax(0,1fr)]">
          <div>
            <h3 className="jc-display-title m-0 max-w-[20ch] text-[var(--jc-ivory)]">
              Fly on your terms with total clarity and control
            </h3>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => openDrawer()}
                className="jc-btn-gold w-full sm:w-auto"
              >
                Request a callback
              </button>
              <Link href="/aircraft" className="jc-btn-outline-light w-full sm:w-auto">
                Explore aircraft
              </Link>
            </div>
          </div>

          <div className="hidden lg:block" />

          <div className="lg:text-right">
            <p className="m-0 text-[12px] font-medium text-[var(--jc-ivory-muted)]">
              For custom inquiries
            </p>
            <p className="jc-display-title mt-2 m-0 text-[var(--jc-ivory)]">
              Direct with Jayant
            </p>
            <div className="mt-5 flex flex-wrap gap-5 border-t border-[var(--jc-line-dark)] pt-4 text-[14px] text-[var(--jc-ivory-soft)] lg:justify-end">
              <Link
                href="/services"
                className="transition-colors hover:text-[var(--jc-ivory)]"
              >
                All 18 services
              </Link>
              <Link
                href="/destinations"
                className="transition-colors hover:text-[var(--jc-ivory)]"
              >
                Global hubs
              </Link>
              <Link
                href="/routes"
                className="transition-colors hover:text-[var(--jc-ivory)]"
              >
                Charter routes
              </Link>
              <Link
                href="/inquire"
                className="text-[var(--jc-gold)] underline underline-offset-4 hover:text-[var(--jc-gold-hover)]"
              >
                Full inquiry form
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
