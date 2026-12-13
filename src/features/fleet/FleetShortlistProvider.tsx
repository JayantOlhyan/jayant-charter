"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { Check, Copy, FileDown, Scale, X } from "lucide-react";
import {
  buildCompareSharePath,
  sanitizeCompareSlugs,
  type PublicCatalogueAircraft,
} from "@/lib/aircraft-catalogue";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";

const STORAGE_KEY = "jc_shortlist_v1";

interface FleetShortlistContextValue {
  catalogue: PublicCatalogueAircraft[];
  shortlistSlugs: string[];
  shortlistedItems: PublicCatalogueAircraft[];
  isShortlisted: (slug: string) => boolean;
  toggleShortlist: (slug: string) => void;
  setShortlistFromSlugs: (slugs: string[]) => void;
  clearShortlist: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  compareShareUrl: string;
}

const FleetShortlistContext = createContext<FleetShortlistContextValue>({
  catalogue: [],
  shortlistSlugs: [],
  shortlistedItems: [],
  isShortlisted: () => false,
  toggleShortlist: () => {},
  setShortlistFromSlugs: () => {},
  clearShortlist: () => {},
  compareOpen: false,
  setCompareOpen: () => {},
  compareShareUrl: "/fleet",
});

export function useFleetShortlist() {
  return useContext(FleetShortlistContext);
}

export function FleetShortlistProvider({
  catalogue,
  children,
}: {
  catalogue: PublicCatalogueAircraft[];
  children: React.ReactNode;
}) {
  const { openDrawer } = useCallbackDrawer();
  const [shortlistSlugs, setShortlistSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [fallbackShareUrl, setFallbackShareUrl] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setShortlistSlugs(
            sanitizeCompareSlugs(
              parsed.filter((v): v is string => typeof v === "string"),
              catalogue
            )
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [catalogue]);

  const persist = useCallback((next: string[]) => {
    setShortlistSlugs(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const isShortlisted = useCallback(
    (slug: string) => shortlistSlugs.includes(slug),
    [shortlistSlugs]
  );

  const toggleShortlist = useCallback(
    (slug: string) => {
      const valid = sanitizeCompareSlugs([slug], catalogue);
      if (valid.length === 0) return;
      const target = valid[0]!;
      const next = shortlistSlugs.includes(target)
        ? shortlistSlugs.filter((s) => s !== target)
        : shortlistSlugs.length >= 3
          ? [...shortlistSlugs.slice(1), target]
          : [...shortlistSlugs, target];
      persist(next);
    },
    [catalogue, persist, shortlistSlugs]
  );

  const setShortlistFromSlugs = useCallback(
    (slugs: string[]) => {
      persist(sanitizeCompareSlugs(slugs, catalogue));
    },
    [catalogue, persist]
  );

  const clearShortlist = useCallback(() => {
    persist([]);
    setCompareOpen(false);
  }, [persist]);

  const shortlistedItems = useMemo(
    () =>
      shortlistSlugs
        .map((slug) => catalogue.find((a) => a.slug === slug))
        .filter((a): a is PublicCatalogueAircraft => Boolean(a)),
    [catalogue, shortlistSlugs]
  );

  const compareSharePath = useMemo(
    () => buildCompareSharePath(shortlistSlugs, catalogue),
    [catalogue, shortlistSlugs]
  );

  const handleCopyShare = async () => {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${compareSharePath}`
        : compareSharePath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedShare(true);
      setFallbackShareUrl(null);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      setFallbackShareUrl(fullUrl);
    }
  };

  return (
    <FleetShortlistContext.Provider
      value={{
        catalogue,
        shortlistSlugs,
        shortlistedItems,
        isShortlisted,
        toggleShortlist,
        setShortlistFromSlugs,
        clearShortlist,
        compareOpen,
        setCompareOpen,
        compareShareUrl: compareSharePath,
      }}
    >
      {children}

      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="max-h-[90dvh] max-w-5xl overflow-y-auto border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5 text-[var(--jc-ink)] sm:max-w-5xl sm:p-7">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-serif text-[25px] text-[var(--jc-ink)]">
              <Scale aria-hidden="true" className="size-5 text-[var(--jc-teal)]" />
              <span>Side-by-side aircraft comparison</span>
            </DialogTitle>
            <DialogDescription className="text-[14px] text-[var(--jc-muted)]">
              Illustrative reference specifications across up to 3 shortlisted models. Shareable comparison links contain model IDs only.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              {shortlistedItems.map((item) => (
                <button
                  key={`cmp-chip-${item.slug}`}
                  type="button"
                  onClick={() => toggleShortlist(item.slug)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] px-3 text-[12.5px] font-medium text-[var(--jc-ink)] cursor-pointer hover:border-[var(--jc-teal)]"
                >
                  <span>{item.displayTitle}</span>
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="jc-btn-outline-dark !min-h-10 !px-3.5 !text-[12.5px]"
              >
                {copiedShare ? (
                  <>
                    <Check aria-hidden="true" className="size-3.5 text-[var(--jc-success)]" />
                    <span>Comparison link copied</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" className="size-3.5" />
                    <span>Share comparison</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={clearShortlist}
                className="jc-btn-outline-dark !min-h-10 !px-3.5 !text-[12.5px]"
              >
                Clear
              </button>
            </div>
          </div>

          {fallbackShareUrl && (
            <div className="rounded-[4px] border border-[var(--jc-line-strong)] bg-[var(--jc-stone)] p-3 text-[12.5px]">
              <p className="m-0 font-medium text-[var(--jc-ink)]">
                Copy this model-only comparison link:
              </p>
              <input
                type="text"
                readOnly
                value={fallbackShareUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Shareable comparison URL"
                className="jc-field mt-1.5 w-full px-2.5 py-1.5 text-[12.5px]"
              />
            </div>
          )}

          {shortlistedItems.length === 0 ? (
            <p className="py-8 text-center text-[15px] text-[var(--jc-muted)]">
              Select up to 3 aircraft from the catalogue or detail pages to compare side by side.
            </p>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-label="Side-by-side aircraft comparison table"
              className="jc-responsive-table-wrap mt-2"
            >
              <table className="jc-responsive-table">
                <thead>
                  <tr>
                    <th scope="col">Specification</th>
                    {shortlistedItems.map((item) => (
                      <th key={`th-${item.slug}`} scope="col">
                        <Link
                          href={`/fleet/${item.slug}`}
                          onClick={() => setCompareOpen(false)}
                          className="underline underline-offset-4 hover:text-[var(--jc-teal)]"
                        >
                          {item.displayTitle}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      label: "Classification",
                      get: (a: PublicCatalogueAircraft) => a.classification,
                    },
                    {
                      label: "Sellable seats",
                      get: (a: PublicCatalogueAircraft) =>
                        `${a.seating.sellablePassengerRange} (${a.seating.dgcaListedRange})`,
                    },
                    {
                      label: "Cabin height & fit",
                      get: (a: PublicCatalogueAircraft) =>
                        `${a.cabin.heightLabelMetric} (${a.cabin.heightLabelImperial})`,
                    },
                    {
                      label: "Cabin width x length",
                      get: (a: PublicCatalogueAircraft) =>
                        `${a.cabin.widthLabelMetric} x ${a.cabin.lengthLabelMetric}`,
                    },
                    {
                      label: "Baggage hold",
                      get: (a: PublicCatalogueAircraft) =>
                        `${a.baggage.volumeLabelMetric} (${a.baggage.weightLimitLabel})`,
                    },
                    {
                      label: "Max published range",
                      get: (a: PublicCatalogueAircraft) => a.performance.rangeLabelMetric,
                    },
                    {
                      label: "Cruise speed",
                      get: (a: PublicCatalogueAircraft) => a.performance.cruiseSpeedLabel,
                    },
                    {
                      label: "MTOW",
                      get: (a: PublicCatalogueAircraft) => a.weights.mtowLabelMetric,
                    },
                    {
                      label: "Powerplant",
                      get: (a: PublicCatalogueAircraft) => a.performance.powerplant,
                    },
                    {
                      label: "Lavatory",
                      get: (a: PublicCatalogueAircraft) =>
                        a.amenities.find((x) => x.key === "lavatory")?.detail ||
                        "Confirm per tail",
                    },
                    {
                      label: "Operator verification",
                      get: (a: PublicCatalogueAircraft) =>
                        a.helicopterOps
                          ? a.helicopterOps.landingConsiderations[0]!
                          : a.unknownFields[0]!,
                    },
                  ].map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      {shortlistedItems.map((item) => (
                        <td
                          key={`${row.label}-${item.slug}`}
                          data-label={item.displayTitle}
                        >
                          {row.get(item)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Actions</th>
                    {shortlistedItems.map((item) => (
                      <td key={`act-${item.slug}`} data-label={item.displayTitle}>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={item.pdfDownloadUrl}
                            download={`jayant-charter-${item.slug}-dossier.pdf`}
                            className="jc-btn-outline-dark !min-h-9 !px-3 !text-[12px]"
                          >
                            <FileDown aria-hidden="true" className="size-3.5" />
                            <span>PDF</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setCompareOpen(false);
                              openDrawer({
                                service: item.inquiryServiceKey,
                                aircraftId: item.id,
                                topic: `${item.displayTitle} Availability Check`,
                              });
                            }}
                            className="jc-btn-gold !min-h-9 !px-3 !text-[12px]"
                          >
                            Check availability
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </FleetShortlistContext.Provider>
  );
}
