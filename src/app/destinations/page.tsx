import type { Metadata } from "next";
import Link from "next/link";
import {
  getMediaAsset,
  getPublishedGlobalDestinations,
} from "@/content/repository";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { DestinationsDirectoryClient } from "@/features/destinations/DestinationsDirectoryClient";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Global Private Aviation Hubs & Airports",
  description:
    "Explore private jet airports, FBO guidance, and regulatory requirements across 18 global aviation hubs in Europe, North America, the Middle East, South Asia, and Asia-Pacific.",
  canonicalPath: "/destinations",
  ogImage,
});

export default function DestinationsHubPage() {
  const destinations = getPublishedGlobalDestinations();

  const collectionLd = buildCollectionJsonLd({
    name: "Jayant Charter Global Aviation Hubs",
    description:
      "Private aviation hubs, dedicated business airports, FBO guidance, and regional charter coverage across every continent.",
    path: "/destinations",
    items: destinations.map((d) => ({
      name: `${d.city}, ${d.country}`,
      path: `/destinations/${d.slug}`,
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
            items={[{ label: "Home", href: "/" }, { label: "Global hubs" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
            <div>
              <h1 className="jc-display-hero text-[var(--jc-ivory)]">
                Global aviation hubs, custom routes everywhere else.
              </h1>
              <p className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                Review primary private airfields, FBO operations, and regional clearances across 18 global centers, or request any public airport or vetted helipad worldwide.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Request custom airport"
                prefill={{ service: "decide", topic: "Global Airport Inquiry" }}
                variant="gold"
              />
              <Link href="/routes" className="jc-btn-outline-light">
                Charter corridors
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
          <DestinationsDirectoryClient destinations={destinations} />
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
              Flying into a secondary regional airfield or private airstrip?
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              These 18 city guides cover major hubs only. Our operators serve thousands of commercial, regional, and alpine airfields globally once runway length and customs availability are confirmed.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <InquiryTriggerButton
              label="Check airport feasibility"
              prefill={{ service: "decide", topic: "Airport Feasibility Check" }}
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
