import type { Metadata } from "next";
import Link from "next/link";
import { getMediaAsset, getSiteSettings } from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use & Broker Role Policy",
  description:
    "Terms governing use of the Jayant Charter website, illustrative 3D aircraft models, and transparent intermediary charter inquiry disclosures worldwide.",
  canonicalPath: "/terms",
  ogImage,
});

export default function TermsPage() {
  const settings = getSiteSettings();
  const pageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: "Terms of Use & Broker Role Policy",
    description:
      "Terms governing use of the Jayant Charter website, illustrative 3D aircraft models, and transparent intermediary charter inquiry disclosures worldwide.",
    path: "/terms",
    dateModified: "2026-12-15",
    imagePath: ogImage.path,
  });

  return (
    <div data-nav-theme="light" data-surface="light" className="surface-ivory py-16 md:py-24">
      <JsonLd data={pageLd} />
      <div className="jc-container max-w-[820px]">
        <Breadcrumbs
          surface="light"
          items={[{ label: "Home", href: "/" }, { label: "Terms and disclosure" }]}
        />
        <div className="mb-8 flex flex-wrap gap-2.5">
          <Link
            href="/privacy"
            className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
          >
            Privacy notice
          </Link>
          <span className="rounded-full border border-[var(--jc-teal)] bg-[var(--jc-teal)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ivory)]">
            Terms &amp; disclosure
          </span>
          <Link
            href="/cancellation"
            className="rounded-full border border-[var(--jc-line-strong)] bg-[var(--jc-paper)] px-4 py-1.5 text-[13px] font-medium text-[var(--jc-ink)] hover:border-[var(--jc-teal)]"
          >
            Refund &amp; cancellation
          </Link>
        </div>
        <h1 className="jc-display-hero text-[var(--jc-ink)]">
          Terms and role disclosure
        </h1>

        <div className="mt-10 space-y-8 text-[16px] leading-relaxed text-[var(--jc-muted)]">
          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              1. Service role
            </h2>
            <p className="mt-3">{settings.roleDisclosure}</p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              2. Inquiries are not bookings
            </h2>
            <p className="mt-3">
              Submitting an inquiry on this website records a request for a callback and feasibility discussion only. It does not reserve an aircraft, confirm a flight slot, lock pricing, or form a contract of carriage. All charter quotations, operational terms, cancellation policies, and flight contracts are issued separately by the applicable booking party and licensed air carrier.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              3. Illustrative aircraft models and specifications
            </h2>
            <p className="mt-3">
              3D aircraft models, renders, editorial photographs, indicative corridor distances, flight times, and example trip scenarios displayed on this site are illustrative references only. They do not imply ownership of aircraft, guaranteed availability of any specific tail, pre-approved helicopter landing sites, or certified operating performance for a particular itinerary. Actual runway margins, payload limits, and cabin seating layouts are verified per tail by the operating carrier.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              4. Regulatory compliance and third-party attributions
            </h2>
            <p className="mt-3">
              Flights coordinated through {settings.brandName} are operated exclusively by carriers holding active Air Operator Certificates under applicable civil aviation authorities (such as DGCA NSOP in India, FAA Part 135, UK CAA, EASA, GCAA, or GACA). Interactive exterior viewing uses Google model-viewer (Apache-2.0) alongside generic CC0 surface maps from ambientCG and the CC0 Studio Small 09 lighting environment from Poly Haven. Original aircraft manufacturer trademarks belong to their respective owners; display models are illustrative references and do not indicate manufacturer affiliation or authorization.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              5. Who arranges and operates your flight
            </h2>
            <p className="mt-3">
              {settings.legalEntity}, acts as your independent broker. {settings.jurisdictionNotice} Before any charter confirmation or payment occurs, all contracting terms, cancellation schedules, and governing jurisdiction clauses are supplied in writing by the named booking party and operating carrier.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              6. Charter operations, baggage &amp; reporting window
            </h2>
            <p className="mt-3">
              Private charters operate on custom routes subject to regulatory, airspace, and landing-site approvals. Passengers are advised to report at the designated private terminal or helipad 15 to 20 minutes prior to departure; late arrivals may result in slot loss or denial of boarding without refund. Baggage allowances depend on the confirmed aircraft weight-and-balance limits and cargo hold geometry, and oversized luggage must be declared in advance.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              7. Cancellations, weather delays &amp; passenger conduct
            </h2>
            <p className="mt-3">
              Standard charter cancellation schedules (80% refund over 72 hours, 50% refund between 48 and 72 hours, and no refund under 48 hours or on no-shows) are detailed in our{" "}
              <Link href="/cancellation" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                Refund &amp; cancellation policy
              </Link>
              . Delays may occur due to weather, air traffic control, or technical reasons; neither {settings.brandName} nor the operating carrier is liable for missed commercial onward connections or indirect consequential losses. Passengers must follow all flight crew and safety instructions at all times.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[26px] text-[var(--jc-ink)]">
              8. Insurance, liability &amp; general disclaimer
            </h2>
            <p className="mt-3">
              Passenger and crew insurance is included as mandated by Indian civil aviation regulations and applicable international conventions on flights operated by licensed carriers. Information published on this website is for general planning purposes; routes, indicative flight durations, illustrations, and starting rates remain subject to operational feasibility and final written quotation.
            </p>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-[var(--jc-line-light)] pt-8">
          <Link href="/" className="jc-btn-outline-dark">
            Back to homepage
          </Link>
          <Link href="/cancellation" className="jc-btn-teal">
            Refund &amp; cancellation policy
          </Link>
        </div>
      </div>
    </div>
  );
}
