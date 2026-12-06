"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface DirectoryFilterOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

interface DirectoryFilterBarProps<T extends string> {
  options: readonly DirectoryFilterOption<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  groupLabel: string;
  query: string;
  onQueryChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  align?: "center" | "start";
}

export function DirectoryFilterBar<T extends string>({
  options,
  activeId,
  onSelect,
  groupLabel,
  query,
  onQueryChange,
  searchLabel,
  searchPlaceholder,
  align = "center",
}: DirectoryFilterBarProps<T>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 border-b border-[var(--jc-line-light)] pb-8 lg:flex-row lg:justify-between",
        align === "start" ? "lg:items-start" : "lg:items-center"
      )}
    >
      <div
        role="group"
        aria-label={groupLabel}
        className="flex flex-wrap gap-2"
      >
        {options.map((opt) => {
          const active = activeId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(opt.id)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                active
                  ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                  : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
              )}
            >
              {opt.label}
              {opt.count !== undefined && (
                <>
                  {" "}
                  <span className="ml-1 text-[12px] opacity-75 tabular-nums">
                    ({opt.count})
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="relative w-full shrink-0 lg:max-w-[340px]">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--jc-muted)]"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          className="jc-field pl-10"
        />
      </div>
    </div>
  );
}
