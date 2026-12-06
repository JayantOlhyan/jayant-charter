import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
  getSiteSettings,
} from "@/content/repository";
import { getEffectiveFleetAircraftList } from "@/server/fleet-cms-store";
import type { MediaAsset } from "@/content/schemas";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { FleetCategoryExplorer } from "@/features/charter/FleetCategoryExplorer";
import { FleetDirectoryClient } from "@/features/fleet/FleetDirectoryClient";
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
    "Compare 17 private jet, group charter, turboprop, and helicopter reference profiles with cabin heights, baggage holds, range reach, and DGCA safety standards.",
  canonicalPath: "/fleet",
  ogImage,
});

export default async function FleetPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const fleetFaqs = getFaqsByScope("fleet");
  const fleetAircraft = await getEffectiveFleetAircraftList();

  const mediaById: Record<string, MediaAsset> = {};
  for (const item of catalog.fleetCategories) {
    mediaById[item.mediaId] = getMediaAsset(item.mediaId);
  }

  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Charter Fleet Categories & DGCA Safety",
    description:
      "Compare twin-engine helicopters, light to large-cabin jets, and chartered airliners across 500+ Indian cities with DGCA MRO safety and insurance.",
    path: "/fleet",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  const collectionLd = buildCollectionJsonLd({
    name: "Charter Aircraft Catalogue & Reference Profiles",
    description:
      "17 private jet, regional group charter, turboprop, and helicopter reference profiles with cabin dimensions, seating, baggage, range, and DGCA safety benchmarks.",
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
                Every journey balances speed, cabin comfort, and absolute operational discipline. Through NSOP-licensed carriers across 500+ Indian cities and international hubs, every flight meets strict Directorate General of Civil Aviation (DGCA) and international MRO benchmarks.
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
              Explore all 17 aircraft &amp; helicopter profiles.
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              Open any dedicated landing page below to test passenger cabin height fit, review seating layouts, check luggage volume, inspect non-stop hub routes, or compare up to three models side by side.
            </p>
          </div>

          <FleetDirectoryClient aircraftList={fleetAircraft} />

          {/* SSR Semantic HTML Full 17-Aircraft Specification Matrix (zero-JS & SEO/GEO crawlable) */}
          <div className="mt-16">
            <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
              Complete 17-aircraft technical specification index
            </h3>
            <p className="mt-2 max-w-[64ch] text-[15px] leading-relaxed text-[var(--jc-muted)]">
              Reference values cover baseline manufacturer and regulatory specifications. Exact cabin seating, luggage weight, and runway or helipad feasibility are confirmed per itinerary by the licensed operating carrier.
            </p>

            <div
              tabIndex={0}
              role="region"
              aria-label="Complete 17-aircraft technical comparison matrix"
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

      {/* Six Aircraft Categories */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="mb-10 max-w-[60ch]">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              What we fly
            </p>
            <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
              Six aircraft classes, one charter desk.
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              From short-hop twin-engine helicopters for rallies, temple circuits, and aerial flower showers to intercontinental large-cabin jets and 50 to 180-seat chartered airliners.
            </p>
          </div>

          <FleetCategoryExplorer
            categories={catalog.fleetCategories}
            mediaById={mediaById}
          />

          {/* Side-by-side Semantic Comparison Matrix (SSR readable for SEO/GEO/AEO) */}
          <div className="mt-14">
            <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
              Side-by-side category comparison matrix
            </h3>
            <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-[var(--jc-muted)]">
              All categories below are arranged through verified NSOP and international AOC operators; aircraft shown across this website remain illustrative rather than an owned fleet claim.
            </p>
            <div className="jc-editorial-card mt-5 overflow-x-auto border border-[var(--jc-line-light)]">
              <table className="w-full border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)] text-[13px] font-semibold text-[var(--jc-ink)]">
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Classification</th>
                    <th className="px-5 py-4">Typical seats</th>
                    <th className="px-5 py-4">Range</th>
                    <th className="px-5 py-4">Primary missions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--jc-line-light)]">
                  {catalog.fleetCategories.map((cat) => (
                    <tr key={`row-${cat.id}`}>
                      <td className="px-5 py-4 font-semibold text-[var(--jc-ink)]">
                        <Link
                          href={`/services/${cat.serviceSlug}`}
                          className="underline decoration-[var(--jc-line-strong)] underline-offset-4 hover:decoration-[var(--jc-teal)]"
                        >
                          {cat.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-[var(--jc-teal)] font-medium whitespace-nowrap">
                        {cat.tag}
                      </td>
                      <td className="px-5 py-4 text-[var(--jc-ink)] tabular-nums whitespace-nowrap">
                        {cat.seats}
                      </td>
                      <td className="px-5 py-4 text-[var(--jc-ink)] tabular-nums whitespace-nowrap">
                        {cat.range}
                      </td>
                      <td className="px-5 py-4 text-[var(--jc-muted)]">
                        {cat.blurb}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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
