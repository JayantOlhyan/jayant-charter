"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildFaqJsonLd } from "@/lib/seo";

export interface FaqEntry {
  id?: string;
  question: string;
  answer: string;
}

interface FaqBlockProps {
  items: FaqEntry[];
  heading?: string;
  intro?: string;
  emitSchema?: boolean;
}

export function FaqBlock({
  items,
  heading = "Before you ask.",
  intro = "Straight answers on custom itineraries, aircraft preferences, privacy, and how availability is confirmed.",
  emitSchema = true,
}: FaqBlockProps) {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:gap-16">
      {emitSchema && <JsonLd data={buildFaqJsonLd(items)} />}

      <div>
        <h2 className="jc-display-section text-[var(--jc-ink)]">{heading}</h2>
        <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-[var(--jc-muted)]">
          {intro}
        </p>
      </div>

      <Accordion className="border-t border-[var(--jc-line-light)]">
        {items.map((item, idx) => (
          <AccordionItem
            key={item.id || `${idx}-${item.question}`}
            value={item.id || `faq-${idx}`}
            className="border-b border-[var(--jc-line-light)]"
          >
            <AccordionTrigger className="py-4 font-serif text-[17.5px] leading-snug font-normal text-[var(--jc-ink)] hover:no-underline sm:py-5 sm:text-[20px] lg:text-[21px]">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="pb-6 text-[15px] leading-relaxed text-[var(--jc-muted)]">
              <p className="m-0 max-w-[60ch]">{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
