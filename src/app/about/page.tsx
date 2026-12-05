import type { Metadata } from "next";
import Link from "next/link";
import { getCharterCatalog, getMediaAsset, getSiteSettings } from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd, getActiveSameAsUrls, getSiteUrl } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "About Jayant Olhyan & Charter Desk",
  description:
    "Learn how Jayant Charter operates as a founder-led global private aviation inquiry desk in Delhi NCR for jets, group airliners, helicopters, and cargo.",
  canonicalPath: "/about",
  ogImage,
});

const AUDIENCE_NOTES = [
  {
    title: "Executive assistants and corporate coordinators",
    body: "Fixed meeting times, roadshows, and changing agendas require a reachable person who returns clear options without pushing unrelated aircraft.",
  },
  {
    title: "Luxury travel advisors and family offices",
    body: "Discretion, consistent follow-up, and explicit permission before client details ever leave the initial conversation.",
  },
  {
    title: "Wedding planners and event teams",
    body: "Group airlift and helicopter arrivals checked around venue permissions, baggage volume, and real operating windows.",
  },
  {
    title: "Private travellers and families",
    body: "Straightforward aircraft explanations and clarity on who checks feasibility, who quotes, and which licensed carrier operates the flight.",
  },
  {
    title: "Political & government delegations",
    body: "DGCA-mandated twin-engine helicopter missions, election tour planning, and confidential multi-constituency routing.",
  },
  {
    title: "Emergency & medical evacuation",
    body: "24/7 coordination with accredited aeromedical ICU carriers, disaster relief teams, and rapid rescue operations.",
  },
];

const CHARTER_PARTNERSHIPS = [
  {
    title: "Operator & charter partnerships",
    detail: "Coordinating twin-engine helicopters, business jets, and regional airliners across India and global corridors with NSOP and Part 135 carriers.",
  },
  {
    title: "Asset utilization & fleet collaboration",
    detail: "Working alongside aircraft owners, asset financiers, and MRO partners on seasonal contracts, annual programs, and high-utilization charter schedules.",
  },
  {
    title: "Strategic aviation infrastructure",
    detail: "Collaborating with private FBO terminals, helipad operators, and ground transport teams to deliver seamless door-to-sky arrivals.",
  },
];

export default function AboutPage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const siteUrl = getSiteUrl();
  const sameAs = getActiveSameAsUrls(settings);

  const personNode = {
    "@type": "Person",
    "@id": `${siteUrl}/#founder`,
    name: settings.founder?.name || "Jayant Olhyan",
    jobTitle: settings.founder?.role || "Founder, Jayant Charter",
    description: settings.founder?.bioSummary || settings.roleDisclosure,
    url: `${siteUrl}/about`,
    worksFor: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: settings.brandName,
      url: siteUrl,
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const profilePageLd = buildWebPageJsonLd({
    type: ["AboutPage", "ProfilePage"],
    name: "About Jayant Olhyan & Charter Desk",
    description:
      "Learn how Jayant Charter operates as a founder-led global private aviation inquiry desk in Delhi NCR for jets, group airliners, helicopters, and cargo.",
    path: "/about",
    dateModified: "2026-11-29",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
    mainEntity: personNode,
  });

  return (
    <div>
      <JsonLd data={profilePageLd} />
      <section data-nav-theme="dark" data-surface="dark" className="surface-dark py-16 md:py-24">
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "About" }]}
          />
          <h1 className="jc-display-hero max-w-[18ch] text-[var(--jc-ivory)]">
            A founder-led desk for private aviation inquiries.
          </h1>
          <p className="mt-6 max-w-[54ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
            {settings.brandName} gives travellers, executive assistants, advisors, and event planners one calm point of contact to start a private jet, group charter, or helicopter request.
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-[var(--jc-line-dark)] pt-8 lg:grid-cols-4">
            {catalog.stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[13px] text-[var(--jc-ivory-muted)]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 m-0 font-serif text-[32px] leading-none text-[var(--jc-ivory)] tabular-nums sm:text-[38px]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section data-nav-theme="light" data-surface="light" className="surface-ivory border-b border-[var(--jc-line-light)] py-20 md:py-28">
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="space-y-6 text-[17px] leading-relaxed text-[var(--jc-muted)]">
            <h2 className="jc-display-section text-[var(--jc-ink)]">
              Why the desk starts with {settings.founder?.name || "Jayant"}
            </h2>
            <p data-speakable="true" className="m-0 max-w-[60ch]">
              {settings.founder?.bioSummary ||
                "Jayant receives every inquiry directly from New Delhi (Delhi NCR) and verifies feasibility before written options are issued."}
            </p>
            <p className="m-0 max-w-[60ch]">
              Arranging a private aircraft often breaks down before a quote even arrives: generic web forms disappear into call queues, online estimates assume aircraft that are not positioned where you need them, and travellers are rarely told who will actually operate the flight.
            </p>
            <p className="m-0 max-w-[60ch]">
              Here, every inquiry comes to Jayant first. We clarify the essentials of your itinerary, confirm permission before sharing your details with an aviation sourcing team, and keep follow-up accountable until you review real options and a written quote.
            </p>
            <p className="m-0 max-w-[60ch]">
              {settings.corridorsNote}
            </p>
            <div className="pt-2 flex flex-wrap gap-5 text-[14.5px]">
              <Link
                href="/services"
                className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
              >
                Explore 18 charter disciplines
              </Link>
              <Link
                href="/glossary"
                className="font-medium text-[var(--jc-teal)] underline underline-offset-4"
              >
                Read the aviation glossary
              </Link>
            </div>
          </div>

          <aside className="jc-editorial-card p-7 sm:p-9">
            <BrandLogo
              variant="primary"
              tone="on-light"
              className="mb-6 h-[56px] w-auto sm:h-[64px]"
            />
            <h3 className="font-serif text-[26px] text-[var(--jc-ink)]">
              Clear service role
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--jc-muted)]">
              {settings.roleDisclosure}
            </p>
            <dl className="mt-6 space-y-4 border-t border-[var(--jc-line-light)] pt-6 text-[14px]">
              <div>
                <dt className="font-semibold text-[var(--jc-ink)]">First contact</dt>
                <dd className="mt-1 m-0 text-[var(--jc-muted)]">
                  Jayant personally reviews your brief and contacts you before onward sharing.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--jc-ink)]">Flight operations</dt>
                <dd className="mt-1 m-0 text-[var(--jc-muted)]">
                  Controlled exclusively by the licensed air carrier named in your quote and charter contract.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[var(--jc-ink)]">Aircraft models on site</dt>
                <dd className="mt-1 m-0 text-[var(--jc-muted)]">
                  Illustrative exterior studies to help discuss category and scale, not a claim of owned fleet inventory.
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section data-nav-theme="light" data-surface="light" className="surface-stone py-20 md:py-28">
        <div className="jc-container">
          <h2 className="jc-display-section text-[var(--jc-ink)]">
            Who we work with
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {AUDIENCE_NOTES.map((item) => (
              <article
                key={item.title}
                className="jc-editorial-card p-7 sm:p-8"
              >
                <h3 className="font-serif text-[24px] text-[var(--jc-ink)]">
                  {item.title}
                </h3>
                <p className="mt-3 m-0 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-16 border-t border-[var(--jc-line-light)] pt-14">
            <h2 className="jc-display-title text-[var(--jc-ink)]">
              Charter partnerships &amp; asset collaboration
            </h2>
            <p className="mt-3 max-w-[60ch] text-[15.5px] leading-relaxed text-[var(--jc-muted)]">
              We partner with DGCA-licensed operators, asset financiers, and aviation infrastructure leaders focused on dependable charter operations across India and international corridors.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {CHARTER_PARTNERSHIPS.map((partner) => (
                <article
                  key={partner.title}
                  className="jc-editorial-card border border-[var(--jc-line-light)] p-7"
                >
                  <h3 className="font-serif text-[22px] text-[var(--jc-ink)]">
                    {partner.title}
                  </h3>
                  <p className="mt-2.5 m-0 text-[14.5px] leading-relaxed text-[var(--jc-muted)]">
                    {partner.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--jc-line-light)] pt-12">
            <div>
              <h2 className="font-serif text-[30px] text-[var(--jc-ink)]">
                Have an upcoming itinerary to discuss?
              </h2>
              <p className="mt-2 m-0 text-[16px] text-[var(--jc-muted)]">
                Start with a short callback request or explore flexible charter options.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/inquire" className="jc-btn-teal">
                Request a callback
              </Link>
              <Link href="/options" className="jc-btn-outline-dark">
                Travel options
              </Link>
              <Link href="/contact" className="jc-btn-outline-dark">
                Contact the team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
