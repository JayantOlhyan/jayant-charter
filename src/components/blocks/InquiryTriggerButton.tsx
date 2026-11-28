"use client";

import Link from "next/link";
import { useCallbackDrawer } from "@/components/layout/CallbackDrawerProvider";
import type { InquiryPrefillOptions } from "@/lib/inquire-links";
import { cn } from "@/lib/utils";

interface InquiryTriggerButtonProps {
  label: string;
  prefill?: InquiryPrefillOptions;
  fallbackHref?: string;
  variant?: "gold" | "teal" | "outline-light" | "outline-dark" | "link";
  className?: string;
}

/**
 * Connects any static Server Component landing page (services, hubs, corridors)
 * directly to the global slide-up Inquiry Center drawer with pre-filled context.
 */
export function InquiryTriggerButton({
  label,
  prefill,
  fallbackHref,
  variant = "gold",
  className,
}: InquiryTriggerButtonProps) {
  const { openDrawer } = useCallbackDrawer();

  const variantClass =
    variant === "gold"
      ? "jc-btn-gold"
      : variant === "teal"
        ? "jc-btn-teal"
        : variant === "outline-light"
          ? "jc-btn-outline-light"
          : variant === "outline-dark"
            ? "jc-btn-outline-dark"
            : "inline-flex min-h-11 items-center text-[14px] font-semibold underline underline-offset-4 cursor-pointer";

  if (fallbackHref) {
    return (
      <Link href={fallbackHref} className={cn(variantClass, className)}>
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openDrawer(prefill)}
      className={cn(variantClass, className)}
    >
      {label}
    </button>
  );
}
