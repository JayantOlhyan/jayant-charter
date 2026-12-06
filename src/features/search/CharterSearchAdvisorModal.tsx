"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Compass,
  Loader2,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import { useModalFocus } from "@/lib/use-modal-focus";
import type { InquiryPrefillOptions } from "@/lib/inquire-links";
import type {
  SearchFilterGroup,
  SearchHit,
  SearchResponsePayload,
} from "@/server/search-index";
import type {
  AdvisorResponsePayload,
} from "@/server/charter-advisor";
import { cn } from "@/lib/utils";

interface CharterSearchAdvisorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode?: "search" | "advisor";
}

const FILTER_GROUPS: Array<{ id: SearchFilterGroup; label: string }> = [
  { id: "all", label: "All" },
  { id: "faqs", label: "FAQs" },
  { id: "services", label: "Services" },
  { id: "fleet", label: "Fleet & 3D" },
  { id: "pricing", label: "Pricing & Membership" },
  { id: "hubs", label: "Hubs & Routes" },
  { id: "policies", label: "Policies" },
];

const QUICK_SEARCH_CHIPS = [
  "Pricing per hour",
  "Cancellation refund",
  "Pets in cabin",
  "JC 100 membership",
  "Political helicopter",
  "London flights",
];

const MISSION_OPTIONS = [
  { value: "executive-business", label: "Executive / Business" },
  { value: "wedding-celebration", label: "Wedding / Celebration" },
  { value: "political-campaign", label: "Political Campaign" },
  { value: "group-delegation", label: "Group / Delegation" },
  { value: "medical-evacuation", label: "Medical Evacuation" },
  { value: "cargo-aog", label: "Cargo / AOG Freight" },
  { value: "frequent-annual", label: "Frequent Annual Flyer" },
] as const;

const PASSENGER_OPTIONS = [
  { value: "1-4", label: "1 to 4" },
  { value: "5-8", label: "5 to 8" },
  { value: "9-16", label: "9 to 16" },
  { value: "22-50", label: "22 to 50" },
  { value: "50-180+", label: "50 to 180+" },
] as const;

const DISTANCE_OPTIONS = [
  { value: "short-hop", label: "Short hop / helipad (<600 km)" },
  { value: "regional-domestic", label: "Domestic / regional jet" },
  { value: "international", label: "International sector" },
  { value: "annual-50-plus", label: "50+ hours / year" },
] as const;

interface AdvisorTurn {
  id: string;
  prompt: string;
  payload: AdvisorResponsePayload;
}

function FormattedAnswerText({ text }: { text: string }) {
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  return (
    <div className="space-y-2 text-[14.5px] leading-relaxed text-[var(--jc-ink)]">
      {lines.map((line, i) => {
        const trimmed = line.trim().replace(/^-\s+/, "");
        const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
        const isBullet = line.trim().startsWith("- ");
        return (
          <p key={`${i}-${trimmed.slice(0, 12)}`} className={cn("m-0", isBullet && "pl-3 border-l-2 border-[var(--jc-gold-muted)]")}>
            {parts.map((part, pIdx) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={pIdx} className="font-semibold text-[var(--jc-ink)]">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <span key={pIdx}>{part}</span>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export function CharterSearchAdvisorModal({
  open,
  onOpenChange,
  initialMode = "search",
}: CharterSearchAdvisorModalProps) {
  const router = useRouter();
  const { openDrawer } = useCallbackDrawer();
  const titleId = useId();
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const searchTabRef = useRef<HTMLButtonElement>(null);
  const advisorTabRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const advisorInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"search" | "advisor">(initialMode);

  // Search state
  const [query, setQuery] = useState("");
  const [filterGroup, setFilterGroup] = useState<SearchFilterGroup>("all");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchRetryTick, setSearchRetryTick] = useState(0);
  const [searchData, setSearchData] = useState<SearchResponsePayload | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Advisor state
  const [advisorQuery, setAdvisorQuery] = useState("");
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [advisorTurns, setAdvisorTurns] = useState<AdvisorTurn[]>([]);
  const [mission, setMission] =
    useState<(typeof MISSION_OPTIONS)[number]["value"]>("executive-business");
  const [passengers, setPassengers] =
    useState<(typeof PASSENGER_OPTIONS)[number]["value"]>("5-8");
  const [distance, setDistance] =
    useState<(typeof DISTANCE_OPTIONS)[number]["value"]>("regional-domestic");
  const [routeHint, setRouteHint] = useState("");

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, open]);

  const closeDialog = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  // Trap focus, mark background landmarks inert, close on Escape, and restore focus on close
  useModalFocus({
    isOpen: open,
    containerRef: dialogPanelRef,
    initialFocusRef: initialMode === "advisor" ? advisorInputRef : searchInputRef,
    onClose: closeDialog,
  });

  // Body scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.setAttribute("data-lenis-prevent", "");

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.removeAttribute("data-lenis-prevent");
    };
  }, [open]);

  // Debounced hybrid vector search with timeout & offline handling
  useEffect(() => {
    if (!open || mode !== "search") return;

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setSearchLoading(false);
      setSearchError(
        "You appear to be offline. Reconnect to search the charter catalog."
      );
      return;
    }

    const controller = new AbortController();
    let timedOut = false;
    let timeoutId: number | null = null;
    const delay = query.trim() ? 160 : 0;

    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 12000);

      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            category: filterGroup,
            limit: 10,
          }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as SearchResponsePayload;
          setSearchData(data);
          setSearchError(null);
          setActiveIndex(0);
        } else {
          setSearchError(
            res.status === 429
              ? "Too many search requests in a short window. Please wait a moment and retry."
              : "Search is temporarily unavailable. Please try again."
          );
        }
      } catch {
        if (timedOut) {
          setSearchError(
            "Search request timed out. Check your connection and retry."
          );
        } else if (!controller.signal.aborted) {
          setSearchError(
            "Unable to reach search right now. Check your connection and retry."
          );
        }
      } finally {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        if (!controller.signal.aborted || timedOut) {
          setSearchLoading(false);
        }
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [filterGroup, mode, open, query, searchRetryTick]);

  const handleOpenCallback = useCallback(
    (prefill?: InquiryPrefillOptions) => {
      onOpenChange(false);
      window.setTimeout(() => {
        openDrawer(prefill);
      }, 60);
    },
    [onOpenChange, openDrawer]
  );

  const askAdvisorQuestion = useCallback(async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 2) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setAdvisorError(
        "You appear to be offline. Reconnect to ask the Charter Advisor."
      );
      return;
    }

    setAdvisorLoading(true);
    setAdvisorError(null);
    setAdvisorQuery("");

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "qa", query: trimmed }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => ({}))) as AdvisorResponsePayload & {
        message?: string;
      };
      if (!res.ok) {
        setAdvisorError(data.message || "Could not process question right now.");
        return;
      }
      setAdvisorTurns((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          prompt: trimmed,
          payload: data,
        },
        ...prev,
      ]);
    } catch {
      setAdvisorError(
        timedOut
          ? "The advisor request timed out. Please try again."
          : "Network interruption. Please try again."
      );
    } finally {
      window.clearTimeout(timeoutId);
      setAdvisorLoading(false);
    }
  }, []);

  const runDecisionWizard = useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setAdvisorError(
        "You appear to be offline. Reconnect to run the charter recommendation."
      );
      return;
    }

    setAdvisorLoading(true);
    setAdvisorError(null);
    const missionLabel =
      MISSION_OPTIONS.find((m) => m.value === mission)?.label || mission;
    const distLabel =
      DISTANCE_OPTIONS.find((d) => d.value === distance)?.label || distance;
    const promptSummary = `Help me decide: ${missionLabel} · ${passengers} guests · ${distLabel}${routeHint.trim() ? ` · ${routeHint.trim()}` : ""}`;

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "decide",
          mission,
          passengers,
          distance,
          route: routeHint.trim(),
        }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => ({}))) as AdvisorResponsePayload & {
        message?: string;
      };
      if (!res.ok) {
        setAdvisorError(data.message || "Could not generate recommendation.");
        return;
      }
      setAdvisorTurns((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          prompt: promptSummary,
          payload: data,
        },
        ...prev,
      ]);
    } catch {
      setAdvisorError(
        timedOut
          ? "The recommendation request timed out. Please try again."
          : "Network interruption. Please try again."
      );
    } finally {
      window.clearTimeout(timeoutId);
      setAdvisorLoading(false);
    }
  }, [distance, mission, passengers, routeHint]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const results = searchData?.results ?? [];
    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      const selected = results[activeIndex];
      if (selected) {
        e.preventDefault();
        onOpenChange(false);
        router.push(selected.href);
      }
    }
  };

  const handleTabListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      let nextMode: "search" | "advisor" = mode;
      if (e.key === "Home") nextMode = "search";
      else if (e.key === "End") nextMode = "advisor";
      else nextMode = mode === "search" ? "advisor" : "search";
      setMode(nextMode);
      window.requestAnimationFrame(() => {
        if (nextMode === "search") searchTabRef.current?.focus();
        else advisorTabRef.current?.focus();
      });
    }
  };

  if (!open || typeof document === "undefined") return null;

  const results: SearchHit[] = searchData?.results ?? [];

  return createPortal(
    <div
      id="jayant-search-advisor-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[70] flex items-start justify-center p-3 pt-12 sm:p-6 sm:pt-16"
    >
      <div
        onClick={closeDialog}
        aria-hidden="true"
        className="fixed inset-0 bg-[var(--jc-scrim-dark)] backdrop-blur-sm"
      />

      <div
        ref={dialogPanelRef}
        data-surface="light"
        className="jc-drawer-sheet relative z-10 flex max-h-[84svh] w-full max-w-[880px] flex-col overflow-hidden rounded-[22px] border border-[var(--jc-line-light)] bg-[var(--jc-ivory)] text-[var(--jc-ink)]"
      >
        {/* Top Bar: Mode Switcher + Close */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="sr-only">
              Search Jayant Charter and Sandboxed Charter Advisor
            </h2>
            <div
              role="tablist"
              aria-label="Search or Sandboxed Advisor"
              onKeyDown={handleTabListKeyDown}
              className="inline-flex rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] p-1"
            >
              <button
                ref={searchTabRef}
                id={`${titleId}-tab-search`}
                type="button"
                role="tab"
                aria-selected={mode === "search"}
                aria-controls={`${titleId}-panel-search`}
                tabIndex={mode === "search" ? 0 : -1}
                onClick={() => setMode("search")}
                className={cn(
                  "inline-flex min-h-9 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium transition-colors cursor-pointer",
                  mode === "search"
                    ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ink)] hover:opacity-80"
                )}
              >
                <Search aria-hidden="true" className="size-3.5" />
                <span>Search site</span>
              </button>
              <button
                ref={advisorTabRef}
                id={`${titleId}-tab-advisor`}
                type="button"
                role="tab"
                aria-selected={mode === "advisor"}
                aria-controls={`${titleId}-panel-advisor`}
                tabIndex={mode === "advisor" ? 0 : -1}
                onClick={() => setMode("advisor")}
                className={cn(
                  "inline-flex min-h-9 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium transition-colors cursor-pointer",
                  mode === "advisor"
                    ? "bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "text-[var(--jc-ink)] hover:opacity-80"
                )}
              >
                <Compass aria-hidden="true" className="size-3.5" />
                <span>Charter advisor</span>
                <span className="hidden rounded-full bg-[var(--jc-gold)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--jc-teal)] sm:inline-block">
                  Sandboxed
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[12px] text-[var(--jc-muted)] sm:inline">
              {searchData?.engine === "hybrid-gemini-vector"
                ? "Gemini + BM25 vector search"
                : "Hybrid semantic search"}
            </span>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close search and advisor"
              className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] transition-colors hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)] cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {mode === "search" ? (
            <div
              role="tabpanel"
              id={`${titleId}-panel-search`}
              aria-labelledby={`${titleId}-tab-search`}
              className="space-y-5"
            >
              {/* Search Input */}
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
                />
                <Input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  aria-label="Search anything across Jayant Charter"
                  placeholder="Ask any question or search aircraft, pricing, membership, routes, pets, safety..."
                  className="jc-field pl-11 pr-24"
                />
                {searchLoading && (
                  <Loader2
                    aria-hidden="true"
                    className="absolute right-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-[var(--jc-muted)]"
                  />
                )}
              </div>

              {/* Filter Pills */}
              <div
                role="group"
                aria-label="Filter search results"
                className="flex flex-wrap gap-2"
              >
                {FILTER_GROUPS.map((grp) => {
                  const active = filterGroup === grp.id;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilterGroup(grp.id)}
                      className={cn(
                        "min-h-9 rounded-full border px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                        active
                          ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                          : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                      )}
                    >
                      {grp.label}
                    </button>
                  );
                })}
              </div>

              {/* Quick Starter Prompts */}
              {!query.trim() && (
                <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                  <span className="text-[var(--jc-muted)]">Try searching:</span>
                  {QUICK_SEARCH_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setQuery(chip)}
                      className="rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-3 py-1 text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {/* Air Taxi Clarification Notice */}
              {searchData?.notice && (
                <div
                  role="status"
                  className="rounded-[12px] border border-[var(--jc-gold-muted)] bg-[var(--jc-stone)] px-4 py-3 text-[13.5px] leading-relaxed text-[var(--jc-ink)]"
                >
                  {searchData.notice}
                </div>
              )}

              {/* Search Error Banner */}
              {searchError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--jc-danger-border)] bg-[var(--jc-danger-bg)] px-4 py-3 text-[13.5px] text-[var(--jc-danger)]"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
                    <span>{searchError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchRetryTick((n) => n + 1)}
                    className="rounded-full border border-[var(--jc-danger-border)] bg-[var(--jc-paper)] px-3 py-1 text-[12.5px] font-semibold text-[var(--jc-danger)] hover:bg-[var(--jc-danger)] hover:text-[var(--jc-ivory)] cursor-pointer"
                  >
                    Retry search
                  </button>
                </div>
              )}

              {/* Search Results */}
              {results.length === 0 && query.trim() && !searchLoading && !searchError ? (
                <div className="rounded-[16px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-7 text-center">
                  <p className="m-0 font-serif text-[22px] text-[var(--jc-ink)]">
                    No direct catalog entry matched &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-2 text-[14.5px] text-[var(--jc-muted)]">
                    Switch to the Sandboxed Charter Advisor for guided aircraft recommendations, or ask Jayant directly.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("advisor");
                        void askAdvisorQuestion(query);
                      }}
                      className="jc-btn-teal !min-h-10 !text-[13.5px]"
                    >
                      Ask Sandboxed Advisor
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenCallback({
                          service: "decide",
                          topic: query.slice(0, 80),
                        })
                      }
                      className="jc-btn-outline-dark !min-h-10 !text-[13.5px]"
                    >
                      Request a callback
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((item, idx) => {
                    const highlighted = idx === activeIndex;
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "rounded-[14px] border bg-[var(--jc-paper)] p-4 transition-colors sm:p-5",
                          highlighted
                            ? "border-[var(--jc-teal)]"
                            : "border-[var(--jc-line-light)] hover:border-[var(--jc-line-strong)]"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[11.5px] font-medium text-[var(--jc-ink)]"
                            >
                              {item.category}
                            </Badge>
                            {query.trim() && (
                              <span className="text-[11.5px] text-[var(--jc-muted)]">
                                {item.matchReason}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setMode("advisor");
                                void askAdvisorQuestion(item.title);
                              }}
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--jc-muted)] hover:text-[var(--jc-ink)] cursor-pointer"
                            >
                              <MessageSquareText aria-hidden="true" className="size-3.5" />
                              <span>Ask advisor</span>
                            </button>
                            <Link
                              href={item.href}
                              onClick={() => onOpenChange(false)}
                              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--jc-teal)] underline underline-offset-4"
                            >
                              <span>Open</span>
                              <ArrowRight aria-hidden="true" className="size-3.5" />
                            </Link>
                          </div>
                        </div>

                        <Link
                          href={item.href}
                          onClick={() => onOpenChange(false)}
                          className="mt-2 block font-serif text-[19px] leading-snug text-[var(--jc-ink)] hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1.5 mb-0 line-clamp-2 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                          {item.snippet}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {query.trim().length >= 3 && results.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-4 py-3 text-[13.5px]">
                  <span className="text-[var(--jc-ink)]">
                    Want a tailored recommendation or direct answer for{" "}
                    <strong>&ldquo;{query.trim()}&rdquo;</strong>?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("advisor");
                      void askAdvisorQuestion(query);
                    }}
                    className="font-semibold text-[var(--jc-teal)] underline underline-offset-4 cursor-pointer"
                  >
                    Ask Sandboxed Charter Advisor
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              role="tabpanel"
              id={`${titleId}-panel-advisor`}
              aria-labelledby={`${titleId}-tab-advisor`}
              className="space-y-6"
            >
              {/* Sandbox Guardrail Notice */}
              <div className="flex items-start gap-3 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-4 py-3 text-[13px] leading-relaxed text-[var(--jc-muted)]">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[var(--jc-teal)]"
                />
                <span>
                  <strong className="font-semibold text-[var(--jc-ink)]">
                    Sandboxed Charter Advisor:
                  </strong>{" "}
                  Strictly grounded in Jayant Charter&apos;s verified fleet, pricing, membership, and policy catalog. It never invents availability or binding quotes, and keeps your privacy protected (do not enter passport or card numbers).
                </span>
              </div>

              {/* Guided Help Me Decide Wizard */}
              <div className="rounded-[16px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5">
                <div className="flex items-center gap-2">
                  <Sparkles aria-hidden="true" className="size-4 text-[var(--jc-gold-muted)]" />
                  <h3 className="m-0 font-serif text-[20px] text-[var(--jc-ink)]">
                    Help me decide the right charter
                  </h3>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${titleId}-mission`}
                      className="block text-[12.5px] font-semibold text-[var(--jc-ink)]"
                    >
                      Mission type
                    </label>
                    <select
                      id={`${titleId}-mission`}
                      value={mission}
                      onChange={(e) =>
                        setMission(
                          e.target.value as (typeof MISSION_OPTIONS)[number]["value"]
                        )
                      }
                      className="jc-field mt-1.5 w-full px-3 text-[14px]"
                    >
                      {MISSION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`${titleId}-passengers`}
                      className="block text-[12.5px] font-semibold text-[var(--jc-ink)]"
                    >
                      Passengers
                    </label>
                    <select
                      id={`${titleId}-passengers`}
                      value={passengers}
                      onChange={(e) =>
                        setPassengers(
                          e.target.value as (typeof PASSENGER_OPTIONS)[number]["value"]
                        )
                      }
                      className="jc-field mt-1.5 w-full px-3 text-[14px]"
                    >
                      {PASSENGER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`${titleId}-distance`}
                      className="block text-[12.5px] font-semibold text-[var(--jc-ink)]"
                    >
                      Trip scope / annual usage
                    </label>
                    <select
                      id={`${titleId}-distance`}
                      value={distance}
                      onChange={(e) =>
                        setDistance(
                          e.target.value as (typeof DISTANCE_OPTIONS)[number]["value"]
                        )
                      }
                      className="jc-field mt-1.5 w-full px-3 text-[14px]"
                    >
                      {DISTANCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`${titleId}-route`}
                      className="block text-[12.5px] font-semibold text-[var(--jc-ink)]"
                    >
                      Route or city (optional)
                    </label>
                    <Input
                      id={`${titleId}-route`}
                      type="text"
                      value={routeHint}
                      onChange={(e) => setRouteHint(e.target.value)}
                      placeholder="e.g. Delhi to Udaipur or Mumbai to London"
                      className="jc-field mt-1.5"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={advisorLoading}
                    onClick={() => void runDecisionWizard()}
                    className="jc-btn-teal !min-h-11 !text-[14px]"
                  >
                    {advisorLoading ? "Checking catalog..." : "Get grounded recommendation"}
                  </button>
                  <span className="text-[12.5px] text-[var(--jc-muted)]">
                    Includes 1-click prefill into the Callback Drawer
                  </span>
                </div>
              </div>

              {/* Grounded Q&A Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void askAdvisorQuestion(advisorQuery);
                }}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <Input
                  ref={advisorInputRef}
                  type="text"
                  value={advisorQuery}
                  onChange={(e) => setAdvisorQuery(e.target.value)}
                  maxLength={400}
                  aria-label="Ask the sandboxed charter advisor"
                  placeholder="Ask any charter question (pricing, JC 100 vs JC 200, cancellation, pets, helipads...)"
                  className="jc-field flex-1"
                />
                <button
                  type="submit"
                  disabled={advisorLoading || advisorQuery.trim().length < 2}
                  className="jc-btn-teal sm:!min-w-[120px]"
                >
                  {advisorLoading ? "Thinking..." : "Ask"}
                </button>
              </form>

              {advisorError && (
                <p role="alert" className="m-0 text-[13.5px] text-[var(--jc-danger)]">
                  {advisorError}
                </p>
              )}

              {/* Advisor Responses */}
              {advisorTurns.length > 0 && (
                <div className="space-y-4">
                  {advisorTurns.map((turn) => (
                    <article
                      key={turn.id}
                      className="rounded-[16px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                        <p className="m-0 text-[13.5px] font-semibold text-[var(--jc-ink)]">
                          {turn.prompt}
                        </p>
                        <span className="text-[11.5px] text-[var(--jc-muted)]">
                          {turn.payload.engine === "sandbox-grounded-gemini"
                            ? "Gemini Sandbox (Catalog Grounded)"
                            : "Deterministic Catalog Sandbox"}
                        </span>
                      </div>

                      <FormattedAnswerText text={turn.payload.answer} />

                      {turn.payload.recommendation && (
                        <div className="rounded-[12px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-4 space-y-2.5">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-[13.5px]">
                            <div>
                              <span className="block text-[12px] text-[var(--jc-muted)]">
                                Recommended aircraft
                              </span>
                              <strong className="text-[var(--jc-ink)]">
                                {turn.payload.recommendation.aircraftClass}
                              </strong>
                            </div>
                            <div>
                              <span className="block text-[12px] text-[var(--jc-muted)]">
                                Charter program
                              </span>
                              <strong className="text-[var(--jc-ink)]">
                                {turn.payload.recommendation.programMatch}
                              </strong>
                            </div>
                            <div>
                              <span className="block text-[12px] text-[var(--jc-muted)]">
                                Indicative baseline
                              </span>
                              <strong className="text-[var(--jc-ink)]">
                                {turn.payload.recommendation.indicativeBudget}
                              </strong>
                            </div>
                          </div>
                          <ul className="m-0 list-disc space-y-1 pl-5 text-[13px] text-[var(--jc-muted)]">
                            {turn.payload.recommendation.notes.map((n) => (
                              <li key={n}>{n}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {turn.payload.citations.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[12.5px]">
                          <span className="text-[var(--jc-muted)]">Verified pages:</span>
                          {turn.payload.citations.map((cit) => (
                            <Link
                              key={`${cit.href}-${cit.title}`}
                              href={cit.href}
                              onClick={() => onOpenChange(false)}
                              className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-ivory)] px-3 py-1 font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                            >
                              {cit.title}
                            </Link>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-light)] pt-3">
                        <div className="flex flex-wrap gap-2">
                          {turn.payload.followUps.slice(0, 2).map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => void askAdvisorQuestion(f)}
                              className="rounded-full border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-3 py-1 text-[12px] text-[var(--jc-ink)] hover:border-[var(--jc-teal)] cursor-pointer"
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenCallback(turn.payload.prefill)}
                          className="jc-btn-teal !min-h-10 !px-4 !text-[13px]"
                        >
                          Request callback with this plan
                        </button>
                      </div>

                      <p className="m-0 text-[11.5px] leading-snug text-[var(--jc-muted)]">
                        {turn.payload.disclaimer}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
