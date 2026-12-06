"use client";

import { useMemo, useState } from "react";
import type { FaqItem } from "@/content/schemas";
import { DirectoryFilterBar } from "@/components/blocks/DirectoryFilterBar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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

  const filterOptions = useMemo(
    () =>
      FAQ_CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.label,
        count: counts[cat.id] ?? 0,
      })),
    [counts]
  );

  return (
    <div>
      <DirectoryFilterBar
        options={filterOptions}
        activeId={activeCategory}
        onSelect={setActiveCategory}
        groupLabel="Filter charter questions by topic"
        query={query}
        onQueryChange={setQuery}
        searchLabel="Search charter FAQs"
        searchPlaceholder="Search pricing, helipads, GST, FDTL..."
        align="start"
      />

      {filtered.length === 0 ? (
        <div className="py-14 text-center">
          <p className="text-[17px] text-[var(--jc-ink)]">
            No questions matched &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-2 text-[15px] text-[var(--jc-muted)]">
            Clear your search filter or reach our charter desk directly.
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
