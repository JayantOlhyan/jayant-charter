"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { useLocalClock } from "@/lib/use-local-clock";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/content/schemas";

interface SiteHeaderProps {
  settings: SiteSettings;
  showCaseStudies: boolean;
  showInsights: boolean;
}

const CORE_SERVICE_LINKS = [
  {
    href: "/services/private-jets",
    label: "Private jets",
    detail: "On-demand jets worldwide",
  },
  {
    href: "/services/group-charter",
    label: "Group charter",
    detail: "22 to 400+ guests together",
  },
  {
    href: "/services/helicopters",
    label: "Helicopters",
    detail: "Venue, yacht & alpine transfers",
  },
  {
    href: "/services/ultra-long-range",
    label: "Ultra-long-range",
    detail: "Non-stop intercontinental cabins",
  },
  {
    href: "/services/empty-legs",
    label: "Empty legs",
    detail: "Flexible repositioning flights",
  },
];

const SPECIALIST_SERVICE_LINKS = [
  {
    href: "/services/air-ambulance",
    label: "Air ambulance & medevac",
    detail: "Bed-to-bed ICU transfers",
  },
  {
    href: "/services/cargo-charter",
    label: "Cargo, freight & AOG",
    detail: "Time-critical global airlift",
  },
  {
    href: "/services/diplomatic-government",
    label: "Diplomatic & government",
    detail: "Confidential state delegations",
  },
  {
    href: "/services/wedding-event-charter",
    label: "Weddings & private events",
    detail: "Coordinated celebration airlift",
  },
  {
    href: "/services/bespoke-anything-missions",
    label: "Custom & special missions",
    detail: "Any aircraft, anywhere on Earth",
  },
];

function RollLink({
  href,
  label,
  active,
  lightTheme,
  className,
}: {
  href: string;
  label: string;
  active: boolean;
  lightTheme: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center text-[14px] font-medium whitespace-nowrap transition-colors duration-200",
        lightTheme
          ? active
            ? "text-[var(--jc-ink)]"
            : "text-[var(--jc-muted)] hover:text-[var(--jc-ink)]"
          : active
            ? "text-[var(--jc-ivory)]"
            : "text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]",
        className
      )}
    >
      <span className="relative inline-flex h-[1.25em] overflow-hidden leading-[1.25]">
        <span className="inline-block transition-transform duration-300 ease-out group-hover:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 inline-block translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0"
        >
          {label}
        </span>
      </span>
    </Link>
  );
}

/**
 * Jesko-inspired floating edge-to-edge navigation with dynamic dark/light section
 * theme switching, IP-aware visitor local time clock, dual-layer roll-up links, and direct callback drawer trigger.
 */
export function SiteHeader({
  settings,
  showCaseStudies,
  showInsights,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { openDrawer } = useCallbackDrawer();
  const localClock = useLocalClock();

  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lightTheme, setLightTheme] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Track scroll & active light/dark section beneath the header midpoint
  useEffect(() => {
    const evaluateHeaderTheme = () => {
      setScrolled(window.scrollY > 40);
      const midY = 34;
      const sections = document.querySelectorAll<HTMLElement>(
        "#main-content [data-nav-theme], #main-content [data-surface], #main-content section.surface-ivory, #main-content section.surface-stone, #main-content section.surface-dark"
      );
      let nextLight = false;
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= midY && rect.bottom >= midY) {
          const explicit =
            sec.getAttribute("data-nav-theme") ||
            sec.getAttribute("data-surface");
          if (explicit) {
            nextLight = explicit === "light";
          } else {
            nextLight =
              sec.classList.contains("surface-ivory") ||
              sec.classList.contains("surface-stone");
          }
          break;
        }
      }
      setLightTheme(nextLight);
    };

    evaluateHeaderTheme();
    const rafId = window.requestAnimationFrame(evaluateHeaderTheme);
    const settleTimer = window.setTimeout(evaluateHeaderTheme, 120);
    window.addEventListener("scroll", evaluateHeaderTheme, { passive: true });
    window.addEventListener("resize", evaluateHeaderTheme, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", evaluateHeaderTheme);
      window.removeEventListener("resize", evaluateHeaderTheme);
    };
  }, [pathname]);

  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!servicesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setServicesOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, [servicesOpen]);

  const isServiceActive = pathname.startsWith("/services");

  return (
    <header
      ref={headerRef}
      data-surface={lightTheme ? "light" : "dark"}
      className={cn(
        "z-[var(--z-sticky-nav)] w-full border-b transition-[background-color,border-color,color] duration-300",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        isHome && !scrolled
          ? "border-transparent bg-transparent"
          : lightTheme
            ? "border-[var(--jc-line-light)] bg-[var(--jc-nav-scrolled-light)] backdrop-blur-md"
            : "border-[var(--jc-line-dark)] bg-[var(--jc-nav-scrolled-dark)] backdrop-blur-md"
      )}
    >
      <div className="mx-auto grid h-[var(--header-height)] w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-[var(--gutter)] sm:gap-4">
        {/* Left: Compact global navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-expanded={servicesOpen}
              aria-controls="services-desktop-menu"
              onClick={() => setServicesOpen((prev) => !prev)}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer",
                lightTheme
                  ? isServiceActive || servicesOpen
                    ? "text-[var(--jc-ink)]"
                    : "text-[var(--jc-muted)] hover:text-[var(--jc-ink)]"
                  : isServiceActive || servicesOpen
                    ? "text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
              )}
            >
              Services
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  servicesOpen && "rotate-180"
                )}
              />
            </button>

            {servicesOpen && (
              <div
                id="services-desktop-menu"
                data-surface="dark"
                className="absolute left-0 top-full mt-2 w-[610px] rounded-[10px] border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-deep)] p-4 text-[var(--jc-ivory)] shadow-2xl"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="px-3 pb-2 m-0 text-[12px] font-medium text-[var(--jc-ivory-muted)]">
                      Core &amp; Executive
                    </p>
                    <ul className="m-0 list-none p-0">
                      {CORE_SERVICE_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setServicesOpen(false)}
                            className={cn(
                              "block rounded-[6px] px-3 py-2 transition-colors duration-150",
                              pathname === item.href
                                ? "bg-[var(--jc-teal-elevated)] text-[var(--jc-ivory)]"
                                : "text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                            )}
                          >
                            <span className="block text-[14px] font-medium">
                              {item.label}
                            </span>
                            <span className="block text-[12.5px] text-[var(--jc-ivory-soft)]">
                              {item.detail}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="px-3 pb-2 m-0 text-[12px] font-medium text-[var(--jc-ivory-muted)]">
                      Mission-Critical &amp; Bespoke
                    </p>
                    <ul className="m-0 list-none p-0">
                      {SPECIALIST_SERVICE_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setServicesOpen(false)}
                            className={cn(
                              "block rounded-[6px] px-3 py-2 transition-colors duration-150",
                              pathname === item.href
                                ? "bg-[var(--jc-teal-elevated)] text-[var(--jc-ivory)]"
                                : "text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                            )}
                          >
                            <span className="block text-[14px] font-medium">
                              {item.label}
                            </span>
                            <span className="block text-[12.5px] text-[var(--jc-ivory-soft)]">
                              {item.detail}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-4 border-t border-[var(--jc-line-dark)] px-3 pt-3 text-[13px]">
                  <Link
                    href="/services"
                    onClick={() => setServicesOpen(false)}
                    className="font-semibold text-[var(--jc-gold)] underline underline-offset-4 hover:text-[var(--jc-gold-hover)]"
                  >
                    View all 18 charter services
                  </Link>
                  <div className="flex items-center gap-4 text-[var(--jc-ivory-soft)]">
                    <Link
                      href="/destinations"
                      onClick={() => setServicesOpen(false)}
                      className="hover:text-[var(--jc-ivory)]"
                    >
                      18 global hubs
                    </Link>
                    <Link
                      href="/routes"
                      onClick={() => setServicesOpen(false)}
                      className="hover:text-[var(--jc-ivory)]"
                    >
                      16 corridors
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <RollLink
            href="/destinations"
            label="Hubs"
            active={pathname.startsWith("/destinations")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/routes"
            label="Routes"
            active={pathname.startsWith("/routes")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/aircraft"
            label="Aircraft"
            active={pathname.startsWith("/aircraft")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/how-it-works"
            label="How it works"
            active={pathname === "/how-it-works"}
            lightTheme={lightTheme}
            className="hidden xl:inline-flex"
          />
          <RollLink
            href="/about"
            label="About"
            active={pathname === "/about"}
            lightTheme={lightTheme}
          />

          {showCaseStudies && (
            <RollLink
              href="/case-studies"
              label="Case studies"
              active={pathname.startsWith("/case-studies")}
              lightTheme={lightTheme}
            />
          )}
          {showInsights && (
            <RollLink
              href="/insights"
              label="Insights"
              active={pathname.startsWith("/insights")}
              lightTheme={lightTheme}
            />
          )}
        </nav>

        <div className="flex items-center justify-start lg:hidden">
          <button
            type="button"
            onClick={() => openDrawer()}
            className={cn(
              "inline-flex min-h-10 items-center rounded-full border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer",
              lightTheme
                ? "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                : "border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-deep)]/60 text-[var(--jc-ivory)] hover:border-[var(--jc-gold)]"
            )}
          >
            Inquire
          </button>
        </div>

        {/* Center: Official Jayant Charter horizontal brand logo with flicker-free dark/light crossfade */}
        <Link
          href="/"
          data-header-logo="true"
          aria-label={`${settings.brandName} - Home`}
          className="relative inline-grid justify-self-center items-center py-1 transition-opacity duration-200 hover:opacity-90"
        >
          <BrandLogo
            variant="horizontal"
            tone="on-dark"
            priority
            decorative
            className={cn(
              "col-start-1 row-start-1 h-[17px] w-auto transition-opacity duration-300 min-[375px]:h-[20px] sm:h-[23px] lg:h-[22px] xl:h-[25px] 2xl:h-[27px]",
              lightTheme ? "opacity-0" : "opacity-100"
            )}
          />
          <BrandLogo
            variant="horizontal"
            tone="on-light"
            priority
            decorative
            className={cn(
              "col-start-1 row-start-1 h-[17px] w-auto transition-opacity duration-300 min-[375px]:h-[20px] sm:h-[23px] lg:h-[22px] xl:h-[25px] 2xl:h-[27px]",
              lightTheme ? "opacity-100" : "opacity-0"
            )}
          />
        </Link>

        {/* Right: Visitor local clock + Direct callback trigger + mobile menu */}
        <div className="flex items-center justify-end gap-5 xl:gap-6">
          {localClock.ready && localClock.headerText && (
            <span
              className={cn(
                "hidden text-[13px] tabular-nums whitespace-nowrap transition-colors duration-300 lg:inline-block",
                lightTheme
                  ? "text-[var(--jc-muted)]"
                  : "text-[var(--jc-ivory-soft)]"
              )}
            >
              {localClock.headerText}
            </span>
          )}

          <button
            type="button"
            onClick={() => openDrawer()}
            className={cn(
              "hidden min-h-11 items-center text-[14px] font-medium underline underline-offset-8 whitespace-nowrap transition-colors duration-200 cursor-pointer lg:inline-flex",
              lightTheme
                ? "text-[var(--jc-ink)] decoration-[var(--jc-line-strong)] hover:decoration-[var(--jc-ink)]"
                : "text-[var(--jc-ivory)] decoration-[var(--jc-line-dark-strong)] hover:decoration-[var(--jc-ivory)]"
            )}
          >
            Request a callback
          </button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full border transition-colors lg:hidden cursor-pointer",
                lightTheme
                  ? "border-[var(--jc-line-strong)] text-[var(--jc-ink)]"
                  : "border-[var(--jc-line-dark-strong)] text-[var(--jc-ivory)]"
              )}
            >
              <Menu aria-hidden="true" className="size-4" />
            </SheetTrigger>
            <SheetContent
              side="right"
              data-surface="dark"
              className="w-[min(88vw,360px)] border-l border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)] text-[var(--jc-ivory)]"
            >
              <SheetHeader className="border-b border-[var(--jc-line-dark)] px-6 py-5 text-left">
                <SheetTitle className="flex items-center">
                  <BrandLogo
                    variant="horizontal"
                    tone="on-dark"
                    decorative
                    className="h-[20px] w-auto"
                  />
                  <span className="sr-only">{settings.brandName}</span>
                </SheetTitle>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 py-4 sm:py-5"
              >
                <Link
                  href="/services"
                  className="flex min-h-12 items-center justify-between rounded-[6px] px-3 text-[16px] font-semibold text-[var(--jc-gold)] hover:bg-[var(--jc-teal)]"
                >
                  <span>All 18 charter services</span>
                </Link>

                {CORE_SERVICE_LINKS.slice(0, 3).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex min-h-12 flex-col justify-center rounded-[6px] px-3 py-2 text-[var(--jc-ivory)] transition-colors hover:bg-[var(--jc-teal)]"
                  >
                    <span className="text-[15.5px] font-medium">{item.label}</span>
                    <span className="text-[12.5px] text-[var(--jc-ivory-soft)]">
                      {item.detail}
                    </span>
                  </Link>
                ))}

                <div className="my-3 h-px bg-[var(--jc-line-dark)]" />

                <Link
                  href="/destinations"
                  className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                >
                  Global aviation hubs
                </Link>
                <Link
                  href="/routes"
                  className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                >
                  Charter corridors
                </Link>
                <Link
                  href="/aircraft"
                  className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                >
                  Explore aircraft
                </Link>
                <Link
                  href="/how-it-works"
                  className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                >
                  How it works
                </Link>
                <Link
                  href="/about"
                  className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
                >
                  About
                </Link>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openDrawer();
                    }}
                    className="jc-btn-gold w-full"
                  >
                    Request a callback
                  </button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
