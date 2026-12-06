import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
  getSiteSettings,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildPageMetadata,
  buildPricingCatalogJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Transparent Private Charter Pricing",
  description:
    "Transparent helicopter and private jet charter pricing from INR 1.7 Lac per hour with ferry, handling, 18% GST details, and clear cancellation terms.",
  canonicalPath: "/pricing",
  ogImage,
});

const SIX_FACTOR_COSTS = [
  {
    factor: "Airborne flight hours & daily minimum",
    detail:
      "Billed on estimated sector block/flight time starting from ₹1.7 Lac/hr, with standard operators typically applying a 2-hour daily flying minimum on return or multi-day trips.",
  },
  {
    factor: "Base-to-departure ferry & positioning",
    detail:
      "When the matched aircraft positions empty from its home base to your departure airport or returns empty afterward, those positioning hours are priced transparently upfront.",
  },
  {
    factor: "Landing, parking & airport handling",
    detail:
      "Airport authority landing charges, apron parking fees, and private GA / FBO ground handling are itemized per airfield rather than added after landing.",
  },
  {
    factor: "Crew overnights & waiting detention",
    detail:
      "Multi-day schedules away from home base include crew accommodation, daily per diems, and any agreed ground waiting or night-halt charges.",
  },
  {
    factor: "Goods & Services Tax (18% GST)",
    detail:
      "Non-scheduled domestic charters in India attract 18% GST as mandated by the Government of India, invoiced cleanly against your personal or corporate GSTIN.",
  },
  {
    factor: "Value-added onboard & ground services",
    detail:
      "Custom in-flight catering, Wi-Fi connectivity, dedicated destination vehicles, airport escort, or ceremonial requests are quoted explicitly on approval.",
  },
] as const;

export default function PricingPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const pricingFaqs = getFaqsByScope("pricing");

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Transparent Private Charter Pricing",
    description:
      "Transparent helicopter and private jet charter pricing from INR 1.7 Lac per hour with ferry, handling, 18% GST details, and clear cancellation terms.",
    path: "/pricing",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  const offerCatalogLd = buildPricingCatalogJsonLd(catalog.pricing.cards);

  return (
    <div>
      <JsonLd data={pageLd} />
      <JsonLd data={offerCatalogLd} />

      {/* Dark Hero */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Pricing" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                Transparent pricing
              </p>
              <h1 className="jc-display-hero mt-2 m-0 text-[var(--jc-ivory)]">
                No surprises at 30,000 ft.
              </h1>
              <p
                data-speakable="true"
                className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]"
              >
                Every quote is built from aircraft type, flight hours, fuel, crew availability, and the services you add, while the starting points and what is included remain transparent from the very first call.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Request a quote"
                prefill={{ service: "decide", topic: "Custom Charter Quote" }}
                variant="gold"
              />
              <Link href="/fleet" className="jc-btn-outline-light">
                Explore aircraft classes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Starting Hourly Rates & Inclusions */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="mb-12 max-w-[60ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Starting charter rates
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Clear hourly baselines across helicopters and jets.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {catalog.pricing.cards.map((card) => (
              <article
                key={card.id}
                className="jc-editorial-card flex flex-col justify-between border border-[var(--jc-line-light)] p-7 sm:p-8"
              >
                <div>
                  <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
                    {card.title}
                  </h3>
                  <p className="mt-5 mb-0 text-[13px] font-medium text-[var(--jc-muted)]">
                    Starting at
                  </p>
                  <p className="mt-1 m-0 font-serif text-[38px] leading-none text-[var(--jc-ink)] tabular-nums">
                    {card.displayPrice}{" "}
                    <span className="font-sans text-[15px] font-normal text-[var(--jc-muted)]">
                      {card.unit}
                    </span>
                  </p>
                  <p className="mt-4 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                    {card.summary}
                  </p>
                </div>

                <div className="mt-7 border-t border-[var(--jc-line-light)] pt-5">
                  <InquiryTriggerButton
                    label="Request a quote"
                    variant="teal"
                    className="w-full"
                    prefill={{
                      service: card.serviceKey,
                      topic: `${card.title} Quote`,
                    }}
                  />
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-[18px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-7 sm:p-9">
            <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
              What your quote includes &amp; tax disclosures
            </h3>
            <ul className="mt-5 grid list-none grid-cols-1 gap-3.5 p-0 md:grid-cols-2">
              {catalog.pricing.inclusionsAndFootnotes.map((note) => (
                <li
                  key={note}
                  className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--jc-ink)]"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[var(--jc-success)]"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Charter Cancellation Terms Up Front */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Charter cancellations
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Clear terms, up front.
              </h2>
            </div>
            <div className="lg:justify-self-end">
              <p className="m-0 max-w-[48ch] text-[15px] leading-relaxed text-[var(--jc-muted)]">
                Refunds, where applicable, are processed within 7 to 14 working days to the original payment method.
              </p>
              <Link
                href="/cancellation"
                className="mt-2 inline-block text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
              >
                Read the full refund &amp; cancellation policy
              </Link>
            </div>
          </div>

          <div className="jc-editorial-card overflow-x-auto border border-[var(--jc-line-light)]">
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-ivory)] text-[13px] font-semibold text-[var(--jc-ink)]">
                  <th className="px-6 py-4">Notice prior to departure</th>
                  <th className="px-6 py-4">Refund entitlement</th>
                  <th className="px-6 py-4">Policy note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jc-line-light)]">
                {catalog.cancellationPolicy.charterTiers.map((tier) => (
                  <tr key={tier.window}>
                    <td className="px-6 py-4 font-medium text-[var(--jc-ink)]">
                      {tier.window}
                    </td>
                    <td className="px-6 py-4 font-semibold text-[var(--jc-teal)] whitespace-nowrap">
                      {tier.refund}
                    </td>
                    <td className="px-6 py-4 text-[var(--jc-muted)]">
                      {tier.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Annual Membership Comparison Bridge + Pricing FAQs */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-16 md:py-24"
      >
        <div className="jc-container space-y-16">
          <div className="rounded-[20px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-7 sm:p-10">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center">
              <div>
                <p className="m-0 text-[13px] font-medium text-[var(--jc-gold-muted)]">
                  Jayant Privé annual plans
                </p>
                <h2 className="jc-display-title mt-2 m-0 text-[var(--jc-ink)]">
                  Fly 50, 100, or 200 hours a year? Pay only for passenger hours on board.
                </h2>
                <p className="mt-3 m-0 max-w-[60ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
                  Annual memberships starting at ₹2.25 Cr include empty ferry and repositioning hours, landing and parking charges, home-to-airport transfers, and private helipad helicopter pick-up.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link href="/membership" className="jc-btn-teal">
                  Compare membership tiers
                </Link>
                <Link href="/inquire" className="jc-btn-outline-dark">
                  Go to Inquiry Center
                </Link>
              </div>
            </div>
          </div>

          <FaqBlock
            items={pricingFaqs}
            heading="Charter pricing & booking FAQs."
            intro="How quotes are structured, minimum daily hours, ferry fees, 18% GST, same-day requests, and what happens after you submit an inquiry."
          />

          {/* Aircraft Category Billing Matrix & Cost Drivers */}
          <div className="border-t border-[var(--jc-line-light)] pt-14">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              How quotes are built
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Aircraft class comparison &amp; six cost drivers.
            </h2>
            <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              Compare how pricing scales across helicopters, light-to-large jets, and group airliners before reviewing every factor included in your written charter quotation.
            </p>

            <div className="jc-editorial-card mt-8 overflow-x-auto border border-[var(--jc-line-light)]">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)] text-[13px] font-semibold text-[var(--jc-ink)]">
                    <th className="px-6 py-4">Aircraft class</th>
                    <th className="px-6 py-4">Seats</th>
                    <th className="px-6 py-4">Indicative range</th>
                    <th className="px-6 py-4">Pricing basis</th>
                    <th className="px-6 py-4">Primary use case</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--jc-line-light)]">
                  {catalog.fleetCategories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="px-6 py-4 font-semibold text-[var(--jc-ink)]">
                        <Link
                          href={`/services/${cat.serviceSlug}`}
                          className="underline decoration-[var(--jc-line-strong)] underline-offset-4 hover:decoration-[var(--jc-teal)]"
                        >
                          {cat.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-[var(--jc-ink)] tabular-nums whitespace-nowrap">
                        {cat.seats}
                      </td>
                      <td className="px-6 py-4 text-[var(--jc-ink)] tabular-nums whitespace-nowrap">
                        {cat.range}
                      </td>
                      <td className="px-6 py-4 font-medium text-[var(--jc-teal)]">
                        {cat.id === "helicopters" || cat.id === "light-jets"
                          ? "From ₹1.7 Lac / hr + 18% GST"
                          : cat.category === "Airliners"
                            ? "Custom group contract + handling"
                            : "Quoted per route & aircraft + 18% GST"}
                      </td>
                      <td className="px-6 py-4 text-[var(--jc-muted)]">
                        {cat.blurb}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {SIX_FACTOR_COSTS.map((item, idx) => (
                <article
                  key={item.factor}
                  className="rounded-[16px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-6"
                >
                  <span className="text-[12.5px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2 font-serif text-[20px] text-[var(--jc-ink)]">
                    {item.factor}
                  </h3>
                  <p className="mt-2 m-0 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>

            <EditorialByline
              settings={settings}
              reviewedAt="2026-12-06"
              sourceNote="Hourly baselines, GST disclosures, and billing structures reviewed against Indian DGCA NSOP and international charter contracting practices."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
