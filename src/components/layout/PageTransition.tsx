"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getLoadedScrollTrigger } from "@/features/scroll/SmoothScrollProvider";

/**
 * Smooth Jesko-inspired route entrance transition (Barba-style slide-fade parity)
 * using Web Animations API + deferred ScrollTrigger refresh without loading GSAP upfront.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const firstMountRef = useRef(true);

  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }

    const el = ref.current;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const refreshScrollTrigger = () => {
      getLoadedScrollTrigger()
        ?.then((mod) => mod.ScrollTrigger.refresh())
        .catch(() => {});
    };

    if (!window.location.hash) {
      const mainEl = document.getElementById("main-content");
      if (mainEl) {
        mainEl.focus({ preventScroll: true });
      }
    }

    if (el && !prefersReduced && typeof el.animate === "function") {
      const anim = el.animate([{ opacity: 0.01 }, { opacity: 1 }], {
        duration: 420,
        easing: "cubic-bezier(0.25, 1, 0.5, 1)",
      });
      anim.onfinish = refreshScrollTrigger;
      return () => anim.cancel();
    }

    refreshScrollTrigger();
  }, [pathname]);

  return (
    <div ref={ref} className="flex flex-1 flex-col">
      {children}
    </div>
  );
}
