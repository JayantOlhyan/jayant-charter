"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

let scrollTriggerModulePromise: Promise<typeof import("gsap/ScrollTrigger")> | null =
  null;

export function getLoadedScrollTrigger() {
  return scrollTriggerModulePromise;
}

interface SmoothScrollProviderProps {
  enabled: boolean;
  children: React.ReactNode;
}

/**
 * Centralized desktop smooth-scroll + GSAP ScrollTrigger coordinator (PRD Section 15.5 & 18.2).
 * - Automatically disabled on prefers-reduced-motion: reduce
 * - Automatically disabled on touch / coarse-pointer devices so native mobile scroll is preserved
 * - Dynamically imports Lenis & GSAP only when needed on fine-pointer desktop
 */
export function SmoothScrollProvider({
  enabled,
  children,
}: SmoothScrollProviderProps) {
  const pathname = usePathname();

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
        const Lenis = lenisMod.default;
        const gsap = gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          duration: 1.08,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          orientation: "vertical",
          gestureOrientation: "vertical",
          smoothWheel: true,
          touchMultiplier: 1,
        });

        lenis.on("scroll", ScrollTrigger.update);

        const tickerCallback = (time: number) => {
          lenis.raf(time * 1000);
        };

        gsap.ticker.add(tickerCallback);
        gsap.ticker.lagSmoothing(0);

        cleanup = () => {
          gsap.ticker.remove(tickerCallback);
          lenis.destroy();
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

  return <>{children}</>;
}
