"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SECTION_LINKS = [
  { href: "#cabin-fit", label: "Cabin & floorplan" },
  { href: "#amenities-baggage", label: "Amenities & baggage" },
  { href: "#book-route", label: "Book on route" },
  { href: "#range-routes", label: "Range & hubs" },
  { href: "#specifications", label: "Specs & weights" },
  { href: "#booking-pdf", label: "Booking PDF" },
  { href: "#overview", label: "Overview & safety" },
] as const;

export function AircraftSectionNav() {
  const [activeHref, setActiveHref] = useState<string>(SECTION_LINKS[0].href);

  useEffect(() => {
    const supportsNative =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("scroll-target-group: auto");

    const sectionIds = SECTION_LINKS.map((l) => l.href.slice(1));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    if (supportsNative) {
      const syncNative = () => {
        const current = document.querySelector<HTMLAnchorElement>(
          ".jc-scrollspy-nav a:target-current"
        );
        const href = current?.getAttribute("href");
        if (href) setActiveHref(href);
      };
      syncNative();
      document.addEventListener("scrollend", syncNative, { passive: true });
      return () => document.removeEventListener("scrollend", syncNative);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      data-nav-theme="light"
      data-surface="light"
      className="jc-no-print sticky top-[var(--jc-header-h,68px)] z-30 border-b border-[var(--jc-line-light)] bg-[var(--jc-ivory)]/95 backdrop-blur-md"
    >
      <div className="jc-container">
        <nav
          aria-label="Aircraft sections"
          className="jc-scrollspy-nav jc-tablist-scroll gap-1 py-2"
        >
          {SECTION_LINKS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveHref(item.href)}
                className={cn(
                  "jc-scrollspy-link inline-flex min-h-11 shrink-0 items-center rounded-[3px] border-b-2 border-transparent px-3.5 text-[13.5px] font-medium whitespace-nowrap text-[var(--jc-muted)] transition-colors hover:text-[var(--jc-ink)]",
                  isActive && "target-current"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
