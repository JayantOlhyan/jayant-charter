import type { Metadata } from "next";
import Link from "next/link";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
} from "@/content/repository";
import type { MediaAsset } from "@/content/schemas";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { WhoWeFlyTabs } from "@/features/charter/WhoWeFlyTabs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Flexible Charter Options & Programs",
  description:
    "Structure daily leases, monthly contracts, annual charter programs, on-demand scale-up, and discreet operations for political, corporate, and VIP trips.",
  canonicalPath: "/options",
  ogImage,
});

export default function OptionsPage() {
  const catalog = getCharterCatalog();
  const optionsFaqs = getFaqsByScope("options");

  const mediaById: Record<string, MediaAsset> = {};
  for (const item of catalog.whoWeFly) {
    mediaById[item.mediaId] = getMediaAsset(item.mediaId);
  }

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Flexible Charter Options & Programs",
    description:
      "Structure daily leases, monthly contracts, annual charter programs, on-demand scale-up, and discreet operations for political, corporate, and VIP trips.",
    path: "/options",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  return (
    <div>
      <JsonLd data={pageLd} />

      {/* Dark Hero */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Travel options" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                Travel options
              </p>
              <h1 className="jc-display-hero mt-2 m-0 text-[var(--jc-ivory)]">
                On your terms, always.
              </h1>
              <p
                data-speakable="true"
                className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]"
              >
                From a single wedding transfer or multi-constituency campaign tour to a year-round flying program with guaranteed availability, structure the arrangement around how you actually fly. Every model is backed by DGCA-compliant operators and our 24/7 charter desk.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Request a quote"
                prefill={{ service: "decide", topic: "Travel Options & Leasing" }}
                variant="gold"
              />
              <Link href="/membership" className="jc-btn-outline-light">
                Explore Privé membership
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Five Charter Arrangements */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Flexible structures
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Five ways to structure your aircraft access.
              </h2>
            </div>
            <p className="m-0 max-w-[48ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)] lg:justify-self-end">
              Choose single-trip agility, seasonal blocks for campaigns and projects, or annual SLAs when calendar certainty cannot be compromised.
            </p>
          </div>

          <div className="divide-y divide-[var(--jc-line-light)] border-y border-[var(--jc-line-light)]">
            {catalog.travelOptions.map((opt) => (
              <div
                key={opt.number}
                className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-[90px_minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center sm:gap-6 sm:py-7"
              >
                <span className="text-[14px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                  {opt.number}
                </span>
                <h3 className="m-0 font-serif text-[23px] text-[var(--jc-ink)] sm:text-[26px]">
                  {opt.title}
                </h3>
                <p className="m-0 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
                  {opt.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Fly — Interactive 4-tab mission showcase */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Who we fly
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Not just luxury: mission-critical.
              </h2>
            </div>
            <p className="m-0 max-w-[48ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)] lg:justify-self-end">
              Private charter aviation across India and worldwide keeps election campaigns, leadership boardrooms, milestone celebrations, and urgent medical evacuations moving on time.
            </p>
          </div>

          <WhoWeFlyTabs items={catalog.whoWeFly} mediaById={mediaById} />

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--jc-line-light)] pt-8">
            <p className="m-0 max-w-[56ch] text-[15px] text-[var(--jc-muted)]">
              Explore all 18 specialized charter disciplines or compare hourly charter pricing and annual flying memberships.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/services" className="jc-btn-teal">
                All 18 charter services
              </Link>
              <Link href="/pricing" className="jc-btn-outline-dark">
                View transparent pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Options FAQs */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-16 md:py-24"
      >
        <div className="jc-container">
          <FaqBlock
            items={optionsFaqs}
            heading="Charter options & onboarding answers."
            intro="How contracts, onboard customization, and multi-sector requirements are coordinated."
          />
        </div>
      </section>
    </div>
  );
}
