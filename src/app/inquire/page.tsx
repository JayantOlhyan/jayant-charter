import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCharterCatalog, getMediaAsset, getSiteSettings, getUnifiedAircraftPreferenceOptions } from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { InquirePageClient } from "@/features/inquiry/InquirePageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Inquiry Center & Callback Request",
  description:
    "Start a worldwide private jet, group charter, helicopter, air ambulance, or cargo inquiry with Jayant Charter. Only name, phone, and consent are required.",
  canonicalPath: "/inquire",
  ogImage,
});

export default function InquirePage() {
  const settings = getSiteSettings();
  const catalog = getCharterCatalog();
  const aircraftList = getUnifiedAircraftPreferenceOptions();
  const contactPageLd = buildWebPageJsonLd({
    type: "ContactPage",
    name: "Inquiry Center & Callback Request",
    description:
      "Start a worldwide private jet, group charter, helicopter, air ambulance, or cargo inquiry with Jayant Charter. Only name, phone, and consent are required.",
    path: "/inquire",
    dateModified: "2026-12-06",
    imagePath: ogImage.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  return (
    <div>
      <JsonLd data={contactPageLd} />
      <section data-nav-theme="dark" data-surface="dark" className="surface-dark py-14 md:py-20">
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Request a callback" }]}
          />
          <h1 className="jc-display-hero max-w-[18ch] text-[var(--jc-ivory)]">
            Tell us about your trip.
          </h1>
          <p data-speakable="true" className="mt-5 max-w-[54ch] text-[17px] leading-relaxed text-[var(--jc-ivory-soft)]">
            Share your name, reachable phone number, and permission to contact. Add route, travel dates, passenger count, or helicopter venue details if you have them ready.
          </p>
        </div>
      </section>

      <section className="surface-stone py-16 md:py-24">
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.75fr)] lg:gap-16">
          <Suspense
            fallback={
              <div
                className="jc-editorial-card min-h-[520px] p-7 text-[15px] text-[var(--jc-muted)] sm:p-10"
                aria-busy="true"
              >
                Loading inquiry form...
              </div>
            }
          >
            <InquirePageClient settings={settings} aircraftList={aircraftList} />
          </Suspense>

          <aside className="space-y-6">
            <div className="jc-editorial-card p-7 sm:p-8">
              <BrandLogo
                variant="monogram"
                tone="on-light"
                decorative
                className="mb-4 h-[28px] w-auto"
              />
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                What happens next
              </h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-[var(--jc-muted)]">
                <li>Your request is stored durably and assigned a unique reference ID.</li>
                <li>Jayant reaches out directly to clarify your schedule and requirements.</li>
                <li>With your explicit permission, trip details go to the aviation sourcing team for feasibility checks and written quotes.</li>
              </ol>

              <p className="mt-4 m-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                When ready, sharing departure and arrival cities, tentative dates, approximate headcount, baggage needs, or helicopter venue notes helps narrow cabin class, runway reach, and permit lead times during the first call.
              </p>

              <div className="mt-6 border-t border-[var(--jc-line-light)] pt-5">
                <h3 className="m-0 font-serif text-[19px] text-[var(--jc-ink)]">
                  How a charter quote works
                </h3>
                <ol className="mt-3 list-none space-y-2.5 p-0 text-[14px] text-[var(--jc-muted)]">
                  {catalog.quoteProcessSteps.map((step) => (
                    <li key={step.number}>
                      <strong className="font-semibold text-[var(--jc-ink)]">
                        {step.number}. {step.title}:
                      </strong>{" "}
                      {step.detail}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="jc-editorial-card p-7 sm:p-8">
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                Desk location &amp; contact details
              </h2>
              <dl className="mt-4 space-y-3 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                <div>
                  <dt className="font-semibold text-[var(--jc-ink)]">Primary operating desk</dt>
                  <dd className="mt-0.5 m-0">
                    {settings.localBusiness
                      ? `${settings.localBusiness.locality}, ${settings.localBusiness.region} (${settings.timezone})`
                      : `New Delhi, Delhi NCR (${settings.timezone})`}
                  </dd>
                </div>
                {settings.localBusiness?.streetAddress && (
                  <div>
                    <dt className="font-semibold text-[var(--jc-ink)]">Office address</dt>
                    <dd className="mt-0.5 m-0">
                      {settings.localBusiness.streetAddress}
                      {settings.localBusiness.postalCode
                        ? `, ${settings.localBusiness.postalCode}`
                        : ""}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="font-semibold text-[var(--jc-ink)]">Desk availability</dt>
                  <dd className="mt-0.5 m-0">
                    {settings.responseHoursLabel ||
                      settings.localBusiness?.openingHoursLabel ||
                      "Online inquiry desk open daily."}
                  </dd>
                </div>
                {settings.channels.email && (
                  <div>
                    <dt className="font-semibold text-[var(--jc-ink)]">Email</dt>
                    <dd className="mt-0.5 m-0">
                      <a
                        href={`mailto:${settings.channels.email}`}
                        className="text-[var(--jc-teal)] underline underline-offset-4"
                      >
                        {settings.channels.email}
                      </a>
                    </dd>
                  </div>
                )}
                {settings.channels.phone && (
                  <div>
                    <dt className="font-semibold text-[var(--jc-ink)]">Telephone</dt>
                    <dd className="mt-0.5 m-0 tabular-nums">
                      <a
                        href={`tel:${settings.channels.phone}`}
                        className="text-[var(--jc-teal)] underline underline-offset-4"
                      >
                        {settings.channels.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {!settings.channels.email && !settings.channels.phone && (
                  <div className="rounded-[3px] border border-[var(--jc-line-light)] bg-[var(--jc-stone)] px-3.5 py-2.5 text-[13px]">
                    Direct email, verified phone, and office street coordinates will publish here when live channels are activated. Submit the callback form to reach {settings.founder?.name || "Jayant"} directly.
                  </div>
                )}
              </dl>
              {settings.localBusiness?.mapEmbedUrl && (
                <div className="mt-4 overflow-hidden rounded-[4px] border border-[var(--jc-line-light)]">
                  <iframe
                    title="Jayant Charter desk location map"
                    src={settings.localBusiness.mapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-44 w-full border-0"
                  />
                </div>
              )}
            </div>

            <div className="jc-editorial-card p-7 sm:p-8">
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                Privacy and sensitivity
              </h2>
              <p className="mt-3 m-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                We collect only what is needed to start a conversation. Please do not include passport scans, payment card numbers, or passenger manifests in this initial request. Review our{" "}
                <Link href="/privacy" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                  privacy notice
                </Link>{" "}
                and{" "}
                <Link href="/how-it-works" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                  five-stage booking process
                </Link>{" "}
                for full details on staged consent. Review{" "}
                <Link href="/pricing" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                  charter pricing
                </Link>
                ,{" "}
                <Link href="/cancellation" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                  cancellation terms
                </Link>
                , or{" "}
                <Link href="/contact" className="font-medium text-[var(--jc-teal)] underline underline-offset-4">
                  contact departments
                </Link>
                .
              </p>
              <p className="mt-3 mb-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                Submitting an inquiry never obligates a booking and does not hold or reserve any specific tail until runway, permit, and carrier availability are confirmed in writing. Flights worldwide are operated exclusively by licensed commercial air carriers identified clearly before confirmation.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
