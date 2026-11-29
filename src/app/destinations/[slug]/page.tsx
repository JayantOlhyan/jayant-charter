import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getGlobalDestinationBySlug,
  getGlobalRouteBySlug,
  getMediaAsset,
  getPublishedGlobalDestinations,
  getServiceBySlug,
  getSiteSettings,
} from "@/content/repository";
import type { GlobalRoute, ServiceRecord } from "@/content/schemas";
import { buildDestinationJsonLd, buildPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { buildInquireHref } from "@/lib/inquire-links";

interface DestinationDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedGlobalDestinations().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: DestinationDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getGlobalDestinationBySlug(slug);
  if (!entry) return {};
  const og = getMediaAsset(entry.seo.ogImageId);
  return buildPageMetadata({
    title: entry.seo.title,
    description: entry.seo.description,
    canonicalPath: `/destinations/${entry.slug}`,
    ogImage: og,
    noIndex: entry.seo.noIndex,
  });
}

function formatCoord(lat: number, lng: number) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}° ${ns} / ${Math.abs(lng).toFixed(2)}° ${ew}`;
}

export default async function DestinationDetailPage({
  params,
}: DestinationDetailProps) {
  const { slug } = await params;
  const dest = getGlobalDestinationBySlug(slug);
  if (!dest) notFound();

  const settings = getSiteSettings();
  const heroMedia = getMediaAsset(dest.heroMediaId);
  const isTransparentRender = heroMedia.type === "render";

  const connectedRoutes = dest.connectedRouteSlugs
    .map((s) => getGlobalRouteBySlug(s))
    .filter((item): item is GlobalRoute => Boolean(item));
  const recommendedServices = dest.recommendedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((item): item is ServiceRecord => Boolean(item));
  const peerDestinations = getPublishedGlobalDestinations()
    .filter((d) => d.slug !== dest.slug && d.region === dest.region)
    .slice(0, 4);

  const destinationLd = buildDestinationJsonLd(dest, heroMedia);
  const inquiryPrefill = {
    service: "private-jet" as const,
    from: dest.city,
    topic: `${dest.city} Private Charter`,
  };
  const fallbackInquireHref = buildInquireHref(inquiryPrefill);

  return (
    <div>
      <JsonLd data={destinationLd} />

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
              { label: "Global hubs", href: "/destinations" },
              { label: dest.city },
            ]}
          />

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-gold)] tabular-nums">
                {dest.region} / {dest.country} / {formatCoord(dest.lat, dest.lng)}
              </p>
              <h1 className="jc-display-hero mt-2 text-[var(--jc-ivory)]">
                {dest.headline}
              </h1>
              <p className="mt-6 max-w-[52ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                {dest.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <InquiryTriggerButton
                  label={`Request ${dest.city} charter`}
                  prefill={inquiryPrefill}
                  variant="gold"
                />
                <Link
                  href={fallbackInquireHref}
                  className="jc-btn-outline-light"
                >
                  Open inquiry form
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

      {/* GEO Overview & Regulatory Notes */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div>
            <h2 className="jc-display-section text-[var(--jc-ink)]">
              Private aviation operations in {dest.city}
            </h2>
            <p
              data-speakable="true"
              className="mt-6 rounded-[4px] border-l-2 border-[var(--jc-teal)] bg-[var(--jc-stone)] px-5 py-4 text-[16px] leading-relaxed text-[var(--jc-ink)]"
            >
              {dest.citableOverview}
            </p>
            <h3 className="mt-10 font-serif text-[24px] text-[var(--jc-ink)]">
              Operational and permit planning notes
            </h3>
            <ul className="mt-4 space-y-3 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              {dest.operationalNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>

            {dest.localInsights && (
              <div className="mt-10 border-t border-[var(--jc-line-light)] pt-8">
                <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
                  District access and transfer patterns in {dest.city}
                </h3>
                <p className="mt-3 m-0 text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
                  {dest.localInsights}
                </p>
                {dest.localNeighbourhoods && dest.localNeighbourhoods.length > 0 && (
                  <div className="mt-5">
                    <p className="m-0 text-[13px] font-semibold text-[var(--jc-ink)]">
                      Key neighbourhoods and districts served
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {dest.localNeighbourhoods.map((area) => (
                        <span
                          key={area}
                          className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-3.5 py-1.5 text-[13px] text-[var(--jc-ink)]"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="jc-editorial-card h-fit p-7 sm:p-9">
            <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
              Regulatory oversight
            </p>
            <h3 className="mt-1.5 font-serif text-[24px] text-[var(--jc-ink)]">
              {dest.regulatoryFramework}
            </h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
              All flights operating into or departing from {dest.city} are quoted and operated by carriers holding verified commercial AOC and slot permissions for your dates.
            </p>
            {dest.regulatorySourceUrl && (
              <p className="mt-3 mb-0 text-[13.5px]">
                <a
                  href={dest.regulatorySourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
                >
                  Official civil aviation authority reference
                </a>
              </p>
            )}
            <div className="mt-6 space-y-3 border-t border-[var(--jc-line-light)] pt-6">
              <InquiryTriggerButton
                label={`Fly from or to ${dest.city}`}
                prefill={inquiryPrefill}
                variant="teal"
                className="w-full"
              />
              <InquiryTriggerButton
                label={`Inquire on arrival into ${dest.city}`}
                prefill={{
                  service: "private-jet",
                  to: dest.city,
                  topic: `Arrival into ${dest.city}`,
                }}
                variant="outline-dark"
                className="w-full"
              />
            </div>
          </aside>
        </div>
      </section>

      {/* Primary Private Airports & FBOs (Responsive cards on mobile -> clean table on md+) */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          <h2 className="jc-display-section text-[var(--jc-ink)]">
            Airports, heliports, and FBO access
          </h2>
          <p className="mt-3 max-w-[60ch] text-[16px] text-[var(--jc-muted)]">
            Primary executive terminals and reliever airfields reviewed for departures and arrivals around {dest.city}.
          </p>

          <div className="mt-8 space-y-4 md:hidden">
            {dest.airports.map((ap) => (
              <article key={ap.icao} className="jc-editorial-card p-5">
                <div className="flex items-baseline justify-between gap-2 border-b border-[var(--jc-line-light)] pb-3">
                  <h3 className="m-0 font-serif text-[20px] text-[var(--jc-ink)]">
                    {ap.name}
                  </h3>
                  <span className="shrink-0 text-[14px] font-semibold text-[var(--jc-teal)] tabular-nums">
                    {ap.icao} / {ap.iata}
                  </span>
                </div>
                <p className="mt-3 m-0 text-[13px] font-medium text-[var(--jc-ink)]">
                  {ap.role}
                </p>
                <p className="mt-1.5 m-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                  {ap.fboNotes}
                </p>
              </article>
            ))}
          </div>

          <div className="jc-editorial-card mt-10 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-[var(--jc-line-light)] bg-[var(--jc-ivory)] text-[13px] font-semibold text-[var(--jc-ink)]">
                  <th className="px-5 py-4">Airport / Heliport</th>
                  <th className="px-5 py-4">ICAO / IATA</th>
                  <th className="px-5 py-4">Primary role</th>
                  <th className="px-5 py-4">FBO &amp; handling notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--jc-line-light)]">
                {dest.airports.map((ap) => (
                  <tr key={ap.icao}>
                    <td className="px-5 py-4 font-medium text-[var(--jc-ink)]">
                      {ap.name}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[var(--jc-teal)] tabular-nums whitespace-nowrap">
                      {ap.icao} / {ap.iata}
                    </td>
                    <td className="px-5 py-4 text-[14px] text-[var(--jc-ink)]">
                      {ap.role}
                    </td>
                    <td className="px-5 py-4 text-[14px] text-[var(--jc-muted)]">
                      {ap.fboNotes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Common Missions in City */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          <h2 className="jc-display-section text-[var(--jc-ink)]">
            Frequent charter missions from {dest.city}
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {dest.missionProfiles.map((mp, idx) => (
              <article
                key={mp.title}
                className="border-t border-[var(--jc-line-strong)] pt-6"
              >
                <span className="font-serif text-[18px] text-[var(--jc-muted)] tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-[24px] text-[var(--jc-ink)]">
                  {mp.title}
                </h3>
                <p className="mt-3 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {mp.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Connected Corridors & Services */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-20 md:py-24"
      >
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
              Corridors connected to {dest.city}
            </h2>
            <div className="mt-6 space-y-3">
              {connectedRoutes.map((rt) => (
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
                      {rt.indicativeDistanceNm} / {rt.indicativeFlightTime}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-[var(--jc-teal)]">
                    View route
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
              Relevant charter services
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recommendedServices.map((svc) => (
                <Link
                  key={svc.slug}
                  href={`/services/${svc.slug}`}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-5 transition-colors hover:border-[var(--jc-teal)]"
                >
                  <span className="block text-[12px] text-[var(--jc-muted)]">
                    {svc.categoryLabel}
                  </span>
                  <span className="mt-1 block font-serif text-[20px] text-[var(--jc-ink)]">
                    {svc.title}
                  </span>
                </Link>
              ))}
            </div>

            {peerDestinations.length > 0 && (
              <div className="mt-8 border-t border-[var(--jc-line-light)] pt-6">
                <p className="m-0 text-[13px] font-semibold text-[var(--jc-ink)]">
                  Nearby {dest.region} hubs
                </p>
                <div className="mt-3 flex flex-wrap gap-5 text-[14.5px]">
                  {peerDestinations.map((peer) => (
                    <Link
                      key={peer.slug}
                      href={`/destinations/${peer.slug}`}
                      className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
                    >
                      {peer.city}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hub FAQs & Editorial Attribution */}
      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-t border-[var(--jc-line-light)] py-20 md:py-24"
      >
        <div className="jc-container">
          {dest.faqs && dest.faqs.length > 0 && (
            <FaqBlock
              items={dest.faqs}
              heading={`${dest.city} aviation questions.`}
              intro={`Practical terminal, slot, and permit answers for flights in ${dest.city}.`}
            />
          )}

          <EditorialByline
            settings={settings}
            reviewedAt={dest.reviewedAt}
            sourceNote={`Airport ICAO/IATA tables and local permit notes verified for ${dest.city}, ${dest.country}.`}
          />
        </div>
      </section>
    </div>
  );
}
