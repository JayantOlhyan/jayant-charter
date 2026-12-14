"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ChevronDown, Compass, Menu, Search } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { useConcierge } from "@/features/concierge/ConciergeProvider";
import { useLocalClock } from "@/lib/use-local-clock";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/content/schemas";

const MobileNavSheet = dynamic(
  () => import("./MobileNavSheet").then((m) => m.MobileNavSheet),
  { ssr: false }
);

const CharterSearchAdvisorModal = dynamic(
  () =>
    import("@/features/search/CharterSearchAdvisorModal").then(
      (m) => m.CharterSearchAdvisorModal
    ),
  { ssr: false }
);

interface SiteHeaderProps {
  settings: SiteSettings;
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
      aria-current={active ? "page" : undefined}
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
export function SiteHeader({ settings }: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { openDrawer } = useCallbackDrawer();
  const { openConcierge } = useConcierge();
  const localClock = useLocalClock();

  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(false);
  const [searchInitialMode, setSearchInitialMode] = useState<"search" | "advisor">("search");
  const [scrolled, setScrolled] = useState(false);
  const [lightTheme, setLightTheme] = useState(false);
  const [hasSeenLightTheme, setHasSeenLightTheme] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const servicesTriggerRef = useRef<HTMLButtonElement>(null);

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
      if (nextLight) setHasSeenLightTheme(true);
    };

    let scrollRafId = 0;
    const onScrollOrResize = () => {
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(() => {
          scrollRafId = 0;
          evaluateHeaderTheme();
        });
      }
    };

    evaluateHeaderTheme();
    const initRafId = window.requestAnimationFrame(evaluateHeaderTheme);
    const settleTimer = window.setTimeout(evaluateHeaderTheme, 120);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      window.cancelAnimationFrame(initRafId);
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [pathname]);

  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        setHasOpenedSearch(true);
        setSearchInitialMode("search");
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  const openSearchModal = (mode: "search" | "advisor" = "search") => {
    setHasOpenedSearch(true);
    setSearchInitialMode(mode);
    setSearchOpen(true);
  };

  useEffect(() => {
    if (!servicesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServicesOpen(false);
        servicesTriggerRef.current?.focus();
      }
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
          aria-label="Primary"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          <div className="relative" ref={menuRef}>
            <button
              ref={servicesTriggerRef}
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
                className="absolute left-0 top-full mt-2 w-[610px] rounded-[10px] border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-deep)] p-4 text-[var(--jc-ivory)]"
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
                      Specialist &amp; Custom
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

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-dark)] px-3 pt-3 text-[13px]">
                  <Link
                    href="/services"
                    onClick={() => setServicesOpen(false)}
                    className="font-semibold text-[var(--jc-gold)] underline underline-offset-4 hover:text-[var(--jc-gold-hover)]"
                  >
                    View all 18 charter services
                  </Link>
                  <div className="flex flex-wrap items-center gap-4 text-[var(--jc-ivory-soft)]">
                    <Link
                      href="/aircraft"
                      onClick={() => setServicesOpen(false)}
                      className="hover:text-[var(--jc-ivory)]"
                    >
                      3D Aircraft
                    </Link>
                    <Link
                      href="/destinations"
                      onClick={() => setServicesOpen(false)}
                      className="hover:text-[var(--jc-ivory)]"
                    >
                      18 hubs
                    </Link>
                    <Link
                      href="/routes"
                      onClick={() => setServicesOpen(false)}
                      className="hover:text-[var(--jc-ivory)]"
                    >
                      16 corridors
                    </Link>
                    <Link
                      href="/contact"
                      onClick={() => setServicesOpen(false)}
                      className="hover:text-[var(--jc-ivory)]"
                    >
                      Contact
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <RollLink
            href="/fleet"
            label="Fleet"
            active={pathname.startsWith("/fleet")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/options"
            label="Options"
            active={pathname.startsWith("/options")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/pricing"
            label="Pricing"
            active={pathname.startsWith("/pricing")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/membership"
            label="Membership"
            active={pathname.startsWith("/membership")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/faq"
            label="FAQ"
            active={pathname.startsWith("/faq")}
            lightTheme={lightTheme}
          />
          <RollLink
            href="/about"
            label="About"
            active={pathname === "/about"}
            lightTheme={lightTheme}
            className="hidden xl:inline-flex"
          />
        </nav>

        <div className="flex items-center justify-start lg:hidden">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => openDrawer()}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer",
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
          className="relative inline-grid min-h-11 justify-self-center items-center py-1 transition-opacity duration-200 hover:opacity-90"
        >
          <BrandLogo
            variant="horizontal"
            tone="on-dark"
            priority={!lightTheme}
            decorative
            className={cn(
              "col-start-1 row-start-1 h-[17px] w-auto transition-opacity duration-300 min-[375px]:h-[20px] sm:h-[23px] lg:h-[22px] xl:h-[25px] 2xl:h-[27px]",
              lightTheme ? "opacity-0" : "opacity-100"
            )}
          />
          {(lightTheme || hasSeenLightTheme) && (
            <BrandLogo
              variant="horizontal"
              tone="on-light"
              priority={lightTheme}
              decorative
              className={cn(
                "col-start-1 row-start-1 h-[17px] w-auto transition-opacity duration-300 min-[375px]:h-[20px] sm:h-[23px] lg:h-[22px] xl:h-[25px] 2xl:h-[27px]",
                lightTheme ? "opacity-100" : "opacity-0"
              )}
            />
          )}
        </Link>

        {/* Right: Visitor local clock + Search & Advisor + Direct callback trigger + mobile menu */}
        <div className="flex items-center justify-end gap-2.5 lg:gap-4 xl:gap-5">
          {localClock.ready && localClock.headerText && (
            <span
              className={cn(
                "hidden text-[13px] tabular-nums whitespace-nowrap transition-colors duration-300 xl:inline-block",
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
            onClick={() => openConcierge()}
            aria-label="Open Jayant Concierge"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer lg:size-auto lg:min-h-11 lg:gap-1.5 lg:px-3.5 lg:text-[13.5px] lg:font-medium lg:whitespace-nowrap",
              lightTheme
                ? "border-[var(--jc-line-strong)] bg-[var(--jc-paper)]/85 text-[var(--jc-ink)] hover:border-[var(--jc-studio-navy)]"
                : "border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-deep)]/65 text-[var(--jc-ivory)] hover:border-[var(--jc-gold)]"
            )}
          >
            <Compass aria-hidden="true" className="size-4 shrink-0 text-current" />
            <span className="hidden lg:inline">Concierge</span>
          </button>

          <button
            type="button"
            onClick={() => openSearchModal("search")}
            aria-label="Search site or ask Charter Advisor"
            aria-expanded={searchOpen}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer lg:size-auto lg:min-h-11 lg:gap-2 lg:px-3.5 lg:text-[13.5px] lg:font-medium lg:whitespace-nowrap",
              lightTheme
                ? "border-[var(--jc-line-strong)] bg-[var(--jc-paper)]/85 text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                : "border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-deep)]/65 text-[var(--jc-ivory)] hover:border-[var(--jc-gold)]"
            )}
          >
            <Search aria-hidden="true" className="size-4 shrink-0" />
            <span className="hidden lg:inline">Search</span>
          </button>

          <button
            type="button"
            aria-haspopup="dialog"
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

          <button
            type="button"
            data-menu-trigger=""
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => {
              setHasOpenedMobileMenu(true);
              setMobileOpen(true);
            }}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full border transition-colors lg:hidden cursor-pointer",
              lightTheme
                ? "border-[var(--jc-line-strong)] text-[var(--jc-ink)]"
                : "border-[var(--jc-line-dark-strong)] text-[var(--jc-ivory)]"
            )}
          >
            <Menu aria-hidden="true" className="size-4" />
          </button>

          {hasOpenedMobileMenu && (
            <MobileNavSheet
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              brandName={settings.brandName}
              coreLinks={CORE_SERVICE_LINKS.slice(0, 3)}
              onOpenCallback={() => openDrawer()}
              onOpenSearch={() => openSearchModal("search")}
            />
          )}

          {hasOpenedSearch && (
            <CharterSearchAdvisorModal
              open={searchOpen}
              onOpenChange={setSearchOpen}
              initialMode={searchInitialMode}
            />
          )}
        </div>
      </div>
    </header>
  );
}
