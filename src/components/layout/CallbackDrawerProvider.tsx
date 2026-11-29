"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Plane, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { AircraftRecord, SiteSettings } from "@/content/schemas";
import type { InquiryPrefillOptions, ServicePref } from "@/lib/inquire-links";
import { cn } from "@/lib/utils";

const ProgressiveInquiryForm = dynamic(
  () =>
    import("@/features/inquiry/ProgressiveInquiryForm").then(
      (m) => m.ProgressiveInquiryForm
    ),
  { ssr: false }
);

export type { InquiryPrefillOptions, ServicePref };

interface DrawerContextValue {
  openDrawer: (opts?: InquiryPrefillOptions) => void;
  closeDrawer: () => void;
  isOpen: boolean;
}

const CallbackDrawerContext = createContext<DrawerContextValue>({
  openDrawer: () => {},
  closeDrawer: () => {},
  isOpen: false,
});

export function useCallbackDrawer() {
  return useContext(CallbackDrawerContext);
}

interface CallbackDrawerProviderProps {
  settings: SiteSettings;
  aircraftOptions: AircraftRecord[];
  children: React.ReactNode;
}

/**
 * Jesko-inspired global Floating Magnetic Pill CTA + Slide-Up Callback Drawer:
 * - Magnetic cursor pull (power4.out follow, elastic.out(1, 0.3) return)
 * - Dual-layer character-stagger vertical roll & diagonal plane takeoff on hover
 * - Smooth slide-up bottom sheet drawer wired to the durable SQLite inquiry API
 * - Auto-hides on /inquire and over the interactive 3D showroom controls
 */
export function CallbackDrawerProvider({
  settings,
  aircraftOptions,
  children,
}: CallbackDrawerProviderProps) {
  const pathname = usePathname();
  const isHomeRoute = pathname === "/";
  const isPillSuppressedRoute = !isHomeRoute;

  const [isOpen, setIsOpen] = useState(false);
  const [defaultService, setDefaultService] = useState<ServicePref>("decide");
  const [defaultAircraftId, setDefaultAircraftId] = useState<string | null>(null);
  const [defaultTopic, setDefaultTopic] = useState<string | null>(null);
  const [defaultFrom, setDefaultFrom] = useState<string | null>(null);
  const [defaultTo, setDefaultTo] = useState<string | null>(null);
  const [defaultVenue, setDefaultVenue] = useState<string | null>(null);
  const [defaultPassengers, setDefaultPassengers] = useState<number | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [hiddenBySection, setHiddenBySection] = useState(false);
  const [hoverTick, setHoverTick] = useState(0);

  const magneticRef = useRef<HTMLButtonElement>(null);
  const drawerOverlayRef = useRef<HTMLDivElement>(null);
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const labelRow1Ref = useRef<HTMLSpanElement>(null);
  const labelRow2Ref = useRef<HTMLSpanElement>(null);
  const plane1Ref = useRef<HTMLSpanElement>(null);
  const plane2Ref = useRef<HTMLSpanElement>(null);
  const hoverAnimatingRef = useRef(false);

  const openDrawer = useCallback((opts?: InquiryPrefillOptions) => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setDefaultService(opts?.service ?? "decide");
    setDefaultAircraftId(opts?.aircraftId ?? null);
    setDefaultTopic(opts?.topic ?? null);
    setDefaultFrom(opts?.from ?? null);
    setDefaultTo(opts?.to ?? null);
    setDefaultVenue(opts?.venue ?? null);
    setDefaultPassengers(
      typeof opts?.passengers === "number" ? opts.passengers : null
    );
    setFormKey((k) => k + 1);
    setIsOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Close drawer on route navigation
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Escape key, focus management & body scroll lock while slide-up drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.setAttribute("data-lenis-prevent", "");

    const rafFocus = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let cancelled = false;
    if (!prefersReduced && drawerOverlayRef.current && drawerPanelRef.current) {
      const overlayEl = drawerOverlayRef.current;
      const panelEl = drawerPanelRef.current;
      import("gsap")
        .then(({ default: gsap }) => {
          if (cancelled) return;
          gsap.fromTo(
            overlayEl,
            { opacity: 0 },
            { opacity: 1, duration: 0.45, ease: "power3.out" }
          );
          gsap.fromTo(
            panelEl,
            { yPercent: 100 },
            { yPercent: 0, duration: 0.72, ease: "power4.out" }
          );
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafFocus);
      document.body.style.overflow = prevOverflow;
      document.body.removeAttribute("data-lenis-prevent");
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  // Auto-hide pill over #global, footer, and (on < lg mobile) over interactive inline-CTA / accordion sections so it never overlaps taps or copy
  useEffect(() => {
    if (isPillSuppressedRoute) {
      setHiddenBySection(true);
      return;
    }

    if (document.querySelector('[data-hide-floating-cta="true"]')) {
      setHiddenBySection(true);
      return;
    }

    const isCompactViewport = window.matchMedia("(max-width: 1023px)").matches;
    const baseIds = ["inspect-aircraft", "inquire", "global"];
    const mobileExtraIds = isCompactViewport
      ? ["flight-footer-cta", "services", "benefits", "home-faq"]
      : [];

    const targets = [
      ...[...baseIds, ...mobileExtraIds].map((id) =>
        document.getElementById(id)
      ),
      document.querySelector("footer"),
    ].filter((el): el is HTMLElement => Boolean(el));

    if (targets.length === 0) {
      setHiddenBySection(false);
      return;
    }

    const visibleSet = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        }
        setHiddenBySection(visibleSet.size > 0);
      },
      { threshold: 0.06 }
    );

    for (const el of targets) observer.observe(el);
    return () => observer.disconnect();
  }, [isPillSuppressedRoute, pathname]);

  // Jesko-style magnetic pointer pull on desktop fine pointers
  useEffect(() => {
    const btn = magneticRef.current;
    if (!btn) return;
    const finePointer = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine)"
    ).matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!finePointer || prefersReduced) return;

    let cancelled = false;
    let gsapRef: typeof import("gsap").default | null = null;
    import("gsap")
      .then((m) => {
        if (!cancelled) gsapRef = m.default;
      })
      .catch(() => {});

    const onMove = (e: MouseEvent) => {
      if (!gsapRef) return;
      const rect = btn.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 12;
      gsapRef.to(btn, {
        x: dx,
        y: dy,
        duration: 0.9,
        ease: "power4.out",
        overwrite: "auto",
      });
    };

    const onLeave = () => {
      if (!gsapRef) return;
      gsapRef.to(btn, {
        x: 0,
        y: 0,
        duration: 1.2,
        ease: "elastic.out(1, 0.35)",
        overwrite: "auto",
      });
    };

    btn.addEventListener("mousemove", onMove);
    btn.addEventListener("mouseleave", onLeave);
    return () => {
      cancelled = true;
      btn.removeEventListener("mousemove", onMove);
      btn.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // Jesko exact hover animation: vertical character roll + diagonal plane takeoff
  const handlePillEnter = () => {
    setHoverTick((n) => n + 1);
    if (hoverAnimatingRef.current || isOpen) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;
    const row1 = labelRow1Ref.current;
    const row2 = labelRow2Ref.current;
    const p1 = plane1Ref.current;
    const p2 = plane2Ref.current;
    if (!row1 || !row2 || !p1 || !p2) {
      return;
    }

    const chars1 = row1.querySelectorAll("[data-ch]");
    const chars2 = row2.querySelectorAll("[data-ch]");
    hoverAnimatingRef.current = true;

    import("gsap")
      .then(({ default: gsap }) => {
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(chars1, { yPercent: 0, opacity: 1 });
            gsap.set(chars2, { yPercent: 100, opacity: 0 });
            gsap.set(p1, { xPercent: 0, yPercent: 0 });
            gsap.set(p2, { xPercent: -150, yPercent: 75 });
            hoverAnimatingRef.current = false;
          },
        });

        tl.fromTo(
          chars1,
          { yPercent: 0, opacity: 1 },
          { yPercent: -110, opacity: 0, duration: 0.65, ease: "power3.out", stagger: 0.01 },
          0
        )
          .fromTo(
            chars2,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.65, ease: "power3.out", stagger: 0.01 },
            0
          )
          .fromTo(
            p1,
            { xPercent: 0, yPercent: 0 },
            { xPercent: 150, yPercent: -75, duration: 0.65, ease: "power3.inOut" },
            0
          )
          .fromTo(
            p2,
            { xPercent: -150, yPercent: 75 },
            { xPercent: 0, yPercent: 0, duration: 0.65, ease: "power3.inOut" },
            0
          );
      })
      .catch(() => {
        hoverAnimatingRef.current = false;
      });
  };

  const pillLabel = "Request a callback";
  const showPill = !isPillSuppressedRoute && !hiddenBySection && !isOpen;

  return (
    <CallbackDrawerContext.Provider value={{ openDrawer, closeDrawer, isOpen }}>
      {children}

      {/* Persistent Jesko-style Magnetic Floating Pill CTA on Homepage (z-30 so Header z-45, Mobile Sheet z-50, and Drawer z-55 always sit cleanly above) */}
      {!isPillSuppressedRoute && (
        <div
          data-floating-pill="true"
          data-pill-visible={showPill ? "true" : "false"}
          className={cn(
            "jc-floating-pill-wrap pointer-events-none fixed inset-x-0 bottom-4 z-[var(--z-sticky)] flex justify-center px-4 transition-[opacity,transform] duration-300 sm:bottom-6",
            showPill
              ? "translate-y-0 opacity-100"
              : "translate-y-6 opacity-0"
          )}
        >
          <button
            ref={magneticRef}
            type="button"
            data-hover-tick={hoverTick}
            onMouseEnter={handlePillEnter}
            onClick={() => (isOpen ? closeDrawer() : openDrawer())}
            aria-expanded={isOpen}
            aria-controls="jayant-callback-drawer"
            aria-hidden={!showPill}
            tabIndex={showPill ? 0 : -1}
            className={cn(
              "jc-floating-pill-btn jc-pill-shadow pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] py-1 pl-4 pr-1 text-[13px] font-semibold text-[var(--jc-teal)] whitespace-nowrap cursor-pointer sm:min-h-[52px] sm:py-1.5 sm:pl-6 sm:pr-1.5 sm:text-[14px]",
              !showPill && "pointer-events-none"
            )}
          >
            {isOpen ? (
              <>
                <span className="pr-2">Close inquiry</span>
                <span
                  aria-hidden="true"
                  className="jc-floating-pill-icon inline-flex size-8 items-center justify-center rounded-full bg-[var(--jc-teal)] text-[var(--jc-ivory)] sm:size-10"
                >
                  <X className="size-4" />
                </span>
              </>
            ) : (
              <>
                <span className="relative inline-block overflow-hidden py-0.5 leading-none">
                  <span ref={labelRow1Ref} className="inline-flex">
                    {Array.from(pillLabel).map((ch, idx) => (
                      <span
                        key={`a-${idx}`}
                        data-ch="1"
                        className="inline-block"
                      >
                        {ch === " " ? "\u00A0" : ch}
                      </span>
                    ))}
                  </span>
                  <span
                    ref={labelRow2Ref}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 inline-flex py-0.5"
                  >
                    {Array.from(pillLabel).map((ch, idx) => (
                      <span
                        key={`b-${idx}`}
                        data-ch="2"
                        style={{ transform: "translateY(110%)", opacity: 0 }}
                        className="inline-block"
                      >
                        {ch === " " ? "\u00A0" : ch}
                      </span>
                    ))}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="jc-floating-pill-icon relative inline-flex size-8 items-center justify-center overflow-hidden rounded-full bg-[var(--jc-teal)] text-[var(--jc-ivory)] sm:size-10"
                >
                  <span
                    ref={plane1Ref}
                    className="inline-flex items-center justify-center"
                  >
                    <Plane className="size-4" />
                  </span>
                  <span
                    ref={plane2Ref}
                    style={{ transform: "translate(-150%, 75%)" }}
                    className="pointer-events-none absolute inset-0 inline-flex items-center justify-center"
                  >
                    <Plane className="size-4" />
                  </span>
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Jesko-inspired Slide-Up In-Place Callback Drawer */}
      {isOpen && (
        <div
          id="jayant-callback-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="callback-drawer-title"
          className="fixed inset-0 z-[55] flex items-end justify-center p-0 sm:p-4 md:p-6"
        >
          <div
            ref={drawerOverlayRef}
            onClick={closeDrawer}
            aria-hidden="true"
            className="absolute inset-0 bg-[var(--jc-scrim-dark)] backdrop-blur-sm"
          />

          <div
            ref={drawerPanelRef}
            data-surface="light"
            className="jc-drawer-sheet relative z-10 max-h-[92svh] w-full max-w-[820px] overflow-y-auto rounded-t-[26px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] px-5 pb-7 pt-4 text-[var(--jc-ink)] sm:rounded-[24px] sm:px-9 sm:pb-8 sm:pt-7"
          >
            {/* Subtle mobile grab handle */}
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--jc-line-strong)] sm:hidden"
            />

            <div className="jc-drawer-header mb-4 flex items-start justify-between gap-4 border-b border-[var(--jc-line-light)] pb-3.5 sm:mb-5 sm:gap-6 sm:pb-4">
              <div>
                <BrandLogo
                  variant="horizontal"
                  tone="on-light"
                  decorative
                  className="mb-1.5 h-[18px] w-auto sm:h-[20px]"
                />
                <h2
                  id="callback-drawer-title"
                  className="jc-display-title mt-1 m-0 text-[var(--jc-ink)] sm:mt-1.5"
                >
                  Request a callback
                </h2>
                <p className="mt-1 m-0 max-w-[54ch] text-[13px] leading-relaxed text-[var(--jc-muted)] sm:mt-1.5 sm:text-[13.5px]">
                  Start with your name, phone number, and contact permission. Jayant responds directly before onward feasibility checks begin.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close inquiry drawer"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] transition-colors duration-200 hover:border-[var(--jc-teal)] hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {settings.featureFlags.showPreviewBanner && (
              <p
                role="status"
                className="jc-drawer-banner mb-4 border-l-2 border-[var(--jc-gold-muted)] bg-[var(--jc-stone)] px-3.5 py-2 text-[12.5px] leading-relaxed text-[var(--jc-muted)] sm:mb-5 sm:px-4 sm:py-2 sm:text-[13px]"
              >
                Preview environment: inquiries are recorded locally while direct email and WhatsApp channels remain paused.
              </p>
            )}

            <ProgressiveInquiryForm
              key={formKey}
              settings={settings}
              aircraftOptions={aircraftOptions}
              defaultService={defaultService}
              defaultAircraftId={defaultAircraftId}
              defaultTopic={defaultTopic}
              defaultFrom={defaultFrom}
              defaultTo={defaultTo}
              defaultVenue={defaultVenue}
              defaultPassengers={defaultPassengers}
              entryPage={pathname || "/"}
              embedded
            />
          </div>
        </div>
      )}
    </CallbackDrawerContext.Provider>
  );
}
