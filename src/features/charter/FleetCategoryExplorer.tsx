"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CharterCatalog, MediaAsset } from "@/content/schemas";
import { MediaPicture } from "@/components/media/MediaPicture";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type FleetCategoryItem = CharterCatalog["fleetCategories"][number];

interface FleetCategoryExplorerProps {
  categories: FleetCategoryItem[];
  mediaById: Record<string, MediaAsset>;
  compact?: boolean;
}

const FILTER_TABS = ["All", "Helicopters", "Jets", "Airliners"] as const;

export function FleetCategoryExplorer({
  categories,
  mediaById,
  compact = false,
}: FleetCategoryExplorerProps) {
  const [activeFilter, setActiveFilter] =
    useState<(typeof FILTER_TABS)[number]>("All");

  const visibleCategories = useMemo(() => {
    if (activeFilter === "All") return categories;
    return categories.filter((c) => c.category === activeFilter);
  }, [activeFilter, categories]);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter aircraft categories"
        className="flex flex-wrap gap-2.5"
      >
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveFilter(tab)}
              className={cn(
                "min-h-11 rounded-full border px-5 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                active
                  ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                  : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
              )}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.map((item) => {
          const media = mediaById[item.mediaId];
          const isStudioRender = media?.type === "render";
          return (
            <article
              key={item.id}
              className="jc-editorial-card flex flex-col overflow-hidden border border-[var(--jc-line-light)]"
            >
              {media && (
                <div
                  className={cn(
                    "relative overflow-hidden border-b border-[var(--jc-line-light)]",
                    isStudioRender
                      ? "jc-stage-daylight flex aspect-[16/10] items-center justify-center p-5"
                      : "aspect-[16/10] bg-[var(--jc-stone)]"
                  )}
                >
                  <MediaPicture
                    src={media.path}
                    sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 420px"
                    alt={media.alt}
                    width={media.width}
                    height={media.height}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      isStudioRender
                        ? "jc-aircraft-shadow-light max-h-full w-full object-contain"
                        : "size-full object-cover"
                    )}
                  />
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="border-[var(--jc-line-strong)] bg-[var(--jc-stone)] text-[12px] font-medium text-[var(--jc-ink)]"
                    >
                      {item.tag}
                    </Badge>
                    <span className="text-[12.5px] font-medium text-[var(--jc-muted)]">
                      {item.category}
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-serif text-[24px] leading-snug text-[var(--jc-ink)]">
                    {item.name}
                  </h3>

                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                    {item.blurb}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--jc-line-light)] pt-4 text-[13.5px]">
                    <div>
                      <dt className="text-[var(--jc-muted)]">Capacity</dt>
                      <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                        {item.seats}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--jc-muted)]">Typical range</dt>
                      <dd className="mt-0.5 m-0 font-semibold text-[var(--jc-ink)] tabular-nums">
                        {item.range}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-light)] pt-4">
                  <InquiryTriggerButton
                    label="Charter this"
                    variant="teal"
                    className="!min-h-10 !px-4 !text-[13px]"
                    prefill={{
                      service: item.inquiryServiceKey,
                      topic: `${item.name} (${item.seats})`,
                    }}
                  />
                  {!compact ? (
                    <Link
                      href={`/services/${item.serviceSlug}`}
                      className="text-[13.5px] font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
                    >
                      Service guide
                    </Link>
                  ) : (
                    <Link
                      href={`/services/${item.serviceSlug}`}
                      className="text-[13.5px] font-medium text-[var(--jc-muted)] underline underline-offset-4 hover:text-[var(--jc-ink)]"
                    >
                      Guide
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
