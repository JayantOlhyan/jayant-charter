import type { Metadata } from "next";
import Link from "next/link";
import {
  getMediaAsset,
  getPublishedGlossaryTerms,
  getSiteSettings,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildGlossaryJsonLd, buildPageMetadata } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Private Aviation & Charter Glossary",
  description:
    "Plain-language definitions of private jet charter terms: AOC licensing, FBO terminals, empty legs, DGCA NSOP permits, cabotage, ACMI, and medevac flights.",
  canonicalPath: "/glossary",
  ogImage,
});

const GLOSSARY_CATEGORIES = [
  "Licensing & Regulatory",
  "Operations & Airfields",
  "Commercial & Charter Models",
  "Aircraft & Missions",
] as const;

export default function GlossaryPage() {
  const settings = getSiteSettings();
  const terms = getPublishedGlossaryTerms();
  const glossaryLd = buildGlossaryJsonLd(terms);

  const glossaryFaqs = terms.slice(0, 5).map((term) => ({
    id: `faq-${term.slug}`,
    question: term.questionHeading,
    answer: term.shortDefinition,
  }));

  return (
    <div>
      <JsonLd data={glossaryLd} />

      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Aviation glossary" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
            <div>
              <h1 className="jc-display-hero text-[var(--jc-ivory)]">
                Private aviation &amp; charter glossary.
              </h1>
              <p className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                Plain-language operational definitions covering Air Operator Certificates, FBO terminals, DGCA NSOP rules, empty legs, cabotage, permits, and charter flight planning.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Ask Jayant a question"
                prefill={{ service: "decide", topic: "Charter Planning Question" }}
                variant="gold"
              />
              <Link href="/services" className="jc-btn-outline-light">
                All 18 services
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-14 md:py-20"
      >
        <div className="jc-container">
          <nav aria-label="Glossary categories" className="flex flex-wrap gap-2.5 border-b border-[var(--jc-line-light)] pb-8">
            {GLOSSARY_CATEGORIES.map((category) => {
              const anchor = category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              const count = terms.filter((t) => t.category === category).length;
              return (
                <a
                  key={category}
                  href={`#${anchor}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 text-[13.5px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)] hover:bg-[var(--jc-teal)] hover:text-[var(--jc-ivory)]"
                >
                  {category} ({count})
                </a>
              );
            })}
          </nav>

          <div className="mt-12 space-y-16">
            {GLOSSARY_CATEGORIES.map((category) => {
              const anchor = category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              const groupTerms = terms.filter((t) => t.category === category);
              if (groupTerms.length === 0) return null;

              return (
                <section key={category} id={anchor} className="scroll-mt-24">
                  <h2 className="jc-display-section text-[var(--jc-ink)]">
                    {category}
                  </h2>
                  <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {groupTerms.map((term) => (
                      <article
                        key={term.id}
                        id={term.slug}
                        className="jc-editorial-card scroll-mt-24 flex flex-col justify-between border border-[var(--jc-line-light)] p-7"
                      >
                        <div>
                          <h3 className="font-serif text-[24px] leading-snug text-[var(--jc-ink)]">
                            {term.term}
                          </h3>
                          <p
                            data-speakable="true"
                            className="mt-3 text-[15.5px] leading-relaxed text-[var(--jc-ink)]"
                          >
                            {term.shortDefinition}
                          </p>
                          <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                            {term.operationalContext}
                          </p>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--jc-line-light)] pt-4 text-[13px]">
                          <div className="flex flex-wrap gap-3">
                            {term.relatedServiceSlugs.slice(0, 2).map((slug) => (
                              <Link
                                key={slug}
                                href={`/services/${slug}`}
                                className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
                              >
                                {slug.replace(/-/g, " ")}
                              </Link>
                            ))}
                          </div>
                          {term.primarySourceUrl && term.primarySourceLabel && (
                            <a
                              href={term.primarySourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[var(--jc-muted)] underline underline-offset-4 hover:text-[var(--jc-ink)]"
                            >
                              {term.primarySourceLabel}
                            </a>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-20 md:py-24"
      >
        <div className="jc-container">
          <FaqBlock
            items={glossaryFaqs}
            heading="Core regulatory & operational questions."
            intro="Quick 40 to 60 word answers covering the licensing and terminal concepts clients ask about most often."
          />

          <EditorialByline
            settings={settings}
            reviewedAt="2026-11-29"
            sourceNote="Definitions cross-checked against ICAO, DGCA India, FAA, EASA, UK CAA, and NBAA operational terminology."
          />
        </div>
      </section>
    </div>
  );
}
