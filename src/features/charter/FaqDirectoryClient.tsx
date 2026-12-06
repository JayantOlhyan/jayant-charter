"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { FaqItem } from "@/content/schemas";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

interface FaqDirectoryClientProps {
  faqs: FaqItem[];
}

const FAQ_CATEGORIES = [
  { id: "all", label: "All questions" },
  { id: "faq-pricing", label: "Pricing, ferry & GST" },
  { id: "faq-membership", label: "Jayant Prive membership" },
  { id: "faq-helicopters", label: "Helicopters & helipads" },
  { id: "faq-safety", label: "Fleet, cabins & safety" },
  { id: "faq-routes", label: "Routes, FBOs & permits" },
  { id: "faq-cancellations", label: "Booking, cancellations & privacy" },
  { id: "faq-missions", label: "Weddings, medevac & group" },
  { id: "faq-services", label: "Services & process" },
] as const;

export function FaqDirectoryClient({ faqs }: FaqDirectoryClientProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof FAQ_CATEGORIES)[number]["id"]>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: faqs.length };
    for (const cat of FAQ_CATEGORIES) {
      if (cat.id === "all") continue;
      map[cat.id] = faqs.filter((item) => item.scopes.includes(cat.id)).length;
    }
    return map;
  }, [faqs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((item) => {
      if (activeCategory !== "all" && !item.scopes.includes(activeCategory)) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, faqs, query]);

  return (
    <div>
      <div className="flex flex-col gap-5 border-b border-[var(--jc-line-light)] pb-8 lg:flex-row lg:items-start lg:justify-between">
        <div
          role="group"
          aria-label="Filter charter questions by topic"
          className="flex flex-wrap gap-2"
        >
          {FAQ_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "min-h-11 rounded-full border px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer",
                  active
                    ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-strong)] bg-[var(--jc-paper)] text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
                )}
              >
                {cat.label}{" "}
                <span className="ml-1 text-[12px] opacity-75 tabular-nums">
                  ({counts[cat.id] ?? 0})
                </span>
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
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search charter FAQs"
            placeholder="Search pricing, helipads, GST, FDTL..."
            className="jc-field pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-14 text-center">
          <p className="text-[17px] text-[var(--jc-ink)]">
            No questions matched &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-2 text-[15px] text-[var(--jc-muted)]">
            Clear your search filter or reach our 24/7 charter desk directly.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory("all");
            }}
            className="jc-btn-outline-dark mt-5"
          >
            Show all {faqs.length} questions
          </button>
        </div>
      ) : (
        <Accordion className="mt-8 border-t border-[var(--jc-line-light)]">
          {filtered.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              id={item.id}
              className="border-b border-[var(--jc-line-light)]"
            >
              <AccordionTrigger className="py-4 font-serif text-[18px] leading-snug font-normal text-[var(--jc-ink)] hover:no-underline sm:py-5 sm:text-[21px]">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
                <p className="m-0 max-w-[68ch]">{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
