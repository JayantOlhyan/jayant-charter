import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getGlobalDestinationBySlug,
  getGlobalRouteBySlug,
  getMediaAsset,
  getPublishedGlobalRoutes,
  getServiceBySlug,
  getSiteSettings,
} from "@/content/repository";
import type { ServiceRecord } from "@/content/schemas";
import { buildPageMetadata, buildRouteJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { buildInquireHref } from "@/lib/inquire-links";

interface RouteDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedGlobalRoutes().map((rt) => ({ slug: rt.slug }));
}

export async function generateMetadata({
  params,
}: RouteDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const route = getGlobalRouteBySlug(slug);
  if (!route) return {};
  const og = getMediaAsset(route.seo.ogImageId);
  return buildPageMetadata({
    title: route.seo.title,
    description: route.seo.description,
    canonicalPath: `/routes/${route.slug}`,
    ogImage: og,
    noIndex: route.seo.noIndex,
  });
}

export default async function RouteDetailPage({ params }: RouteDetailProps) {
  const { slug } = await params;
  const route = getGlobalRouteBySlug(slug);
  if (!route) notFound();

  const settings = getSiteSettings();
  const heroMedia = getMediaAsset(route.heroMediaId);
  const isTransparentRender = heroMedia.type === "render";

  const originHub = getGlobalDestinationBySlug(route.originDestinationSlug);
  const destinationHub = getGlobalDestinationBySlug(route.destinationDestinationSlug);
  const recommendedServices = route.recommendedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((item): item is ServiceRecord => Boolean(item));
  const allRoutes = getPublishedGlobalRoutes();
  const currentIdx = allRoutes.findIndex((r) => r.slug === route.slug);
  const rotatedRoutes =
    currentIdx >= 0
      ? [...allRoutes.slice(currentIdx + 1), ...allRoutes.slice(0, currentIdx)]
      : allRoutes.filter((r) => r.slug !== route.slug);
  const relatedPeers = rotatedRoutes.filter(
    (r) =>
      r.regionBand === route.regionBand ||
      r.originDestinationSlug === route.originDestinationSlug ||
      r.destinationDestinationSlug === route.destinationDestinationSlug
  );
  const otherRoutes = [
    ...relatedPeers,
    ...rotatedRoutes.filter((r) => !relatedPeers.some((p) => p.slug === r.slug)),
  ].slice(0, 2);

  const routeLd = buildRouteJsonLd(route, heroMedia);
  const inquiryPrefill = {
    service: route.inquiryServiceKey,
    from: `${route.originCity} (${route.originCode})`,
    to: `${route.destinationCity} (${route.destinationCode})`,
    topic: route.inquiryTopic,
  };
  const fallbackInquireHref = buildInquireHref(inquiryPrefill);

  return (
    <div>
      <JsonLd data={routeLd} />

      {/* Hero */}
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
              { label: "Charter routes", href: "/routes" },
              { label: `${route.originCity} to ${route.destinationCity}` },
            ]}
          />

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)] tabular-nums">
                {route.regionBand} / {route.indicativeDistanceNm} / {route.indicativeFlightTime}
              </p>
              <h1 className="jc-display-hero mt-2 text-[var(--jc-ivory)]">
                {route.headline}
              </h1>
              <p className="mt-6 max-w-[52ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                {route.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <InquiryTriggerButton
                  label="Inquire on this route"
                  prefill={inquiryPrefill}
                  variant="gold"
                />
                <Link
                  href={fallbackInquireHref}
                  className="jc-btn-outline-light"
                >
                  Open full inquiry form
                </Link>
              </div>
            </div>

            <figure
              className={
                isTransparentRender
                  ? "jc-stage-twilight m-0 flex flex-col items-center rounded-[4px] border border-[var(--jc-line-dark)] p-6 sm:p-10"
                  : "m-0 overflow-hidden rounded-[4px] border border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)]"
              }
            >
              <img
                src={heroMedia.path}
                alt={heroMedia.alt}
                width={heroMedia.width}
                height={heroMedia.height}
                fetchPriority="high"
                className={
                  isTransparentRender
                    ? "jc-aircraft-shadow w-full object-contain"
                    : "aspect-[16/10] w-full object-cover"
                }
              />
              <figcaption
                className={
                  isTransparentRender
                    ? "mt-5 text-[13px] text-[var(--jc-ivory-muted)]"
                    : "border-t border-[var(--jc-line-dark)] bg-[var(--jc-teal-deep)] px-5 py-3.5 text-[13px] text-[var(--jc-ivory-muted)]"
                }
              >
                {heroMedia.caption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* GEO Sector Overview & Airport Pairings */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div>
            <h2 className="jc-display-section text-[var(--jc-ink)]">
              {route.originCity} to {route.destinationCity} corridor overview
            </h2>
            <p
              data-speakable="true"
              className="mt-6 rounded-[4px] border-l-2 border-[var(--jc-teal)] bg-[var(--jc-stone)] px-5 py-4 text-[16px] leading-relaxed text-[var(--jc-ink)]"
            >
              {route.citableOverview}
            </p>
            {route.sectorBrief && route.sectorBrief.length > 0 && (
              <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[var(--jc-muted)]">
                {route.sectorBrief.map((para) => (
                  <p key={para} className="m-0 max-w-[62ch]">
                    {para}
                  </p>
                ))}
              </div>
            )}
            <h3 className="mt-10 font-serif text-[24px] text-[var(--jc-ink)]">
              Permits, winds, and customs for {route.originCode} to {route.destinationCode}
            </h3>
            <ul className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              {route.operationalConsiderations.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>

            {route.seasonalAndRoutingNotes && route.seasonalAndRoutingNotes.length > 0 && (
              <div className="mt-10 border-t border-[var(--jc-line-light)] pt-8">
                <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
                  Seasonal winds, slots, and routing notes
                </h3>
                <ul className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
                  {route.seasonalAndRoutingNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            {route.planningChecklist && route.planningChecklist.length > 0 && (
              <div className="mt-10 border-t border-[var(--jc-line-light)] pt-8">
                <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
                  Helpful details to share for {route.originCity} to {route.destinationCity}
                </h3>
                <ul className="mt-4 space-y-2.5 text-[15.5px] leading-relaxed text-[var(--jc-ink)]">
                  {route.planningChecklist.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="jc-editorial-card h-fit p-7 sm:p-9">
            <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
              Preferred airport pairing
            </h3>
            <div className="mt-5 space-y-5 border-t border-[var(--jc-line-light)] pt-5 text-[14.5px]">
              <div>
                <p className="m-0 text-[13px] font-semibold text-[var(--jc-muted)]">
                  Departure options ({route.originCity})
                </p>
                <ul className="mt-2 space-y-1.5 text-[var(--jc-ink)]">
                  {route.airportPairing.departureOptions.map((ap) => (
                    <li key={ap}>{ap}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-[var(--jc-line-light)] pt-4">
                <p className="m-0 text-[13px] font-semibold text-[var(--jc-muted)]">
                  Arrival options ({route.destinationCity})
                </p>
                <ul className="mt-2 space-y-1.5 text-[var(--jc-ink)]">
                  {route.airportPairing.arrivalOptions.map((ap) => (
                    <li key={ap}>{ap}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-7 space-y-3">
              <InquiryTriggerButton
                label={`Request ${route.originCity} to ${route.destinationCity}`}
                prefill={inquiryPrefill}
                variant="teal"
                className="w-full"
              />
              <InquiryTriggerButton
                label={`Inquire on reverse (${route.destinationCity} to ${route.originCity})`}
                prefill={{
                  ...inquiryPrefill,
                  from: `${route.destinationCity} (${route.destinationCode})`,
                  to: `${route.originCity} (${route.originCode})`,
                  topic: `Route: ${route.destinationCity} to ${route.originCity}`,
                }}
                variant="outline-dark"
                className="w-full"
              />
            </div>
          </aside>
        </div>
      </section>

      {/* Aircraft Classes for This Sector */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          <h2 className="jc-display-section text-[var(--jc-ink)]">
            Aircraft categories for {route.originCity} to {route.destinationCity}
          </h2>
          <p className="mt-3 max-w-[60ch] text-[15px] text-[var(--jc-muted)]">
            {route.indicativeDistanceNm} ({route.indicativeFlightTime}) figures are indicative only. Tail selection, range under actual passenger load, and pricing are confirmed per itinerary by the operating carrier.
          </p>

          <div className="mt-8 space-y-4 md:hidden">
            {route.recommendedAircraftClasses.map((cls) => (
              <article
                key={cls.category}
                className="jc-editorial-card border border-[var(--jc-line-light)] p-6"
              >
                <h3 className="font-serif text-[22px] text-[var(--jc-ink)]">
                  {cls.category}
                </h3>
                <p className="mt-2 text-[14px] font-semibold text-[var(--jc-teal)] tabular-nums">
                  Typical endurance: {cls.typicalEndurance}
                </p>
                <p className="mt-3 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {cls.cabinFit}
                </p>
              </article>
            ))}
          </div>

          <div className="jc-editorial-card mt-10 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-ivory)] text-[13px] font-semibold text-[var(--jc-ink)]">
                  <th className="px-5 py-4">Aircraft category</th>
                  <th className="px-5 py-4">Typical endurance</th>
                  <th className="px-5 py-4">Corridor &amp; cabin suitability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jc-line-light)]">
                {route.recommendedAircraftClasses.map((cls) => (
                  <tr key={cls.category}>
                    <td className="px-5 py-4 font-serif text-[19px] text-[var(--jc-ink)]">
                      {cls.category}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[var(--jc-teal)] tabular-nums whitespace-nowrap">
                      {cls.typicalEndurance}
                    </td>
                    <td className="px-5 py-4 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                      {cls.cabinFit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Endpoint Hubs, Related Services & Other Corridors */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-20 md:py-24"
      >
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
              Hub guides at each end
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {originHub && (
                <Link
                  href={`/destinations/${originHub.slug}`}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-5 transition-colors hover:border-[var(--jc-teal)]"
                >
                  <span className="block text-[12px] text-[var(--jc-muted)]">
                    Origin hub / {originHub.country}
                  </span>
                  <span className="mt-1 block font-serif text-[22px] text-[var(--jc-ink)]">
                    {originHub.city}
                  </span>
                </Link>
              )}
              {destinationHub && (
                <Link
                  href={`/destinations/${destinationHub.slug}`}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-5 transition-colors hover:border-[var(--jc-teal)]"
                >
                  <span className="block text-[12px] text-[var(--jc-muted)]">
                    Destination hub / {destinationHub.country}
                  </span>
                  <span className="mt-1 block font-serif text-[22px] text-[var(--jc-ink)]">
                    {destinationHub.city}
                  </span>
                </Link>
              )}
            </div>

            <div className="mt-8 border-t border-[var(--jc-line-light)] pt-6">
              <p className="m-0 text-[13px] font-semibold text-[var(--jc-ink)]">
                Charter options for {route.originCity} to {route.destinationCity}
              </p>
              <div className="mt-3 flex flex-wrap gap-5 text-[14.5px]">
                {recommendedServices.map((svc) => (
                  <Link
                    key={svc.slug}
                    href={`/services/${svc.slug}`}
                    className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
                  >
                    {svc.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
              Connected {route.regionBand} corridors
            </h2>
            <div className="mt-6 space-y-3">
              {otherRoutes.map((other) => (
                <Link
                  key={other.slug}
                  href={`/routes/${other.slug}`}
                  className="flex items-center justify-between gap-4 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-5 py-4 transition-colors hover:border-[var(--jc-teal)]"
                >
                  <div>
                    <span className="block font-serif text-[20px] text-[var(--jc-ink)]">
                      {other.originCity} to {other.destinationCity}
                    </span>
                    <span className="block text-[13px] text-[var(--jc-muted)] tabular-nums">
                      {other.indicativeDistanceNm} / {other.indicativeFlightTime}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-[var(--jc-teal)]">
                    Guide
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Corridor FAQs & Editorial Attribution */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-t border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          {route.faqs && route.faqs.length > 0 && (
            <FaqBlock
              items={route.faqs}
              heading={`${route.originCity} to ${route.destinationCity} questions.`}
              intro={`Range margins, FBO options, and permit timing for ${route.originCode} to ${route.destinationCode} flights.`}
            />
          )}

          <EditorialByline
            settings={settings}
            reviewedAt={route.reviewedAt}
            sourceNote={`Indicative sector distance, flight time, and permit guidance verified for ${route.originCity} to ${route.destinationCity}.`}
          />
        </div>
      </section>
    </div>
  );
}
