import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Box } from "lucide-react";
import {
  getAircraftBySlug,
  getCharterCatalog,
  getMediaAsset,
  getPublishedFleetAircraftBaseline,
  getSiteSettings,
} from "@/content/repository";
import {
  getEffectiveFleetAircraftBySlug,
  getEffectiveFleetAircraftList,
  sanitizeFleetAircraftForPublic,
} from "@/server/fleet-cms-store";
import type { FleetAircraftRecord } from "@/content/schemas";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { MediaPicture } from "@/components/media/MediaPicture";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildFleetAircraftJsonLd, buildPageMetadata } from "@/lib/seo";
import { AircraftMediaGallery } from "@/features/fleet/AircraftMediaGallery";
import {
  AircraftDossierInteractive,
  AircraftShareAndPrintButtons,
} from "@/features/fleet/AircraftDossierInteractive";
import { DgcaVerificationDrawer } from "@/features/fleet/DgcaVerificationDrawer";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60;

interface FleetAircraftPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedFleetAircraftBaseline().map((ac) => ({ slug: ac.slug }));
}

export async function generateMetadata({
  params,
}: FleetAircraftPageProps): Promise<Metadata> {
  const { slug } = await params;
  const aircraft = await getEffectiveFleetAircraftBySlug(slug);
  if (!aircraft) return {};
  const og = getMediaAsset(aircraft.seo.ogImageId);
  return buildPageMetadata({
    title: aircraft.seo.title,
    description: aircraft.seo.description,
    canonicalPath: `/fleet/${aircraft.slug}`,
    ogImage: og,
    noIndex: aircraft.seo.noIndex,
  });
}

export default async function FleetAircraftDetailPage({
  params,
}: FleetAircraftPageProps) {
  const { slug } = await params;
  const rawAircraft = await getEffectiveFleetAircraftBySlug(slug);
  if (!rawAircraft) notFound();
  const aircraft = sanitizeFleetAircraftForPublic(rawAircraft);

  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const pricingCard = catalog.pricing.cards.find(
    (c) => c.serviceKey === aircraft.inquiryServiceKey
  );
  const allFleet = (await getEffectiveFleetAircraftList()).map(
    sanitizeFleetAircraftForPublic
  );
  const relatedShowroomAircraft = aircraft.related3dShowroomSlug
    ? getAircraftBySlug(aircraft.related3dShowroomSlug)
    : undefined;
  const heroMedia = getMediaAsset(aircraft.heroMediaId);
  const aircraftLd = buildFleetAircraftJsonLd(aircraft, heroMedia);

  const relatedAircraft = aircraft.relatedFleetSlugs
    .map((relSlug) => allFleet.find((item) => item.slug === relSlug))
    .filter((item): item is FleetAircraftRecord => Boolean(item))
    .slice(0, 3);

  const isPending = aircraft.verificationStatus !== "dgca-permit-listed";

  return (
    <div>
      <JsonLd data={aircraftLd} />

      {/* Section 1: Dark Espresso Hero, KPIs & Multi-Photo / 3D Gallery */}
      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="jc-dark-espresso py-12 text-[var(--jc-ivory)] md:py-16"
      >
        <div className="jc-container space-y-8">
          <Breadcrumbs
            surface="dark"
            items={[
              { label: "Home", href: "/" },
              { label: "Fleet & safety", href: "/fleet" },
              { label: aircraft.displayTitle },
            ]}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-12">
            {/* Left Column: Title, Summary, Status, CTAs, KPIs */}
            <div className="min-w-0 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-[var(--jc-line-dark-strong)] bg-[var(--jc-teal-elevated)] text-[12.5px] font-medium text-[var(--jc-gold)]"
                  >
                    {aircraft.classification}
                  </Badge>
                  {isPending && (
                    <Badge
                      variant="outline"
                      className="border-[var(--jc-gold)] bg-[var(--jc-teal)] text-[12px] font-semibold text-[var(--jc-ivory)]"
                    >
                      Verification pending
                    </Badge>
                  )}
                </div>

                <h1 className="jc-display-hero mt-3 m-0 text-[var(--jc-ivory)]">
                  {aircraft.displayTitle}
                </h1>
                <p className="mt-2 m-0 text-[14.5px] font-medium text-[var(--jc-ivory-muted)]">
                  {aircraft.manufacturer}
                </p>
                <p
                  data-speakable="true"
                  className="mt-4 mb-0 max-w-[56ch] text-[17px] leading-relaxed text-[var(--jc-ivory-soft)]"
                >
                  {aircraft.summary}
                </p>
              </div>

              {aircraft.statusBannerText && (
                <div
                  role="note"
                  className="flex items-start gap-3 rounded-[4px] border border-[var(--jc-gold)]/55 bg-[var(--jc-teal-elevated)] p-4 text-[13.5px] leading-relaxed text-[var(--jc-ivory-soft)]"
                >
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[var(--jc-gold)]"
                  />
                  <span>{aircraft.statusBannerText}</span>
                </div>
              )}

              {/* Primary CTA + Route Jump + Share / Print Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <InquiryTriggerButton
                  label="Request quote for this aircraft"
                  variant="gold"
                  prefill={{
                    service: aircraft.inquiryServiceKey,
                    aircraftId: aircraft.id,
                    topic: `${aircraft.displayTitle} Inquiry`,
                  }}
                />
                <a
                  href="#book-route"
                  className="jc-no-print jc-btn-outline-light !min-h-11 !px-4 !text-[13.5px]"
                >
                  Plan &amp; book route
                </a>
                <a
                  href="#booking-pdf"
                  className="jc-no-print jc-btn-outline-light !min-h-11 !px-4 !text-[13.5px]"
                >
                  Booking PDF
                </a>
                <AircraftShareAndPrintButtons displayTitle={aircraft.displayTitle} />
              </div>

              {/* Container-aware 5-KPI Strip (1 col <310px cover -> 2 col phone -> 3 col foldable -> 5 col desktop) */}
              <div className="jc-fleet-kpi-container border-t border-[var(--jc-line-dark)] pt-6">
                <dl className="jc-fleet-kpi-grid m-0">
                  <div>
                    <dt className="text-[12px] text-[var(--jc-ivory-muted)]">
                      Sellable seats
                    </dt>
                    <dd className="mt-1 m-0 font-serif text-[20px] leading-tight text-[var(--jc-ivory)] tabular-nums">
                      {aircraft.seating.sellablePassengerRange}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--jc-ivory-muted)]">
                      Cabin height
                    </dt>
                    <dd className="mt-1 m-0 font-serif text-[20px] leading-tight text-[var(--jc-ivory)] tabular-nums">
                      {aircraft.cabin.heightLabelMetric}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--jc-ivory-muted)]">
                      Max range
                    </dt>
                    <dd className="mt-1 m-0 font-serif text-[20px] leading-tight text-[var(--jc-ivory)] tabular-nums">
                      {aircraft.performance.rangeLabelMetric}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--jc-ivory-muted)]">
                      Cruise speed
                    </dt>
                    <dd className="mt-1 m-0 font-serif text-[20px] leading-tight text-[var(--jc-ivory)] tabular-nums">
                      {aircraft.performance.cruiseSpeedLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[var(--jc-ivory-muted)]">
                      Max takeoff weight
                    </dt>
                    <dd className="mt-1 m-0 font-serif text-[20px] leading-tight text-[var(--jc-ivory)] tabular-nums">
                      {aircraft.weights.mtowLabelMetric}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Right Column: Multi-Photo Gallery (or Live 3D Viewer if enabled via CMS) */}
            <div className="min-w-0">
              <AircraftMediaGallery
                aircraft={aircraft}
                enableLive3D={settings.featureFlags.enableLive3D}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sections 2-7: Interactive Cabin Fit Studio, Floorplan, Route Booking, Range/Hub Routes, Spec Table & Booking PDF */}
      <AircraftDossierInteractive
        aircraft={aircraft}
        pricingCard={pricingCard}
        cancellationTiers={catalog.cancellationPolicy.charterTiers}
      />

      {/* Section 8: Overview Narrative & DGCA Permit / Operator Verification */}
      <section
        id="overview"
        tabIndex={-1}
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory scroll-mt-32 border-b border-[var(--jc-line-light)] py-14 md:py-22"
      >
        <div className="jc-container space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
            <div className="min-w-0">
              <h2 className="jc-display-section m-0 text-[var(--jc-ink)]">
                Charter planning overview
              </h2>
              <div className="mt-5 space-y-4 text-[16.5px] leading-relaxed text-[var(--jc-muted)]">
                {aircraft.overview.map((para) => (
                  <p key={para} className="m-0 max-w-[62ch]">
                    {para}
                  </p>
                ))}
              </div>
            </div>

            {aircraft.related3dShowroomSlug && (
              <aside className="flex flex-col justify-between rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] p-6">
                <div>
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--jc-teal)]">
                    <Box aria-hidden="true" className="size-4 shrink-0" />
                    <span>Interactive 3D comparison</span>
                  </div>
                  <h3 className="mt-2 m-0 font-serif text-[23px] text-[var(--jc-ink)]">
                    Explore {relatedShowroomAircraft?.displayTitle || "the 3D exterior"} in 3D
                  </h3>
                  <p className="mt-2.5 mb-0 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                    {aircraft.related3dShowroomNote}
                  </p>
                </div>
                <div className="mt-5">
                  <Link
                    href={`/aircraft/${aircraft.related3dShowroomSlug}`}
                    className="jc-btn-outline-dark"
                  >
                    Open 3D study
                  </Link>
                </div>
              </aside>
            )}
          </div>

          <DgcaVerificationDrawer aircraft={aircraft} />
        </div>
      </section>

      {/* Section 7: Aircraft FAQs, Related Aircraft & Contextual Inquiry Banner */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-16 md:py-24"
      >
        <div className="jc-container space-y-16">
          <FaqBlock
            items={aircraft.faqs}
            heading={`${aircraft.model} charter questions.`}
            intro="Clear answers on seating, cabin height fit, luggage hold limits, and route performance."
          />

          {relatedAircraft.length > 0 && (
            <div>
              <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
                Compare similar charter aircraft
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {relatedAircraft.map((rel) => {
                  const thumb = rel.gallery[0];
                  return (
                    <Link
                      key={rel.slug}
                      href={`/fleet/${rel.slug}`}
                      className="group flex flex-col overflow-hidden rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] transition-colors hover:border-[var(--jc-teal)]"
                    >
                      {thumb && (
                        <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)]">
                          <MediaPicture
                            src={thumb.url}
                            sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 400px"
                            alt={thumb.alt}
                            width={thumb.width ?? 1400}
                            height={thumb.height ?? 900}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <p className="m-0 text-[12.5px] font-medium text-[var(--jc-muted)]">
                          {rel.classification}
                        </p>
                        <h3 className="mt-1 m-0 font-serif text-[21px] text-[var(--jc-ink)]">
                          {rel.displayTitle}
                        </h3>
                        <p className="mt-2 mb-0 text-[13.5px] text-[var(--jc-muted)] tabular-nums">
                          {rel.seating.sellablePassengerRange}, {rel.performance.rangeLabelMetric}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Contextual Callback Banner */}
          <div className="jc-no-print flex flex-col justify-between gap-6 rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-teal)] p-7 text-[var(--jc-ivory)] md:flex-row md:items-center md:p-11">
            <div className="max-w-[56ch]">
              <h2 className="font-serif text-[30px] leading-tight text-[var(--jc-ivory)]">
                Check live availability for {aircraft.displayTitle}
              </h2>
              <p className="mt-3 mb-0 text-[15px] leading-relaxed text-[var(--jc-ivory-soft)]">
                Share your departure city, destination, preferred date, and passenger count. Jayant will verify runway or helipad feasibility, baggage margin, and written pricing directly with licensed operating carriers.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <InquiryTriggerButton
                label="Request a callback"
                variant="gold"
                prefill={{
                  service: aircraft.inquiryServiceKey,
                  aircraftId: aircraft.id,
                  topic: aircraft.displayTitle,
                }}
              />
              <Link href="/fleet" className="jc-btn-outline-light">
                All {allFleet.length} aircraft
              </Link>
            </div>
          </div>

          <EditorialByline
            settings={settings}
            reviewedAt={aircraft.reviewedAt}
            sourceNote="Reference dimensions, weights, and range figures describe baseline manufacturer or regulatory conditions. The operating carrier confirms assigned aircraft, seating, baggage, and sector performance per itinerary."
          />
        </div>
      </section>
    </div>
  );
}
