import type { Metadata } from "next";
import Link from "next/link";
import { getMediaAsset, getSiteSettings } from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";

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

  return (
    <div className="surface-ivory py-16 md:py-24">
      <div className="jc-container max-w-[820px]">
        <Breadcrumbs
          surface="light"
          items={[{ label: "Home", href: "/" }, { label: "Terms and disclosure" }]}
        />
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
              5. Legal entity disclosures and updates
            </h2>
            <p className="mt-3">
              {settings.legalEntity}. {settings.jurisdictionNotice} Before any charter confirmation or payment occurs, all contracting terms, cancellation schedules, and governing jurisdiction clauses are supplied in writing by the named booking party and operating carrier.
            </p>
          </section>
        </div>

        <div className="mt-12 border-t border-[var(--jc-line-light)] pt-8">
          <Link href="/" className="jc-btn-outline-dark">
            Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
