import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAircraftById,
  getFaqsByIds,
  getGlobalDestinationBySlug,
  getGlobalRouteBySlug,
  getMediaAsset,
  getPublishedServices,
  getServiceBySlug,
  getSiteSettings,
} from "@/content/repository";
import {
  getEffectiveFleetAircraftList,
  sanitizeFleetAircraftForPublic,
} from "@/server/fleet-cms-store";
import type {
  AircraftRecord,
  GlobalDestination,
  GlobalRoute,
  ServiceRecord,
} from "@/content/schemas";
import { buildPageMetadata, buildServiceJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { buildInquireHref } from "@/lib/inquire-links";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedServices().map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};
  const og = getMediaAsset(service.seo.ogImageId);
  return buildPageMetadata({
    title: service.seo.title,
    description: service.seo.description,
    canonicalPath: `/services/${service.slug}`,
    ogImage: og,
    noIndex: service.seo.noIndex,
  });
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const settings = getSiteSettings();
  const heroMedia = getMediaAsset(service.heroMediaId);
  const relatedAircraft = service.relatedAircraftIds
    .map((id) => getAircraftById(id))
    .filter((item): item is AircraftRecord => Boolean(item));
  const allFleetDossiers = (await getEffectiveFleetAircraftList()).map(
    sanitizeFleetAircraftForPublic
  );
  const matchingFleetDossiers = (() => {
    if (service.slug === "ultra-long-range") {
      return allFleetDossiers.filter((f) =>
        [
          "bombardier-global-6000",
          "dassault-falcon-2000lx",
          "embraer-legacy-emb-135bj",
          "hawker-4000",
        ].includes(f.slug)
      );
    }
    if (service.inquiryServiceKey === "helicopter") {
      return allFleetDossiers.filter((f) => f.inquiryServiceKey === "helicopter");
    }
    if (service.inquiryServiceKey === "group-charter") {
      return allFleetDossiers.filter(
        (f) =>
          f.inquiryServiceKey === "group-charter" ||
          f.slug === "mil-mi-172" ||
          f.slug === "embraer-legacy-emb-135bj"
      );
    }
    if (service.inquiryServiceKey === "private-jet") {
      return allFleetDossiers.filter((f) => f.inquiryServiceKey === "private-jet");
    }
    return allFleetDossiers.filter((f) =>
      [
        "cessna-citation-cj2-plus",
        "hawker-850xp",
        "hawker-4000",
        "dassault-falcon-2000lx",
        "bombardier-global-6000",
        "pilatus-pc-12-47e",
        "atr-72-600",
        "airbus-a320-charter",
        "leonardo-aw139",
        "mil-mi-172",
      ].includes(f.slug)
    );
  })();
  const faqs = getFaqsByIds(service.faqIds);
  const relatedServices = service.relatedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((item): item is ServiceRecord => Boolean(item));
  const relatedDestinations = service.relatedDestinationSlugs
    .map((d) => getGlobalDestinationBySlug(d))
    .filter((item): item is GlobalDestination => Boolean(item));
  const relatedRoutes = service.relatedRouteSlugs
    .map((r) => getGlobalRouteBySlug(r))
    .filter((item): item is GlobalRoute => Boolean(item));

  const isTransparentRender = heroMedia.type === "render";
  const serviceLd = buildServiceJsonLd(service, heroMedia);

  const inquiryPrefill = {
    service: service.inquiryServiceKey,
    topic: service.inquiryTopic,
  };
  const fallbackInquireHref = buildInquireHref(inquiryPrefill);

  return (
    <div>
      <JsonLd data={serviceLd} />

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
              { label: "Services", href: "/services" },
              { label: service.title },
            ]}
          />

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)]">
                {service.categoryLabel}
              </p>
              <h1 className="jc-display-hero mt-2 text-[var(--jc-ivory)]">
                {service.headline}
              </h1>
              <p className="mt-6 max-w-[50ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                {service.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <InquiryTriggerButton
                  label={service.ctaLabel}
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

      {/* GEO Executive Summary, Editorial Overview & Inquiry Checklist */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-20 md:py-28"
      >
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div>
            <h2 className="jc-display-section text-[var(--jc-ink)]">
              How we arrange {service.title.toLowerCase()} worldwide
            </h2>
            <p
              data-speakable="true"
              className="mt-6 rounded-[4px] border-l-2 border-[var(--jc-teal)] bg-[var(--jc-stone)] px-5 py-4 text-[16px] leading-relaxed text-[var(--jc-ink)]"
            >
              {service.citableDefinition}
            </p>
            <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-[var(--jc-muted)]">
              {service.editorialIntro.map((paragraph) => (
                <p key={paragraph} className="m-0 max-w-[60ch]">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 border-t border-[var(--jc-line-light)] pt-6">
              <p className="m-0 text-[13px] font-semibold text-[var(--jc-ink)]">
                Global operational coverage
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {service.globalRegions.map((region) => (
                  <span
                    key={region}
                    className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3.5 py-1.5 text-[13px] text-[var(--jc-ink)]"
                  >
                    {region}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="jc-editorial-card h-fit p-7 sm:p-9">
            <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
              Helpful details to share
            </h3>
            <p className="mt-2.5 text-[14px] text-[var(--jc-muted)]">
              Name and phone number are enough to begin. Include any of the points below if you already have them:
            </p>
            <ul className="mt-5 space-y-3 border-t border-[var(--jc-line-light)] pt-5 text-[15px] text-[var(--jc-ink)]">
              {service.inquiryChecklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mt-7 space-y-3">
              <InquiryTriggerButton
                label="Request a callback"
                prefill={inquiryPrefill}
                variant="teal"
                className="w-full"
              />
              <Link
                href={fallbackInquireHref}
                className="jc-btn-outline-dark w-full"
              >
                Add full itinerary details
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Aircraft Classes & Operational Verification Standards */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div>
              <h2 className="jc-display-section text-[var(--jc-ink)]">
                Typical aircraft classes sourced
              </h2>
              <p className="mt-3 max-w-[56ch] text-[15px] text-[var(--jc-muted)]">
                Categories below illustrate how licensed operators match airframes to this mission; exact tail assignment depends on route, payload, and date availability.
              </p>
              <div className="mt-8 space-y-4 md:hidden">
                {service.typicalAircraftClasses.map((cls) => (
                  <div
                    key={cls.name}
                    className="jc-editorial-card border border-[var(--jc-line-light)] p-6"
                  >
                    <h3 className="font-serif text-[22px] text-[var(--jc-ink)]">
                      {cls.name}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                      {cls.role}
                    </p>
                    <p className="mt-4 mb-0 border-t border-[var(--jc-line-light)] pt-3 text-[13px] font-semibold text-[var(--jc-teal)] tabular-nums">
                      Typical endurance: {cls.typicalRange}
                    </p>
                  </div>
                ))}
              </div>

              <div className="jc-editorial-card mt-8 hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-[15px]">
                  <thead>
                    <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-ivory)] text-[13px] font-semibold text-[var(--jc-ink)]">
                      <th className="px-5 py-3.5">Aircraft class</th>
                      <th className="px-5 py-3.5">Typical mission fit</th>
                      <th className="px-5 py-3.5">Indicative endurance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--jc-line-light)]">
                    {service.typicalAircraftClasses.map((cls) => (
                      <tr key={cls.name}>
                        <td className="px-5 py-4 font-serif text-[18px] text-[var(--jc-ink)]">
                          {cls.name}
                        </td>
                        <td className="px-5 py-4 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                          {cls.role}
                        </td>
                        <td className="px-5 py-4 font-semibold text-[var(--jc-teal)] tabular-nums whitespace-nowrap">
                          {cls.typicalRange}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h2 className="jc-display-section text-[var(--jc-ink)]">
                Verification standards
              </h2>
              <ul className="mt-8 space-y-4 border-t border-[var(--jc-line-strong)] pt-6 text-[15.5px] leading-relaxed text-[var(--jc-ink)]">
                {service.operationalStandards.map((std) => (
                  <li key={std} className="border-b border-[var(--jc-line-light)] pb-4">
                    {std}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Common Mission Scenarios */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          <h2 className="jc-display-section text-[var(--jc-ink)]">
            Common mission requirements
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {service.useCases.map((useCase, idx) => (
              <article
                key={useCase.title}
                className="border-t border-[var(--jc-line-strong)] pt-6"
              >
                <span className="font-serif text-[18px] text-[var(--jc-muted)] tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-[24px] leading-snug text-[var(--jc-ink)]">
                  {useCase.title}
                </h3>
                <p className="mt-3 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {useCase.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Unified Aircraft & Helicopter Dossiers + 3D Showroom Links */}
      {(matchingFleetDossiers.length > 0 || relatedAircraft.length > 0) && (
        <section
          data-nav-theme="light"
          data-surface="light"
          className="surface-stone border-b border-[var(--jc-line-light)] py-20 md:py-24"
        >
          <div className="jc-container">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <h2 className="jc-display-section text-[var(--jc-ink)]">
                  Representative aircraft &amp; helicopter dossiers
                </h2>
                <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
                  Compare cabin headroom, floorplan configuration, baggage limits, maximum take-off weight, and non-stop hub range across representative platforms for this mission.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                {relatedAircraft.length > 0 && (
                  <Link href="/aircraft" className="jc-btn-teal">
                    Explore 3D Showroom
                  </Link>
                )}
                <Link href="/fleet" className="jc-btn-outline-dark">
                  Compare all {allFleetDossiers.length} models
                </Link>
              </div>
            </div>

            {relatedAircraft.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="text-[13px] font-medium text-[var(--jc-muted)]">
                  Interactive 3D models:
                </span>
                {relatedAircraft.map((ac) => (
                  <Link
                    key={ac.id}
                    href={`/aircraft/${ac.slug}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 text-[13.5px] font-medium text-[var(--jc-ink)] transition-colors hover:border-[var(--jc-teal)]"
                  >
                    {ac.displayTitle} in 3D
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {matchingFleetDossiers.map((ac) => {
                const showroomMatch = relatedAircraft.find(
                  (a) =>
                    a.slug === ac.slug ||
                    (ac.slug === "dassault-falcon-2000lx" && a.slug === "falcon-2000-classic")
                );
                return (
                  <article
                    key={ac.slug}
                    className="jc-editorial-card flex flex-col justify-between border border-[var(--jc-line-light)] p-6 transition-colors hover:border-[var(--jc-teal)]"
                  >
                    <div>
                      <p className="m-0 text-[12.5px] font-medium text-[var(--jc-muted)]">
                        {ac.classification}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[23px] leading-snug text-[var(--jc-ink)]">
                        <Link
                          href={`/fleet/${ac.slug}`}
                          className="hover:text-[var(--jc-teal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jc-teal)]"
                        >
                          {ac.displayTitle}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                        {ac.summary}
                      </p>
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--jc-line-light)] pt-4 text-[13px]">
                      <div>
                        <dt className="text-[var(--jc-muted)]">Passenger fit</dt>
                        <dd className="m-0 mt-0.5 font-semibold text-[var(--jc-ink)] tabular-nums">
                          {ac.seating.sellablePassengerRange}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--jc-muted)]">Cabin height</dt>
                        <dd className="m-0 mt-0.5 font-semibold text-[var(--jc-ink)] tabular-nums">
                          {ac.cabin.heightLabelMetric}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[var(--jc-muted)]">Max range</dt>
                        <dd className="m-0 mt-0.5 font-semibold text-[var(--jc-ink)] tabular-nums">
                          {ac.performance.rangeLabelMetric}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-end justify-end gap-3">
                        {showroomMatch && (
                          <Link
                            href={`/aircraft/${showroomMatch.slug}`}
                            className="text-[13px] font-semibold text-[var(--jc-muted)] underline underline-offset-4 hover:text-[var(--jc-ink)]"
                          >
                            3D view
                          </Link>
                        )}
                        <Link
                          href={`/fleet/${ac.slug}`}
                          className="text-[13px] font-semibold text-[var(--jc-teal)] underline underline-offset-4"
                        >
                          Open dossier
                        </Link>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Connected Global Hubs & Charter Corridors */}
      {(relatedDestinations.length > 0 || relatedRoutes.length > 0) && (
        <section
          data-nav-theme="light"
          data-surface="light"
          className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
        >
          <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-2">
            {relatedDestinations.length > 0 && (
              <div>
                <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
                  Key aviation hubs for this service
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {relatedDestinations.map((dest) => (
                    <Link
                      key={dest.slug}
                      href={`/destinations/${dest.slug}`}
                      className="jc-editorial-card border border-[var(--jc-line-light)] p-5 transition-colors hover:border-[var(--jc-teal)]"
                    >
                      <span className="block text-[12.5px] text-[var(--jc-muted)]">
                        {dest.country}
                      </span>
                      <span className="mt-1 block font-serif text-[22px] text-[var(--jc-ink)]">
                        {dest.city}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedRoutes.length > 0 && (
              <div>
                <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
                  Popular global corridors
                </h2>
                <div className="mt-6 space-y-3">
                  {relatedRoutes.map((rt) => (
                    <Link
                      key={rt.slug}
                      href={`/routes/${rt.slug}`}
                      className="flex items-center justify-between gap-4 rounded-[14px] border border-[var(--jc-line-light)] bg-[var(--jc-paper)] px-5 py-4 transition-colors hover:border-[var(--jc-teal)]"
                    >
                      <div>
                        <span className="block font-serif text-[20px] text-[var(--jc-ink)]">
                          {rt.originCity} to {rt.destinationCity}
                        </span>
                        <span className="block text-[13px] text-[var(--jc-muted)] tabular-nums">
                          {rt.originCode} / {rt.destinationCode} ({rt.indicativeFlightTime})
                        </span>
                      </div>
                      <span className="text-[13px] font-semibold text-[var(--jc-teal)]">
                        Guide
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Availability qualifier + Service FAQs */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-20 md:py-28"
      >
        <div className="jc-container">
          <div className="mb-16 rounded-[4px] border-l-2 border-[var(--jc-teal)] bg-[var(--jc-stone)] px-6 py-5 text-[15px] leading-relaxed text-[var(--jc-ink)]">
            <strong className="font-semibold">Availability and operational review: </strong>
            {service.availabilityQualifier}
          </div>

          <FaqBlock
            items={faqs}
            heading={`${service.title} questions.`}
            intro="Key operational details before requesting a callback."
          />

          <EditorialByline
            settings={settings}
            reviewedAt={service.reviewedAt}
            sourceNote={`Feasibility standards and aircraft class pairings verified for ${service.title.toLowerCase()}.`}
          />

          <div className="mt-20 flex flex-col justify-between gap-6 border-t border-[var(--jc-line-light)] pt-12 md:flex-row md:items-center">
            <div>
              <h2 className="font-serif text-[30px] text-[var(--jc-ink)]">
                Explore related charter services
              </h2>
              <div className="mt-3 flex flex-wrap gap-6 text-[15px]">
                {relatedServices.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/services/${other.slug}`}
                    className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
                  >
                    {other.title}
                  </Link>
                ))}
                <Link
                  href="/services"
                  className="font-semibold text-[var(--jc-ink)] underline underline-offset-4"
                >
                  All 18 services
                </Link>
              </div>
            </div>
            <InquiryTriggerButton
              label={service.ctaLabel}
              prefill={inquiryPrefill}
              variant="teal"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
