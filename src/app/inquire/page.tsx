import type { Metadata } from "next";
import { Suspense } from "react";
import { getMediaAsset, getPublishedAircraft, getSiteSettings } from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { InquirePageClient } from "@/features/inquiry/InquirePageClient";
import { buildPageMetadata } from "@/lib/seo";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Inquiry Center & Callback Desk",
  description:
    "Start a worldwide private jet, group charter, helicopter, air ambulance, cargo, or custom aviation inquiry with Jayant Charter. Only your name, phone number, and contact permission are required.",
  canonicalPath: "/inquire",
  ogImage,
});

export default function InquirePage() {
  const settings = getSiteSettings();
  const aircraftList = getPublishedAircraft();

  return (
    <div>
      <section data-nav-theme="dark" data-surface="dark" className="surface-dark py-14 md:py-20">
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Request a callback" }]}
          />
          <h1 className="jc-display-hero max-w-[18ch] text-[var(--jc-ivory)]">
            Tell us about your trip.
          </h1>
          <p className="mt-5 max-w-[54ch] text-[17px] leading-relaxed text-[var(--jc-ivory-soft)]">
            Share your name, reachable phone number, and permission to contact. Add route, travel dates, passenger count, or helicopter venue details if you have them ready.
          </p>
        </div>
      </section>

      <section className="surface-stone py-16 md:py-24">
        <div className="jc-container grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.75fr)] lg:gap-16">
          <Suspense
            fallback={
              <div className="jc-editorial-card p-10 text-[15px] text-[var(--jc-muted)]">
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
            </div>

            <div className="jc-editorial-card p-7 sm:p-8">
              <h2 className="font-serif text-[24px] text-[var(--jc-ink)]">
                Privacy and sensitivity
              </h2>
              <p className="mt-3 m-0 text-[14px] leading-relaxed text-[var(--jc-muted)]">
                We collect only what is needed to start a conversation. Please do not include passport scans, payment card numbers, or passenger manifests in this initial request.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
