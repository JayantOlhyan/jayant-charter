import type { Metadata } from "next";
import Link from "next/link";
import { getMediaAsset, getPublishedServices } from "@/content/repository";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { InquiryTriggerButton } from "@/components/blocks/InquiryTriggerButton";
import { ServicesDirectoryClient } from "@/features/services/ServicesDirectoryClient";

const ogImage = getMediaAsset("hawker-hero-og");

export const metadata: Metadata = buildPageMetadata({
  title: "Worldwide Air Charter Services",
  description:
    "Explore all 18 global aviation charter disciplines arranged by Jayant Charter: private jets, group airliners, helicopters, air ambulance, cargo, diplomatic, empty legs, and custom missions.",
  canonicalPath: "/services",
  ogImage,
});

export default function ServicesHubPage() {
  const services = getPublishedServices();

  const collectionLd = buildCollectionJsonLd({
    name: "Jayant Charter Global Aviation Services",
    description:
      "All 18 private jet, group airliner, helicopter, medevac, cargo, diplomatic, and custom charter services arranged worldwide.",
    path: "/services",
    items: services.map((s) => ({
      name: s.title,
      path: `/services/${s.slug}`,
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
            items={[{ label: "Home", href: "/" }, { label: "Services" }]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
            <div>
              <h1 className="jc-display-hero text-[var(--jc-ivory)]">
                Every aviation mission, arranged worldwide.
              </h1>
              <p className="mt-5 max-w-[58ch] text-[18px] leading-relaxed text-[var(--jc-ivory-soft)]">
                From single-leg executive jets and 300-seat airliners to urgent ICU medevac, heavy freight, diplomatic flights, and custom multi-aircraft logistics across every continent.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <InquiryTriggerButton
                label="Request a callback"
                prefill={{ service: "decide", topic: "Global Charter Inquiry" }}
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
          <ServicesDirectoryClient services={services} />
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
              Need an unconventional flight anywhere on Earth?
            </h2>
            <p className="mt-3 m-0 text-[16px] leading-relaxed text-[var(--jc-muted)]">
              Flights are sourced through licensed operators across North America, Europe, the Middle East, South Asia, Asia-Pacific, and Oceania. Describe what needs to move and Jayant will verify feasibility first.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <InquiryTriggerButton
              label="Describe a custom mission"
              prefill={{
                service: "decide",
                topic: "Custom Worldwide Aviation Mission",
              }}
              variant="teal"
            />
            <Link href="/routes" className="jc-btn-outline-dark">
              Explore charter routes
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
