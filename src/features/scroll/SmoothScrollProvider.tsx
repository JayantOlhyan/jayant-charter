"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

let scrollTriggerModulePromise: Promise<typeof import("gsap/ScrollTrigger")> | null =
  null;

export function getLoadedScrollTrigger() {
  return scrollTriggerModulePromise;
}

interface SmoothScrollContextValue {
  lockScroll: () => void;
  unlockScroll: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lockScroll: () => {},
  unlockScroll: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProviderProps {
  enabled: boolean;
  children: React.ReactNode;
}

/**
 * Centralized desktop smooth-scroll + GSAP ScrollTrigger coordinator.
 * - Disabled on prefers-reduced-motion: reduce and touch/coarse pointers
 * - Provides reference-counted lockScroll()/unlockScroll() for modals & drawers
 * - Restores gsap.ticker.lagSmoothing cleanly on unmount
 */
export function SmoothScrollProvider({
  enabled,
  children,
}: SmoothScrollProviderProps) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);
  const prevOverflowRef = useRef<string | null>(null);

  const lockScroll = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1 && typeof document !== "undefined") {
      prevOverflowRef.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.body.setAttribute("data-lenis-prevent", "");
      lenisRef.current?.stop();
    }
  }, []);

  const unlockScroll = useCallback(() => {
    if (lockCountRef.current <= 0) return;
    lockCountRef.current -= 1;
    if (lockCountRef.current === 0 && typeof document !== "undefined") {
      document.body.style.overflow = prevOverflowRef.current ?? "";
      document.body.removeAttribute("data-lenis-prevent");
      prevOverflowRef.current = null;
      lenisRef.current?.start();
    }
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReduced || !isFinePointer) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    const stPromise = import("gsap/ScrollTrigger");
    scrollTriggerModulePromise = stPromise;

    Promise.all([import("lenis"), import("gsap"), stPromise])
      .then(([lenisMod, gsapMod, stMod]) => {
        if (cancelled) return;
        const LenisCtor = lenisMod.default;
        const gsap = gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new LenisCtor({
          duration: 1.08,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: "vertical",
          gestureOrientation: "vertical",
          smoothWheel: true,
          touchMultiplier: 1,
        });
        lenisRef.current = lenis;

        if (lockCountRef.current > 0) {
          lenis.stop();
        }

        lenis.on("scroll", ScrollTrigger.update);

        const tickerCallback = (time: number) => {
          lenis.raf(time * 1000);
        };

        gsap.ticker.add(tickerCallback);
        gsap.ticker.lagSmoothing(0);

        cleanup = () => {
          gsap.ticker.remove(tickerCallback);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
          if (lenisRef.current === lenis) {
            lenisRef.current = null;
          }
        };
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [enabled]);

  useEffect(() => {
    if (!scrollTriggerModulePromise) return;
    scrollTriggerModulePromise
      .then((mod) => mod.ScrollTrigger.refresh())
      .catch(() => {});
  }, [pathname]);

  return (
    <SmoothScrollContext.Provider value={{ lockScroll, unlockScroll }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
