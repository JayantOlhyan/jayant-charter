"use client";

import { Compass } from "lucide-react";
import { useConcierge } from "./ConciergeProvider";
import { cn } from "@/lib/utils";

interface ConciergeTriggerButtonProps {
  label?: string;
  variant?: "gold" | "outline-dark" | "outline-light";
  aircraftSlug?: string | null;
  className?: string;
}

export function ConciergeTriggerButton({
  label = "Plan with Jayant Concierge",
  variant = "outline-dark",
  aircraftSlug = null,
  className,
}: ConciergeTriggerButtonProps) {
  const { openConcierge } = useConcierge();

  const variantClass =
    variant === "gold"
      ? "jc-btn-gold"
      : variant === "outline-light"
        ? "jc-btn-outline-light"
        : "jc-btn-outline-dark";

  return (
    <button
      type="button"
      onClick={() => openConcierge({ aircraftSlug })}
      className={cn(variantClass, className)}
    >
      <Compass
        aria-hidden="true"
        className="size-4 shrink-0 text-[var(--jc-studio-champagne)]"
      />
      <span>{label}</span>
    </button>
  );
}
