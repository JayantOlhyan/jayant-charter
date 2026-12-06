import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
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
  buildMembershipProductJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Jayant Prive Flying Membership Tiers",
  description:
    "Explore 50, 100, and 200-hour annual private flying memberships from INR 2.25 Cr with ferry, landing, parking, transfers, and international hours.",
  canonicalPath: "/membership",
  ogImage,
});

export default function MembershipPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const m = catalog.membership;
  const membershipFaqs = getFaqsByScope("membership");

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Jayant Prive Private Flying Membership",
    description:
      "Annual private aviation membership with 50, 100, or 200 passenger flying hours per year. Ferry/repositioning hours, landing, parking, and airport transfers included.",
    path: "/membership",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  const productLd = buildMembershipProductJsonLd(m.tiers, ogImage.path);

  return (
    <div>
      <JsonLd data={pageLd} />
      <JsonLd data={productLd} />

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
              { label: "Jayant Privé membership" },
            ]}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                Jayant Privé · By invitation
              </p>
              <h1 className="jc-display-hero mt-2 m-0 text-[var(--jc-ivory)]">
                {m.headline}
              </h1>
              <p className="mt-3 m-0 font-serif text-[24px] text-[var(--jc-gold)] tabular-nums sm:text-[28px]">
                {m.hoursHeadline}
              </p>
              <p
                data-speakable="true"
                className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]"
              >
                Private aviation, simplified from your door to your destination. One annual commitment where every ferry leg, landing fee, parking charge, and airport transfer is taken care of: you pay only for the hours you are on board.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Request an invitation"
                prefill={{
                  service: "private-jet",
                  topic: "Jayant Prive Membership Invitation",
                }}
                variant="gold"
              />
              <a href="#tiers" className="jc-btn-outline-light">
                Compare memberships
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem & The Difference */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container space-y-16">
          <div>
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Why membership
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Private flying should not mean complicated billing.
            </h2>
            <p className="mt-3 max-w-[58ch] text-[16px] leading-relaxed text-[var(--jc-muted)]">
              A traditional ad-hoc charter journey can involve stacked costs beyond the hours you actually spend flying. Why pay for the aircraft when you are not even on board?
            </p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {m.problemItems.map((item) => (
                <article
                  key={item.title}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-6"
                >
                  <h3 className="font-serif text-[20px] text-[var(--jc-ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 m-0 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--jc-line-light)] pt-14">
            <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
              <div>
                <p className="m-0 text-[13px] font-medium text-[var(--jc-gold-muted)]">
                  The Jayant Privé difference
                </p>
                <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                  Your journey counts. The empty aircraft does not.
                </h2>
              </div>
              <p className="m-0 max-w-[48ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)] lg:justify-self-end">
                Membership hours are reduced only for actual flight sectors operated with passengers on board. Ferry and repositioning hours are always included.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {m.journeySteps.map((step) => (
                <article
                  key={step.number}
                  className="rounded-[16px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                      {step.number}
                    </span>
                    <span className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3 py-0.5 text-[12px] font-medium text-[var(--jc-ink)]">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-[21px] text-[var(--jc-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 m-0 text-[14px] text-[var(--jc-muted)]">
                    {step.detail}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 rounded-[18px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-7 md:grid-cols-3 md:items-center">
              <div>
                <p className="m-0 font-serif text-[28px] text-[var(--jc-ink)] tabular-nums">
                  {m.exampleMath.totalHours}
                </p>
                <p className="mt-1 m-0 text-[14px] text-[var(--jc-muted)]">
                  {m.exampleMath.totalLabel}
                </p>
              </div>
              <div>
                <p className="m-0 font-serif text-[28px] text-[var(--jc-ink)] tabular-nums">
                  {m.exampleMath.passengerHours}
                </p>
                <p className="mt-1 m-0 text-[14px] text-[var(--jc-muted)]">
                  {m.exampleMath.passengerLabel}
                </p>
              </div>
              <div className="rounded-[12px] bg-[var(--jc-teal)] px-5 py-4 text-[var(--jc-ivory)]">
                <p className="m-0 font-serif text-[24px] text-[var(--jc-gold)] tabular-nums">
                  {m.exampleMath.countedLabel}
                </p>
                <p className="mt-1 m-0 text-[13px] text-[var(--jc-ivory-soft)]">
                  You fly, your hours count. We reposition, they do not.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tiers & 9-Row Comparison Matrix */}
      <section
        id="tiers"
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="mb-12 max-w-[60ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Choose your annual flying requirement
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Three memberships. One seamless experience.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {m.tiers.map((tier) => (
              <article
                key={tier.id}
                className={cn(
                  "flex flex-col justify-between rounded-[18px] border p-7 sm:p-8",
                  tier.bestValue
                    ? "border-[var(--jc-teal)] bg-[var(--jc-teal)] text-[var(--jc-ivory)]"
                    : "border-[var(--jc-line-light)] bg-[var(--jc-paper)] text-[var(--jc-ink)]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="m-0 font-serif text-[26px]">{tier.id}</h3>
                    {tier.bestValue && (
                      <span className="rounded-full bg-[var(--jc-gold)] px-3 py-1 text-[12px] font-semibold text-[var(--jc-teal)]">
                        Best value
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "mt-2 m-0 text-[15px]",
                      tier.bestValue
                        ? "text-[var(--jc-ivory-soft)]"
                        : "text-[var(--jc-muted)]"
                    )}
                  >
                    {tier.hours} hours of private flying per year. {tier.blurb}
                  </p>

                  <p className="mt-6 m-0 text-[12.5px] opacity-80">
                    Annual membership
                  </p>
                  <p className="mt-1 m-0 font-serif text-[38px] leading-none tabular-nums">
                    {tier.price}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-current/15 pt-5 text-[14.5px] list-none p-0">
                    {tier.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5">
                        <Check
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 size-4 shrink-0",
                            tier.bestValue
                              ? "text-[var(--jc-gold)]"
                              : "text-[var(--jc-success)]"
                          )}
                        />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 border-t border-current/15 pt-5">
                  <InquiryTriggerButton
                    label={`Enquire about ${tier.id}`}
                    variant={tier.bestValue ? "gold" : "teal"}
                    className="w-full"
                    prefill={{
                      service: "private-jet",
                      topic: `Jayant Prive ${tier.id} (${tier.hours} hrs/year)`,
                    }}
                  />
                </div>
              </article>
            ))}
          </div>

          {/* 9-Row Comparison Table */}
          <div className="jc-editorial-card mt-12 overflow-x-auto border border-[var(--jc-line-light)]">
            <table className="w-full border-collapse text-left text-[14.5px]">
              <thead>
                <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-ivory)] text-[13px] font-semibold text-[var(--jc-ink)]">
                  <th className="px-6 py-4">Membership entitlement</th>
                  <th className="px-6 py-4">JC 50</th>
                  <th className="px-6 py-4">JC 100</th>
                  <th className="px-6 py-4">JC 200</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jc-line-light)]">
                {m.comparisonRows.map((row) => (
                  <tr key={row.feature}>
                    <td className="px-6 py-4 font-medium text-[var(--jc-ink)]">
                      {row.feature}
                    </td>
                    {[row.jc50, row.jc100, row.jc200].map((val, idx) => (
                      <td
                        key={`${row.feature}-${idx}`}
                        className="px-6 py-4 text-[var(--jc-ink)] tabular-nums whitespace-nowrap"
                      >
                        {val === "Included" ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--jc-success)]">
                            <Check aria-hidden="true" className="size-4" />
                            <span>Included</span>
                          </span>
                        ) : val === "Not included" ? (
                          <span className="inline-flex items-center gap-1.5 text-[var(--jc-muted)]">
                            <Minus aria-hidden="true" className="size-4" />
                            <span>Not included</span>
                          </span>
                        ) : (
                          <span className="font-semibold">{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[13px] text-[var(--jc-muted)]">
            {m.pricingFootnote}
          </p>
        </div>
      </section>

      {/* Door-to-Sky Home Transfers & Private Helipad Pick-up */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container space-y-16">
          <div>
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Complimentary for every member
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Private aviation begins at your door.
            </h2>
            <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-[var(--jc-muted)]">
              Every member receives complimentary home-to-airport transfers in a premium vehicle from your residence to the departure terminal and back again upon return.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {m.homeTransferSteps.map((step, idx) => (
                <article
                  key={step.title}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-6"
                >
                  <span className="text-[12.5px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2 font-serif text-[22px] text-[var(--jc-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 m-0 text-[14.5px] text-[var(--jc-muted)]">
                    {step.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--jc-line-light)] pt-14">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              For members with a private helipad
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Why drive to the airport when we can fly to you?
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {m.helipadPickupSteps.map((step) => (
                <article
                  key={step.number}
                  className="rounded-[16px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-5"
                >
                  <span className="text-[12.5px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-serif text-[20px] text-[var(--jc-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 m-0 text-[14px] text-[var(--jc-muted)]">
                    {step.detail}
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-4 text-[13px] text-[var(--jc-muted)]">
              {m.helipadFootnote}
            </p>
          </div>
        </div>
      </section>

      {/* Beyond the Flight & 8 Privileges */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-16 md:py-24"
      >
        <div className="jc-container space-y-16">
          <div>
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Beyond the flight
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              More than flying. Complete care on ground and in air.
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {m.lifestylePillars.map((pillar) => (
                <article
                  key={pillar.title}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-7"
                >
                  <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                    {pillar.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--jc-line-light)] pt-14">
            <h2 className="jc-display-title m-0 text-[var(--jc-ink)]">
              Eight member privileges built into every tier
            </h2>
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {m.privileges.map((priv) => (
                <div
                  key={priv.title}
                  className="rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] p-5"
                >
                  <h3 className="m-0 font-serif text-[19px] text-[var(--jc-ink)]">
                    {priv.title}
                  </h3>
                  <p className="mt-1.5 m-0 text-[14px] text-[var(--jc-muted)]">
                    {priv.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dark International Extension + Invitation CTA */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                Fly beyond India
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ivory)]">
                Your membership does not stop at the border.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-[var(--jc-ivory-soft)]">
                Selected members have the flexibility to use part of their annual flying entitlement for international private travel across {m.internationalHubs.join(", ")}, and beyond, with no separate international membership required.
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-[var(--jc-ivory-muted)]">
                * {m.internationalFootnote}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-[16px] border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] p-6">
                <h3 className="m-0 font-serif text-[24px] text-[var(--jc-gold)]">
                  JC 100
                </h3>
                <p className="mt-2 m-0 text-[14px] text-[var(--jc-ivory-soft)]">
                  100 annual flying hours
                </p>
                <p className="mt-3 m-0 font-serif text-[22px] text-[var(--jc-ivory)] tabular-nums">
                  92 domestic* + Up to 8 international
                </p>
              </div>
              <div className="rounded-[16px] border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] p-6">
                <h3 className="m-0 font-serif text-[24px] text-[var(--jc-gold)]">
                  JC 200
                </h3>
                <p className="mt-2 m-0 text-[14px] text-[var(--jc-ivory-soft)]">
                  200 annual flying hours
                </p>
                <p className="mt-3 m-0 font-serif text-[22px] text-[var(--jc-ivory)] tabular-nums">
                  182 domestic* + Up to 18 international
                </p>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--jc-line-dark)] pt-10">
            <div>
              <h2 className="m-0 font-serif text-[28px] text-[var(--jc-ivory)]">
                Request a Jayant Privé invitation
              </h2>
              <p className="mt-1.5 m-0 text-[15px] text-[var(--jc-ivory-soft)]">
                Speak directly with Jayant to tailor a 50, 100, or 200-hour annual program around your travel calendar.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <InquiryTriggerButton
                label="Request an invitation"
                variant="gold"
                prefill={{
                  service: "private-jet",
                  topic: "Jayant Prive Membership Invitation",
                }}
              />
              <Link href="/pricing" className="jc-btn-outline-light">
                Ad-hoc charter pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Membership FAQs & E-E-A-T Attribution */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-16 md:py-24"
      >
        <div className="jc-container space-y-12">
          <FaqBlock
            items={membershipFaqs}
            heading="Jayant Privé membership questions."
            intro="How occupied-hour accounting, GST, international hour allowances, home helipad transfers, and complimentary air ambulance work."
          />
          <EditorialByline
            settings={settings}
            reviewedAt="2026-12-06"
            sourceNote="Annual membership entitlements, occupied-hour rules, and international extension terms reviewed against current program documentation."
          />
        </div>
      </section>
    </div>
  );
}
