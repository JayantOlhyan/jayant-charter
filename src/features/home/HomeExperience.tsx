import Link from "next/link";
import type {
  AircraftRecord,
  CaseStudyRecord,
  CharterCatalog,
  FaqItem,
  MediaAsset,
  SceneRecord,
  ServiceRecord,
  SiteSettings,
  TestimonialRecord,
} from "@/content/schemas";
import { JeskoOpeningHero } from "@/features/scroll/JeskoOpeningHero";
import { JeskoCloudPhilosophy } from "@/features/scroll/JeskoCloudPhilosophy";
import { JeskoPlanformBlueprint } from "@/features/scroll/JeskoPlanformBlueprint";
import { TrustEditorialSplit } from "@/features/home/TrustEditorialSplit";
import { JeskoGlobalGlobe } from "@/features/home/JeskoGlobalGlobe";
import { FleetCategoryExplorer } from "@/features/charter/FleetCategoryExplorer";
import { FlightAltimeterRail } from "@/components/layout/FlightAltimeterRail";
import { FaqBlock } from "@/components/blocks/FaqBlock";
import { ConditionalProofSection } from "@/components/blocks/ConditionalProofSection";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { MediaPicture } from "@/components/media/MediaPicture";

interface HomeExperienceProps {
  settings: SiteSettings;
  services: ServiceRecord[];
  aircraftList: AircraftRecord[];
  arrivalScene: SceneRecord;
  catalog: CharterCatalog;
  faqs: FaqItem[];
  caseStudies: CaseStudyRecord[];
  testimonials: TestimonialRecord[];
  mediaById: Record<string, MediaAsset>;
}

/**
 * Pure Jesko Jets scroll rhythm rebuilt 100% originally for Jayant Charter,
 * seamlessly connected into our multi-page service guides, Digital Jets 3D /aircraft hub,
 * and slide-up Callback Drawer:
 * 1. Opening Cabin Window Shade Lift & Zoom-Through (JeskoOpeningHero)
 * 2. Cloud Philosophy & Character-Scrub Highlight (JeskoCloudPhilosophy)
 * 3. Overhead 3D Hawker 4000 Planform & X-Ray Blueprint Wipe (JeskoPlanformBlueprint)
 * 4. Three Charter Services — Architectural Warm Cream Spreads (linking to multi-page guides)
 * 5. A Calmer Way to Fly — Flush Synced Accordion + Visitor Local Time Strip (TrustEditorialSplit)
 * 6. Compact FAQ
 * 7. Custom Routes Looping City Wheel & Live 3D Globe.gl Finale (JeskoGlobalGlobe)
 */
export function HomeExperience({
  settings,
  services,
  aircraftList,
  arrivalScene,
  catalog,
  faqs,
  caseStudies,
  testimonials,
  mediaById,
}: HomeExperienceProps) {
  const skyDaylight = mediaById["jesko-sky-daylight"] || mediaById["hero-sky-plate"];
  const cloudsMarquee = mediaById["jesko-clouds-marquee"] || mediaById["hero-sky-plate"];
  const cabinWindowPhoto = mediaById["jesko-cabin-window-photo"];
  const windowShadePhoto = mediaById["jesko-window-shade-photo"];
  const heroJet = mediaById["hawker-hero"];
  const blueprintMedia = mediaById["hawker-blueprint-planform"];
  const falconHero = mediaById["falcon-hero"];
  const groupImg = mediaById["group-charter-editorial"];
  const heliImg = mediaById["helicopter-editorial"];
  const trustMediaById: Record<string, MediaAsset> = {
    "cabin-editorial": mediaById["cabin-editorial"],
    "falcon-hero": falconHero,
    "group-charter-editorial": groupImg,
    "helicopter-editorial": heliImg,
    "hawker-hero": heroJet,
  };

  const arrivalAircraft =
    aircraftList.find((a) => a.id === arrivalScene.aircraftId) || aircraftList[0];

  const privateJetsSvc = services.find((s) => s.slug === "private-jets");
  const groupSvc = services.find((s) => s.slug === "group-charter");
  const heliSvc = services.find((s) => s.slug === "helicopters");
  const specialistServices = services.filter(
    (s) =>
      s.slug !== "private-jets" &&
      s.slug !== "group-charter" &&
      s.slug !== "helicopters"
  );

  return (
    <div>
      {/* Subtle vertical flight-level altimeter progress rail (desktop xl+) */}
      <FlightAltimeterRail />

      {/* =====================================================================
          ACT 1: PHOTOGRAPHIC CABIN WINDOW SHADE LIFT & ZOOM-THROUGH INTO SKY
      ===================================================================== */}
      <JeskoOpeningHero
        skyDaylight={skyDaylight}
        cloudsMarquee={cloudsMarquee}
        cabinWindowPhoto={cabinWindowPhoto}
        windowShadePhoto={windowShadePhoto}
        brandName={settings.brandName}
      />

      {/* =====================================================================
          ACT 2: CLOUD PHILOSOPHY & CHARACTER-BY-CHARACTER HIGHLIGHT
      ===================================================================== */}
      <JeskoCloudPhilosophy
        skyDaylight={skyDaylight}
        cloudsMarquee={cloudsMarquee}
      />

      {/* =====================================================================
          ACT 3: OVERHEAD LIVE 3D HAWKER 4000 PLANFORM & X-RAY BLUEPRINT WIPE
      ===================================================================== */}
      <JeskoPlanformBlueprint
        scene={arrivalScene}
        aircraft={arrivalAircraft}
        heroPoster={heroJet}
        blueprintMedia={blueprintMedia}
        enableLive3D={settings.featureFlags.enableLive3D}
      />

      {/* =====================================================================
          ACT 4: THREE WAYS TO FLY — Multi-Page Editorial Gateway (Warm Cream)
      ===================================================================== */}
      <section
        id="services"
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-t border-[var(--jc-line-light)] py-16 md:py-28 lg:py-32"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-6 pb-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Dedicated charter disciplines
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Three ways to fly, one conversation.
              </h2>
            </div>
            <p
              data-speakable="true"
              className="m-0 max-w-[46ch] text-[16px] leading-relaxed text-[var(--jc-muted)] lg:justify-self-end"
            >
              Explore dedicated guides for each service or open our interactive 3D aircraft hub to compare the Hawker 4000 and Dassault Falcon 2000 Classic.
            </p>
          </div>

          <div className="divide-y divide-[var(--jc-line-light)] border-y border-[var(--jc-line-light)]">
            {/* 01 Private Jets */}
            {privateJetsSvc && (
              <article className="grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:py-20">
                <div className="overflow-hidden bg-[var(--jc-stone)] px-6 py-10 sm:px-12 sm:py-14">
                  <MediaPicture
                    src={falconHero.path}
                    sizes="(max-width: 1023px) 92vw, 620px"
                    alt={falconHero.alt}
                    width={falconHero.width}
                    height={falconHero.height}
                    loading="lazy"
                    decoding="async"
                    className="jc-aircraft-shadow-light w-full object-contain"
                  />
                  <p className="mt-5 mb-0 text-[13px] text-[var(--jc-muted)]">
                    Dassault Falcon 2000 Classic illustrative exterior model.
                  </p>
                </div>

                <div>
                  <span className="text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
                    01
                  </span>
                  <h3 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                    {privateJetsSvc.title}
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-[var(--jc-muted)]">
                    {privateJetsSvc.summary}
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <InquiryTriggerButton
                      label="Request a callback"
                      variant="teal"
                      prefill={{ service: "private-jet" }}
                    />
                    <Link
                      href={`/services/${privateJetsSvc.slug}`}
                      className="inline-flex min-h-12 items-center text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-8 hover:opacity-75"
                    >
                      Private jets guide
                    </Link>
                    <Link
                      href="/aircraft"
                      className="inline-flex min-h-12 items-center text-[14px] font-medium text-[var(--jc-muted)] underline underline-offset-8 hover:text-[var(--jc-ink)]"
                    >
                      3D aircraft showroom
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* 02 Group Charter */}
            {groupSvc && (
              <article className="grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-20">
                <div className="order-2 lg:order-1">
                  <span className="text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
                    02
                  </span>
                  <h3 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                    {groupSvc.title}
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-[var(--jc-muted)]">
                    {groupSvc.summary}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[var(--jc-line-light)] pt-4 text-[14px] text-[var(--jc-ink)]">
                    <li>Planning for 22 passengers on one aircraft, or larger delegations</li>
                    <li>Corporate offsites, executive retreats, and destination wedding parties</li>
                  </ul>
                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <InquiryTriggerButton
                      label="Request a callback"
                      variant="teal"
                      prefill={{ service: "group-charter" }}
                    />
                    <Link
                      href={`/services/${groupSvc.slug}`}
                      className="inline-flex min-h-12 items-center text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-8 hover:opacity-75"
                    >
                      Group charter guide
                    </Link>
                  </div>
                </div>

                <figure className="order-1 m-0 overflow-hidden bg-[var(--jc-teal-deep)] lg:order-2">
                  <MediaPicture
                    src={groupImg.path}
                    sizes="(max-width: 1023px) 92vw, 680px"
                    alt={groupImg.alt}
                    width={groupImg.width}
                    height={groupImg.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <figcaption className="bg-[var(--jc-stone)] px-5 py-3 text-[13px] text-[var(--jc-muted)]">
                    {groupImg.caption}
                  </figcaption>
                </figure>
              </article>
            )}

            {/* 03 Helicopters */}
            {heliSvc && (
              <article className="grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:py-20">
                <figure className="m-0 overflow-hidden bg-[var(--jc-teal-deep)]">
                  <MediaPicture
                    src={heliImg.path}
                    sizes="(max-width: 1023px) 92vw, 680px"
                    alt={heliImg.alt}
                    width={heliImg.width}
                    height={heliImg.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <figcaption className="bg-[var(--jc-stone)] px-5 py-3 text-[13px] text-[var(--jc-muted)]">
                    {heliImg.caption}
                  </figcaption>
                </figure>

                <div>
                  <span className="text-[13px] font-medium text-[var(--jc-muted)] tabular-nums">
                    03
                  </span>
                  <h3 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                    {heliSvc.title}
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-[var(--jc-muted)]">
                    {heliSvc.summary}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[var(--jc-line-light)] pt-4 text-[14px] text-[var(--jc-ink)]">
                    <li>Private transfers for one or two guests, or coordinated event shuttles</li>
                    <li>Venue permissions, daytime landing rules, and twin-engine preferences verified first</li>
                  </ul>
                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <InquiryTriggerButton
                      label="Request a callback"
                      variant="teal"
                      prefill={{ service: "helicopter" }}
                    />
                    <Link
                      href={`/services/${heliSvc.slug}`}
                      className="inline-flex min-h-12 items-center text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-8 hover:opacity-75"
                    >
                      Helicopters guide
                    </Link>
                  </div>
                </div>
              </article>
            )}
          </div>

          {/* Full-Spectrum Worldwide Aviation Capabilities (links to all 15 specialist landing pages + hubs) */}
          <div className="mt-16 pt-12">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                  Worldwide special missions
                </p>
                <h3 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                  Every aviation requirement, anywhere on Earth.
                </h3>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/services" className="jc-btn-teal">
                  Explore all 18 services
                </Link>
                <Link href="/destinations" className="jc-btn-outline-dark">
                  Global hubs
                </Link>
                <Link href="/routes" className="jc-btn-outline-dark">
                  Charter routes
                </Link>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {specialistServices.map((svc) => (
                <Link
                  key={svc.slug}
                  href={`/services/${svc.slug}`}
                  className="jc-editorial-card group flex flex-col justify-between border border-[var(--jc-line-light)] p-6 transition-colors hover:border-[var(--jc-teal)]"
                >
                  <div>
                    <span className="block text-[12px] font-medium text-[var(--jc-muted)]">
                      {svc.categoryLabel}
                    </span>
                    <span className="mt-1.5 block font-serif text-[21px] leading-snug text-[var(--jc-ink)] group-hover:text-[var(--jc-teal)]">
                      {svc.title}
                    </span>
                    <p className="mt-2 mb-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                      {svc.shortSummary}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 4B: SIX AIRCRAFT CATEGORIES & NETWORK BENCHMARKS (Warm Stone)
      ===================================================================== */}
      <section
        id="fleet-categories"
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-t border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                What we fly · DGCA compliant &amp; zero-accident record
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Six ways up, one call.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:justify-self-end">
              <Link href="/fleet" className="jc-btn-teal">
                Fleet &amp; safety standards
              </Link>
              <Link href="/pricing" className="jc-btn-outline-dark">
                View charter pricing
              </Link>
            </div>
          </div>

          <dl className="mb-12 grid grid-cols-2 gap-6 border-y border-[var(--jc-line-light)] py-7 lg:grid-cols-4">
            {catalog.stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[13px] text-[var(--jc-muted)]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 m-0 font-serif text-[32px] leading-none text-[var(--jc-ink)] tabular-nums sm:text-[38px]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <FleetCategoryExplorer
            categories={catalog.fleetCategories}
            mediaById={mediaById}
            compact
          />
        </div>
      </section>

      {/* =====================================================================
          ACT 5: A CALMER WAY TO FLY — Jesko Flush Synced Accordion + Clock Strip
      ===================================================================== */}
      <section
        id="benefits"
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory py-16 md:py-28 lg:py-32"
      >
        <div className="jc-container">
          <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                A calmer way to fly
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                Clear accountability from first call to confirmation.
              </h2>
            </div>
            <div className="lg:justify-self-end">
              <Link
                href="/how-it-works"
                className="text-[14px] font-semibold text-[var(--jc-ink)] underline underline-offset-8 hover:opacity-75"
              >
                Read the full process guide
              </Link>
            </div>
          </div>

          <TrustEditorialSplit mediaById={trustMediaById} />
        </div>
      </section>

      {/* =====================================================================
          ACT 5B: TRAVEL OPTIONS, TRANSPARENT PRICING & JAYANT PRIVÉ MEMBERSHIP
      ===================================================================== */}
      <section
        id="options-pricing"
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone border-t border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container space-y-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                Travel options
              </p>
              <h2 className="jc-display-section mt-2 m-0 text-[var(--jc-ink)]">
                On your terms, always.
              </h2>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-[var(--jc-muted)]">
                From a single wedding transfer or multi-city campaign to an annual program with guaranteed availability, structure flying around how you actually travel.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/options" className="jc-btn-teal">
                  Explore travel options
                </Link>
                <Link href="/membership" className="jc-btn-outline-dark">
                  Jayant Privé membership
                </Link>
              </div>
            </div>

            <div className="divide-y divide-[var(--jc-line-light)] border-y border-[var(--jc-line-light)]">
              {catalog.travelOptions.map((opt) => (
                <div
                  key={opt.number}
                  className="grid grid-cols-[44px_minmax(0,1fr)] gap-4 py-4 sm:py-5"
                >
                  <span className="text-[13px] font-semibold text-[var(--jc-gold-muted)] tabular-nums">
                    {opt.number}
                  </span>
                  <div>
                    <h3 className="m-0 font-serif text-[20px] text-[var(--jc-ink)]">
                      {opt.title}
                    </h3>
                    <p className="mt-1 m-0 text-[14.5px] text-[var(--jc-muted)]">
                      {opt.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--jc-line-light)] pt-12">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="m-0 text-[13px] font-medium text-[var(--jc-muted)]">
                  Transparent pricing &amp; annual membership
                </p>
                <h2 className="jc-display-title mt-1.5 m-0 text-[var(--jc-ink)]">
                  No surprises at 30,000 ft.
                </h2>
              </div>
              <div className="flex flex-wrap gap-4 text-[14px]">
                <Link
                  href="/pricing"
                  className="font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
                >
                  Full pricing &amp; GST breakdown
                </Link>
                <Link
                  href="/cancellation"
                  className="font-medium text-[var(--jc-muted)] underline underline-offset-4 hover:text-[var(--jc-ink)]"
                >
                  Cancellation policy
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {catalog.pricing.cards.slice(0, 2).map((card) => (
                <article
                  key={card.id}
                  className="jc-editorial-card flex flex-col justify-between border border-[var(--jc-line-light)] p-7"
                >
                  <div>
                    <h3 className="font-serif text-[23px] text-[var(--jc-ink)]">
                      {card.title}
                    </h3>
                    <p className="mt-3 m-0 text-[13px] text-[var(--jc-muted)]">
                      Starting at
                    </p>
                    <p className="mt-1 m-0 font-serif text-[34px] leading-none text-[var(--jc-ink)] tabular-nums">
                      {card.displayPrice}{" "}
                      <span className="font-sans text-[14px] font-normal text-[var(--jc-muted)]">
                        {card.unit}
                      </span>
                    </p>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                      {card.summary}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[var(--jc-line-light)]">
                    <InquiryTriggerButton
                      label="Request a quote"
                      variant="teal"
                      className="!min-h-10 !px-4 !text-[13.5px]"
                      prefill={{ service: card.serviceKey, topic: card.title }}
                    />
                  </div>
                </article>
              ))}

              <article className="flex flex-col justify-between rounded-[18px] border border-[var(--jc-teal)] bg-[var(--jc-teal)] p-7 text-[var(--jc-ivory)]">
                <div>
                  <p className="m-0 text-[12.5px] font-medium text-[var(--jc-gold)]">
                    Jayant Privé · By invitation
                  </p>
                  <h3 className="mt-1.5 font-serif text-[23px] text-[var(--jc-ivory)]">
                    Annual Flying Membership
                  </h3>
                  <p className="mt-3 m-0 font-serif text-[32px] leading-none text-[var(--jc-gold)] tabular-nums">
                    From ₹2.25 Cr{" "}
                    <span className="font-sans text-[14px] font-normal text-[var(--jc-ivory-soft)]">
                      / year
                    </span>
                  </p>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--jc-ivory-soft)]">
                    50, 100, or 200 passenger hours per year. Empty ferry positioning, landing, parking, and home transfers included.
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[var(--jc-line-dark)]">
                  <Link href="/membership" className="jc-btn-gold !min-h-10 !px-5 !text-[13.5px]">
                    Compare JC 50 / 100 / 200
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Conditional Approved Proof (hidden while empty per AC17) */}
      <ConditionalProofSection
        caseStudies={caseStudies}
        testimonials={testimonials}
      />

      {/* Compact Editorial FAQ */}
      <section
        id="home-faq"
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-t border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <FaqBlock items={faqs} />
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--jc-line-light)] pt-6">
            <p className="m-0 text-[14.5px] text-[var(--jc-muted)]">
              Have questions about pricing, same-day departures, helipad permissions, pets, or insurance?
            </p>
            <div className="flex flex-wrap gap-4 text-[14px]">
              <Link
                href="/faq"
                className="font-semibold text-[var(--jc-ink)] underline underline-offset-4 hover:opacity-75"
              >
                Read all charter FAQs
              </Link>
              <Link
                href="/contact"
                className="font-medium text-[var(--jc-muted)] underline underline-offset-4 hover:text-[var(--jc-ink)]"
              >
                Contact the charter desk
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 6: LOOPING CITY WHEEL + LIVE 3D GLOBE.GL FINALE
      ===================================================================== */}
      <JeskoGlobalGlobe />
    </div>
  );
}
