"use client";

import { useState } from "react";
import Link from "next/link";
import type { CharterCatalog, MediaAsset } from "@/content/schemas";
import { MediaPicture } from "@/components/media/MediaPicture";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { cn } from "@/lib/utils";

type WhoWeFlyItem = CharterCatalog["whoWeFly"][number];

interface WhoWeFlyTabsProps {
  items: WhoWeFlyItem[];
  mediaById: Record<string, MediaAsset>;
}

export function WhoWeFlyTabs({ items, mediaById }: WhoWeFlyTabsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  if (!activeItem) return null;
  const activeMedia = mediaById[activeItem.mediaId];

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
      <div
        role="tablist"
        aria-label="Mission categories"
        className="divide-y divide-[var(--jc-line-light)] border-y border-[var(--jc-line-light)]"
      >
        {items.map((item) => {
          const isActive = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "flex min-h-16 w-full items-center justify-between gap-4 px-2 py-4 text-left transition-colors cursor-pointer",
                isActive
                  ? "text-[var(--jc-ink)]"
                  : "text-[var(--jc-muted)] hover:text-[var(--jc-ink)]"
              )}
            >
              <span className="font-serif text-[22px] sm:text-[25px]">
                {item.label}
              </span>
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-[12.5px] font-medium tabular-nums transition-colors",
                  isActive
                    ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-muted)]"
                )}
              >
                {item.number}
              </span>
            </button>
          );
        })}
      </div>

      <article
        id={`panel-${activeItem.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeItem.id}`}
        className="jc-editorial-card overflow-hidden border border-[var(--jc-line-light)]"
      >
        {activeMedia && (
          <div className="aspect-[16/9] overflow-hidden border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)]">
            <MediaPicture
              src={activeMedia.path}
              sizes="(max-width: 1023px) 92vw, 640px"
              alt={activeMedia.alt}
              width={activeMedia.width}
              height={activeMedia.height}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
            {activeItem.number} · Operational profile
          </p>
          <h3 className="mt-2 font-serif text-[28px] leading-snug text-[var(--jc-ink)]">
            {activeItem.label}
          </h3>
          <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
            {activeItem.text}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[var(--jc-line-light)] pt-5">
            <InquiryTriggerButton
              label="Request a quote"
              variant="teal"
              prefill={{
                service: activeItem.inquiryServiceKey,
                topic: activeItem.label,
              }}
            />
            <Link
              href={`/services/${activeItem.serviceSlug}`}
              className="text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
            >
              Read dedicated mission guide
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
