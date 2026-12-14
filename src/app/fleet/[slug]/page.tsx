import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Box } from "lucide-react";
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
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { MediaPicture } from "@/components/media/MediaPicture";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildFleetAircraftJsonLd, buildPageMetadata } from "@/lib/seo";
import { AircraftMediaGallery } from "@/features/fleet/AircraftMediaGallery";
import { AircraftDossierInteractive } from "@/features/fleet/AircraftDossierInteractive";
import { DgcaVerificationDrawer } from "@/features/fleet/DgcaVerificationDrawer";
import { AircraftStudioExperience } from "@/features/fleet/AircraftStudioExperience";
import { HelicopterOperationsCard } from "@/features/fleet/HelicopterOperationsCard";
import {
  getVerifiedExteriorHeroPhoto,
  toPublicCatalogueAircraft,
} from "@/lib/aircraft-catalogue";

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
  const publicAircraft = toPublicCatalogueAircraft(aircraft);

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

  return (
    <div>
      <JsonLd data={aircraftLd} />

      {/* Section 1: Mobile-First Ivory Studio 3D Showcase & Reversible Scroll Choreography */}
      <Suspense fallback={null}>
        <AircraftStudioExperience
          aircraft={publicAircraft}
          settings={settings}
        />
      </Suspense>

      {/* Helicopter Transfers, Access & Landing Considerations (rotary-wing only) */}
      <HelicopterOperationsCard aircraft={publicAircraft} />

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

          <div className="space-y-4">
            <h3 className="font-serif text-[23px] text-[var(--jc-ink)]">
              Reference photography &amp; interior views
            </h3>
            <AircraftMediaGallery
              aircraft={aircraft}
              enableLive3D={settings.featureFlags.enableLive3D}
            />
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
                  const thumb = getVerifiedExteriorHeroPhoto(rel);
                  return (
                    <Link
                      key={rel.slug}
                      href={`/fleet/${rel.slug}`}
                      className="group flex flex-col overflow-hidden rounded-[4px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] transition-colors hover:border-[var(--jc-teal)]"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--jc-line-light)] bg-[var(--jc-stone)]">
                        {thumb ? (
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
                        ) : (
                          <div className="flex size-full flex-col items-center justify-center bg-[var(--jc-ivory)] px-4 text-center">
                            <span
                              aria-hidden="true"
                              className="mb-2 h-[2px] w-8 rounded-full bg-[var(--jc-studio-champagne)]"
                            />
                            <span className="font-serif text-[18px] leading-tight text-[var(--jc-studio-navy)]">
                              {rel.displayTitle}
                            </span>
                            <span className="mt-1 text-[11.5px] font-medium text-[var(--jc-muted)]">
                              Interactive 3D exterior on page · Verified exterior photo pending
                            </span>
                          </div>
                        )}
                      </div>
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
                Request availability &amp; operator verification for {aircraft.displayTitle}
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
