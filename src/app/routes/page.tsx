import type { Metadata } from "next";
import Link from "next/link";
import { getMediaAsset, getPublishedGlobalRoutes } from "@/content/repository";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { RoutesDirectoryClient } from "@/features/routes/RoutesDirectoryClient";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Global Private Aviation Corridors & Routes",
  description:
    "Explore flagship private jet and group charter corridors worldwide: New York to London, London to Dubai, Dubai to Mumbai, Singapore to Tokyo, and custom routes anywhere on Earth.",
  canonicalPath: "/routes",
  ogImage,
});

export default function RoutesHubPage() {
  const routes = getPublishedGlobalRoutes();

  const collectionLd = buildCollectionJsonLd({
    name: "Jayant Charter Global Charter Corridors",
    description:
      "Operational guides, aircraft category pairings, and airport FBO notes for flagship international private aviation corridors.",
    path: "/routes",
    items: routes.map((r) => ({
      name: `${r.originCity} to ${r.destinationCity} Private Charter`,
      path: `/routes/${r.slug}`,
    })),
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }}
      />

      <section
        data-nav-theme="dark"
        data-surface="dark"
        className="surface-dark py-16 md:py-24"
      >
        <div className="jc-container">
          <Breadcrumbs
            surface="dark"
            items={[{ label: "Home", href: "/" }, { label: "Charter routes" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
            <div>
              <h1 className="jc-display-hero text-[var(--jc-ivory)]">
                Global charter corridors, scoped leg by leg.
              </h1>
              <p className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                Review indicative sector times, wind considerations, aircraft classes, and preferred FBO pairings across 16 flagship corridors, or request any custom multi-stop itinerary worldwide.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Request custom route"
                prefill={{ service: "private-jet", topic: "Custom Global Route" }}
                variant="gold"
              />
              <Link href="/destinations" className="jc-btn-outline-light">
                Global hubs
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-ivory border-b border-[var(--jc-line-light)] py-16 md:py-24"
      >
        <div className="jc-container">
          <RoutesDirectoryClient routes={routes} />
        </div>
      </section>

      <section
        data-nav-theme="light"
        data-surface="light"
        className="surface-stone py-16 md:py-24"
      >
        <div className="jc-container flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-[60ch]">
            <h2 className="jc-display-section text-[var(--jc-ink)]">
              Planning a multi-stop or unpublished route?
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              Indicative distances and flight times do not replace wind, payload, and permit calculations. Share your exact city pairs and dates for live operator feasibility verification.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <InquiryTriggerButton
              label="Start route inquiry"
              prefill={{ service: "decide", topic: "Custom Multi-Stop Itinerary" }}
              variant="teal"
            />
            <Link href="/services" className="jc-btn-outline-dark">
              All 18 services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
