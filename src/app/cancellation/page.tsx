import type { Metadata } from "next";
import Link from "next/link";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
  getSiteSettings,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Charter Refund & Cancellation Policy",
  description:
    "Review clear private charter refund timelines, 72-hour and 48-hour cancellation tiers, force majeure exceptions, and weather rebooking terms.",
  canonicalPath: "/cancellation",
  ogImage,
});

export default function CancellationPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const policy = catalog.cancellationPolicy;
  const cancellationFaqs = getFaqsByScope("cancellation");

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Charter Refund & Cancellation Policy",
    description:
      "Review clear private charter refund timelines, 72-hour and 48-hour cancellation tiers, force majeure exceptions, and weather rebooking terms.",
    path: "/cancellation",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  return (
    <div>
      <div
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <JsonLd data={pageLd} />

        <div className="jc-container max-w-[860px]">
          <Breadcrumbs
            surface="light"
            items={[
              { label: "Home", href: "/" },
              { label: "Refund & cancellation policy" },
            ]}
          />

          <div className="mb-8 flex flex-wrap gap-2.5">
            <Link
              href="/privacy"
              className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
            >
              Privacy notice
            </Link>
            <Link
              href="/terms"
              className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
            >
              Terms &amp; disclosure
            </Link>
            <span className="rounded-full border border-[var(--jc-teal)] bg-[var(--jc-teal)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ivory)]">
              Refund &amp; cancellation
            </span>
          </div>

          <h1 className="jc-display-hero text-[var(--jc-ink)]">
            Refund &amp; cancellation policy
          </h1>
          <p className="mt-4 text-[14px] text-[var(--jc-muted)]">
            Legal · {policy.updatedLabel} · Applies to private jet, helicopter, and chartered airliner bookings
          </p>

          <div className="mt-10 space-y-10 text-[16px] leading-relaxed text-[var(--jc-muted)]">
            <section>
              <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
                1. Refund policy
              </h2>
              <p data-speakable="true" className="mt-3">
                {policy.refundSummary}
              </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              {policy.refundEligibility.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              2. Charter cancellation schedule
            </h2>
            <p className="mt-3">
              Because private aircraft, flight crew duty windows, landing slots, and ground handling teams are committed specifically to your itinerary upon confirmation, standard private charter cancellations follow the notice tiers below unless otherwise stated in your signed operator contract:
            </p>

            <div className="jc-editorial-card mt-5 overflow-x-auto border border-[var(--jc-line-light)]">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)] text-[13px] font-semibold text-[var(--jc-ink)]">
                    <th className="px-5 py-3.5">Cancellation notice window</th>
                    <th className="px-5 py-3.5">Refund entitlement</th>
                    <th className="px-5 py-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--jc-line-light)]">
                  {policy.charterTiers.map((tier) => (
                    <tr key={tier.window}>
                      <td className="px-5 py-4 font-medium text-[var(--jc-ink)]">
                        {tier.window}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[var(--jc-teal)] whitespace-nowrap">
                        {tier.refund}
                      </td>
                      <td className="px-5 py-4 text-[var(--jc-muted)]">
                        {tier.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              3. Weather, regulatory &amp; force majeure exceptions
            </h2>
            <p className="mt-3">{policy.exceptions}</p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              4. Refund queries &amp; charter desk support
            </h2>
            <p className="mt-3">
              For any refund, rescheduling, or cancellation-related questions regarding a confirmed or pending charter booking, contact our charter desk directly through the Contact page or Inquiry Center with your booking or inquiry reference identifier.
            </p>
          </section>
        </div>

          <div className="mt-12 flex flex-wrap gap-3 border-t border-[var(--jc-line-light)] pt-8">
            <Link href="/contact" className="jc-btn-teal">
              Contact charter desk
            </Link>
            <Link href="/pricing" className="jc-btn-outline-dark">
              View charter pricing
            </Link>
            <Link href="/inquire" className="jc-btn-outline-dark">
              Request a quote
            </Link>
          </div>
        </div>
      </div>

      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-16 md:py-24"
      >
        <div className="jc-container space-y-12">
          <FaqBlock
            items={cancellationFaqs}
            heading="Cancellations, weather & rescheduling FAQs."
            intro="Clear answers on refund timelines, weather cancellations, mechanical backup aircraft, and schedule changes."
          />
          <EditorialByline
            settings={settings}
            reviewedAt="2026-12-06"
            sourceNote="Refund windows, force majeure protections, and carrier contract alignment reviewed for 2026-27."
          />
        </div>
      </section>
    </div>
  );
}
