import type { Metadata } from "next";
import Link from "next/link";
import {
  getAllFaqs,
  getMediaAsset,
  getSiteSettings,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { FaqDirectoryClient } from "@/features/charter/FaqDirectoryClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildFaqJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Private Jet & Helicopter Charter FAQs",
  description:
    "Answers to 75 private jet, helicopter, airliner, Jayant Prive membership, GST, helipad, FBO, permit, cancellation, and DGCA safety questions.",
  canonicalPath: "/faq",
  ogImage,
});

export default function FaqPage() {
  const settings = getSiteSettings();
  const allFaqs = getAllFaqs();

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Private Jet & Helicopter Charter FAQs",
    description:
      "Answers to 75 private jet, helicopter, airliner, Jayant Prive membership, GST, helipad, FBO, permit, cancellation, and DGCA safety questions.",
    path: "/faq",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  const faqLd = buildFaqJsonLd(allFaqs);

  return (
    <div>
      <JsonLd data={pageLd} />
      <JsonLd data={faqLd} />

      {/* Dark Hero */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[
              { label: "Home", href: "/" },
              { label: "Frequently asked questions" },
            ]}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                24/7 Charter Desk · Answers
              </p>
              <h1 className="jc-display-hero mt-2 m-0 text-[var(--jc-ivory)]">
                We have got you covered.
              </h1>
              <p
                data-speakable="true"
                className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]"
              >
                Everything you need to know about booking private helicopters, executive jets, and chartered airliners across India and worldwide: bespoke pricing, same-day requests, helipad clearances, onboard services, pet travel, insurance, and safety protocols.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Ask the charter desk"
                prefill={{ service: "decide", topic: "Charter Question" }}
                variant="gold"
              />
              <Link href="/pricing" className="jc-btn-outline-light">
                Charter pricing
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3 border-t border-[var(--jc-line-dark)] pt-6 text-[14px]">
            <Link
              href="/fleet"
              className="rounded-full border border-[var(--jc-line-dark-strong)] px-4 py-1.5 text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
            >
              Aircraft categories &amp; safety
            </Link>
            <Link
              href="/options"
              className="rounded-full border border-[var(--jc-line-dark-strong)] px-4 py-1.5 text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
            >
              Travel options
            </Link>
            <Link
              href="/membership"
              className="rounded-full border border-[var(--jc-line-dark-strong)] px-4 py-1.5 text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
            >
              Jayant Privé membership
            </Link>
            <Link
              href="/cancellation"
              className="rounded-full border border-[var(--jc-line-dark-strong)] px-4 py-1.5 text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
            >
              Refund &amp; cancellation policy
            </Link>
            <Link
              href="/glossary"
              className="rounded-full border border-[var(--jc-line-dark-strong)] px-4 py-1.5 text-[var(--jc-ivory-soft)] hover:text-[var(--jc-ivory)]"
            >
              Aviation glossary
            </Link>
          </div>
        </div>
      </section>

      {/* Searchable & Categorized Charter FAQs */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container space-y-12">
          <div className="max-w-[60ch]">
            <h2 className="jc-display-section m-0 text-[var(--jc-ink)]">
              Helicopters, private jets &amp; airliners ({allFaqs.length} questions)
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              Filter across all eight buyer topics or search directly for ferry pricing, 18% GST, Jayant Privé memberships, DM helipad NOCs, winter fog, FDTL crew duty limits, or cancellation tiers.
            </p>
          </div>

          <FaqDirectoryClient faqs={allFaqs} />

          <EditorialByline
            settings={settings}
            reviewedAt="2026-12-06"
            sourceNote="All 75 charter answers reviewed against DGCA NSOP rules, ICAO standards, FBO practices, and published Jayant Charter commercial terms."
          />
        </div>
      </section>

      {/* Direct Desk Support CTA */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-16 md:py-20"
      >
        <div className="jc-container flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-[58ch]">
            <h2 className="jc-display-title m-0 text-[var(--jc-ink)]">
              Still have a specific route or aircraft question?
            </h2>
            <p className="mt-2 m-0 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              Our charter desk is available around the clock. Share your itinerary in the Inquiry Center or contact our New Delhi team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/inquire" className="jc-btn-teal">
              Request a callback
            </Link>
            <Link href="/contact" className="jc-btn-outline-dark">
              Contact the team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
