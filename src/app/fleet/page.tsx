import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
  getSiteSettings,
} from "@/content/repository";
import {
  getEffectiveFleetAircraftList,
  sanitizeFleetAircraftForPublic,
} from "@/server/fleet-cms-store";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { FleetDirectoryClient } from "@/features/fleet/FleetDirectoryClient";
import { ConciergeTriggerButton } from "@/features/concierge/ConciergeTriggerButton";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildCollectionJsonLd,
  buildPageMetadata,
  buildWebPageJsonLd,
} from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Charter Fleet Catalogue & DGCA Safety",
  description:
    "Compare private jet, group charter, turboprop, and helicopter reference profiles with cabin heights, baggage holds, range reach, and DGCA safety standards.",
  canonicalPath: "/fleet",
  ogImage,
});

export default async function FleetPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const fleetFaqs = getFaqsByScope("fleet");
  const fleetAircraft = (await getEffectiveFleetAircraftList()).map(
    sanitizeFleetAircraftForPublic
  );

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Charter Fleet Categories & DGCA Safety",
    description:
      "Compare single-engine helicopters, twin-engine helicopters, light-to-large jets, and chartered airliners with DGCA and international AOC standards.",
    path: "/fleet",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  const collectionLd = buildCollectionJsonLd({
    name: "Charter Aircraft Catalogue & Reference Profiles",
    description:
      "Private jet, regional group charter, turboprop, and helicopter reference profiles with cabin dimensions, seating, baggage, range, and DGCA safety benchmarks.",
    path: "/fleet",
    items: [
      ...fleetAircraft.map((ac) => ({
        name: ac.displayTitle,
        path: `/fleet/${ac.slug}`,
      })),
      ...catalog.fleetCategories.map((cat) => ({
        name: cat.name,
        path: `/services/${cat.serviceSlug}`,
      })),
    ],
  });

  return (
    <div>
      <JsonLd data={pageLd} />
      <JsonLd data={collectionLd} />

      {/* Dark Hero */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Fleet & safety" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                Fleet categories &amp; safety
              </p>
              <h1 className="jc-display-hero mt-2 m-0 text-[var(--jc-ivory)]">
                Six ways up, one standard.
              </h1>
              <p
                data-speakable="true"
                className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]"
              >
                Every journey balances speed, cabin comfort, and operational discipline. Through NSOP and international AOC licensed carriers, flights are matched to verified aircraft across Indian and global airports.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {catalog.safetyBadges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ivory)]"
                  >
                    <ShieldCheck aria-hidden="true" className="size-3.5 text-[var(--jc-gold)]" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 lg:justify-end">
              <ConciergeTriggerButton
                label="Ask Jayant Concierge"
                variant="outline-light"
              />
              <InquiryTriggerButton
                label="Request a quote"
                prefill={{ service: "decide", topic: "Fleet Category Inquiry" }}
                variant="gold"
              />
              <Link href="/aircraft" className="jc-btn-outline-light">
                3D aircraft showroom
              </Link>
            </div>
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--jc-line-dark)] pt-8 lg:grid-cols-4">
            {catalog.stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[13px] text-[var(--jc-ivory-muted)]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 m-0 font-serif text-[34px] leading-none text-[var(--jc-ivory)] tabular-nums sm:text-[42px]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Dedicated 17-Aircraft Charter Dossier Directory & Side-by-Side Comparator */}
      <section
        id="aircraft-directory"
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="mb-10 max-w-[66ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Individual aircraft reference pages
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Explore {fleetAircraft.length} aircraft &amp; helicopter profiles.
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              Open any dedicated landing page below to test passenger cabin height fit, review seating layouts, check luggage volume, inspect non-stop hub routes, or compare up to three models side by side.
            </p>
          </div>

          <Suspense fallback={null}>
            <FleetDirectoryClient aircraftList={fleetAircraft} />
          </Suspense>

          {/* SSR Semantic HTML Full 17-Aircraft Specification Matrix (zero-JS & SEO/GEO crawlable) */}
          <div className="mt-16">
            <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
              Complete {fleetAircraft.length}-aircraft technical specification index
            </h3>
            <p className="mt-2 max-w-[64ch] text-[15px] leading-relaxed text-[var(--jc-muted)]">
              Reference values cover baseline manufacturer and regulatory specifications. Exact cabin seating, luggage weight, and runway or helipad feasibility are confirmed per itinerary by the licensed operating carrier.
            </p>

            <div
              tabIndex={0}
              role="region"
              aria-label={`Complete ${fleetAircraft.length}-aircraft technical comparison matrix`}
              className="jc-responsive-table-wrap mt-5"
            >
              <table className="jc-responsive-table">
                <thead>
                  <tr>
                    <th scope="col">Aircraft model</th>
                    <th scope="col">Class</th>
                    <th scope="col">Sellable seats</th>
                    <th scope="col">Cabin height</th>
                    <th scope="col">Max range</th>
                    <th scope="col">MTOW</th>
                  </tr>
                </thead>
                <tbody>
                  {fleetAircraft.map((ac) => (
                    <tr key={`matrix-${ac.slug}`}>
                      <th scope="row">
                        <Link
                          href={`/fleet/${ac.slug}`}
                          className="font-serif text-[17px] text-[var(--jc-ink)] underline decoration-[var(--jc-line-strong)] underline-offset-4 hover:text-[var(--jc-teal)]"
                        >
                          {ac.displayTitle}
                        </Link>
                      </th>
                      <td data-label="Class" className="text-[13.5px] text-[var(--jc-muted)]">
                        {ac.classification}
                      </td>
                      <td data-label="Seats" className="tabular-nums">
                        {ac.seating.sellablePassengerRange}
                      </td>
                      <td data-label="Cabin height" className="tabular-nums">
                        {ac.cabin.heightLabelMetric}
                      </td>
                      <td data-label="Max range" className="tabular-nums">
                        {ac.performance.rangeLabelMetric}
                      </td>
                      <td data-label="MTOW" className="tabular-nums">
                        {ac.weights.mtowLabelMetric}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Showroom Link */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-14 md:py-16"
      >
        <div className="jc-container flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-[58ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Interactive 3D Showroom
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Inspect flagship jet cabins in 3D.
            </h2>
            <p className="mt-3 m-0 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              Rotate exterior airframes, inspect parked vs. boarding configurations, and compare hangar studio models in our Interactive 3D Showroom.
            </p>
          </div>
          <Link href="/aircraft" className="jc-btn-teal shrink-0">
            Open Interactive 3D Showroom
          </Link>
        </div>
      </section>

      {/* Safety Standards */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Safety standards
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Nothing leaves the ground unchecked.
              </h2>
            </div>
            <p className="m-0 max-w-[48ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)] lg:justify-self-end">
              Every aircraft category is vetted for active Air Operator Certificate (AOC / NSOP) compliance, runway performance margins, and comprehensive passenger insurance before your quote is confirmed.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {catalog.safetyStandards.map((std) => (
              <article
                key={std.number}
                className="jc-editorial-card border border-[var(--jc-line-light)] p-7 sm:p-8"
              >
                <span className="text-[13px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                  {std.number}
                </span>
                <h3 className="mt-2 font-serif text-[25px] text-[var(--jc-ink)]">
                  {std.title}
                </h3>
                <p className="mt-3 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {std.detail}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--jc-line-light)] pt-8">
            <div>
              <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
                Inspect illustrative exterior geometry in 3D
              </h3>
              <p className="mt-1.5 m-0 text-[15px] text-[var(--jc-muted)]">
                Explore our interactive 3D showroom featuring the Hawker 4000 and Dassault Falcon 2000 Classic, or review transparent hourly pricing.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/aircraft" className="jc-btn-teal">
                Open 3D showroom
              </Link>
              <Link href="/pricing" className="jc-btn-outline-dark">
                See charter pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Fleet & Safety FAQs */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-16 md:py-24"
      >
        <div className="jc-container space-y-12">
          <FaqBlock
            items={fleetFaqs}
            heading="Fleet, helipads & safety questions."
            intro="Clear answers on DGCA-approved landing sites, MRO inspections, cabin amenities, luggage capacity, and passenger coverage."
          />
          <EditorialByline
            settings={settings}
            reviewedAt="2026-12-06"
            sourceNote="Aircraft class ranges, single vs. twin-engine helicopter mandates, and MRO oversight reviewed against DGCA NSOP and ICAO standards."
          />
        </div>
      </section>
    </div>
  );
}
