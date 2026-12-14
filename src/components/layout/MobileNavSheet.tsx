"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useSmoothScroll } from "@/features/scroll/SmoothScrollProvider";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileNavSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandName: string;
  coreLinks: ReadonlyArray<{ href: string; label: string; detail: string }>;
  onOpenCallback: () => void;
  onOpenSearch: () => void;
}

export function MobileNavSheet({
  open,
  onOpenChange,
  brandName,
  coreLinks,
  onOpenCallback,
  onOpenSearch,
}: MobileNavSheetProps) {
  const { lockScroll, unlockScroll } = useSmoothScroll();

  useEffect(() => {
    if (!open) return;
    lockScroll();
    return () => unlockScroll();
  }, [lockScroll, open, unlockScroll]);

  const closeSheet = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        data-surface="dark"
        className="data-[side=right]:w-[min(94vw,360px)]! [&_[data-slot=sheet-close]]:size-11 [&_[data-slot=sheet-close]]:top-2 [&_[data-slot=sheet-close]]:right-2 border-l border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)] text-[var(--jc-ivory)]"
      >
        <SheetHeader className="border-b border-[var(--jc-line-dark)] shrink-0 pl-5 pr-16 py-5 text-left">
          <SheetTitle className="flex items-center">
            <BrandLogo
              variant="horizontal"
              tone="on-dark"
              decorative
              className="h-[20px] w-auto max-w-full object-contain"
            />
            <span className="sr-only">{brandName}</span>
          </SheetTitle>
        </SheetHeader>

        <nav
          aria-label="Mobile"
          className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain [&>*]:shrink-0 px-4 py-4 sm:py-5"
        >
          <button
            type="button"
            onClick={() => {
              closeSheet();
              onOpenSearch();
            }}
            className="mb-2 flex py-3 min-h-12 items-center justify-between rounded-[6px] border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] px-3 text-[15px] font-medium text-[var(--jc-ivory)] cursor-pointer"
          >
            <span>Search &amp; ask an advisor</span>
          </button>

          <Link
            href="/services"
            onClick={closeSheet}
            className="flex min-h-12 items-center justify-between rounded-[6px] px-3 text-[16px] font-semibold text-[var(--jc-gold)] hover:bg-[var(--jc-teal)]"
          >
            <span>All 18 charter services</span>
          </Link>

          {coreLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeSheet}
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
            href="/fleet"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Fleet &amp; safety
          </Link>
          <Link
            href="/options"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Travel options
          </Link>
          <Link
            href="/pricing"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Pricing
          </Link>
          <Link
            href="/membership"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Jayant Privé membership
          </Link>
          <Link
            href="/faq"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Charter FAQs
          </Link>
          <Link
            href="/destinations"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Global aviation hubs
          </Link>
          <Link
            href="/routes"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Charter corridors
          </Link>
          <Link
            href="/aircraft"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Explore aircraft 3D
          </Link>
          <Link
            href="/how-it-works"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            How it works
          </Link>
          <Link
            href="/about"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            About
          </Link>
          <Link
            href="/contact"
            onClick={closeSheet}
            className="flex min-h-12 items-center rounded-[6px] px-3 text-[16px] text-[var(--jc-ivory)] hover:bg-[var(--jc-teal)]"
          >
            Contact
          </Link>

          <div className="mt-auto pt-6">
            <button
              type="button"
              onClick={() => {
                closeSheet();
                onOpenCallback();
              }}
              className="jc-btn-gold w-full"
            >
              Request a callback
            </button>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
