import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCampaignBySlug,
  getMediaAsset,
  getPublishedAircraft,
  getPublishedCampaigns,
  getSiteSettings,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProgressiveInquiryForm } from "@/features/inquiry/ProgressiveInquiryForm";
import { buildPageMetadata } from "@/lib/seo";

interface CampaignPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedCampaigns().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: CampaignPageProps): Promise<Metadata> {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign) return {};
  const og = getMediaAsset(campaign.seo.ogImageId);
  return buildPageMetadata({
    title: campaign.seo.title,
    description: campaign.seo.description,
    canonicalPath: `/charter/${campaign.slug}`,
    ogImage: og,
    noIndex: campaign.seo.noIndex,
  });
}

export default async function CampaignLandingPage({ params }: CampaignPageProps) {
  const { slug } = await params;
  const campaign = getCampaignBySlug(slug);
  if (!campaign) notFound();

  const settings = getSiteSettings();
  const aircraftList = getPublishedAircraft();

  return (
    <section className="surface-stone py-16 md:py-24">
      <div className="jc-container">
        <Breadcrumbs
          surface="light"
          items={[
            { label: "Home", href: "/" },
            { label: "Services", href: "/services" },
            { label: campaign.headline },
          ]}
        />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <h1 className="jc-display-hero text-[var(--jc-ink)]">{campaign.headline}</h1>
          <p className="mt-5 text-[18px] leading-relaxed text-[var(--jc-muted)]">
            {campaign.lead}
          </p>
          <ul className="mt-7 space-y-3 border-t border-[var(--jc-line-light)] pt-6 text-[15px] text-[var(--jc-ink)]">
            {campaign.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <ProgressiveInquiryForm
          settings={settings}
          aircraftOptions={aircraftList}
          defaultService={campaign.inquiryServiceKey}
          defaultAircraftId={campaign.featuredAircraftId}
          entryPage={`/charter/${campaign.slug}`}
        />
        </div>
      </div>
    </section>
  );
}
