import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getInsightBySlug,
  getMediaAsset,
  getPublishedInsights,
  getSiteSettings,
} from "@/content/repository";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EditorialByline } from "@/components/blocks/EditorialByline";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

interface InsightDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedInsights().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: InsightDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getInsightBySlug(slug);
  if (!entry) return {};
  const og = getMediaAsset(entry.seo.ogImageId);
  return buildPageMetadata({
    title: entry.seo.title,
    description: entry.seo.description,
    canonicalPath: `/insights/${entry.slug}`,
    ogImage: og,
    noIndex: entry.seo.noIndex,
    type: "article",
    publishedTime: entry.reviewedAt,
    modifiedTime: entry.reviewedAt,
  });
}

export default async function InsightDetailPage({ params }: InsightDetailProps) {
  const { slug } = await params;
  const entry = getInsightBySlug(slug);
  if (!entry) notFound();

  const settings = getSiteSettings();
  const articleLd = buildArticleJsonLd({
    headline: entry.title,
    description: entry.intro,
    path: `/insights/${entry.slug}`,
    datePublished: entry.reviewedAt,
    dateModified: entry.reviewedAt,
    authorName: settings.founder?.name,
  });

  return (
    <article className="surface-ivory py-16 md:py-24">
      <JsonLd data={articleLd} />
      <div className="jc-container max-w-[820px]">
        <Breadcrumbs
          surface="light"
          items={[
            { label: "Home", href: "/" },
            { label: "Insights", href: "/insights" },
            { label: entry.title },
          ]}
        />
        <h1 className="jc-display-hero text-[var(--jc-ink)]">{entry.title}</h1>
        <p className="mt-5 text-[18px] leading-relaxed text-[var(--jc-muted)]">
          {entry.intro}
        </p>
        <div className="mt-10 space-y-8 text-[16px] leading-relaxed text-[var(--jc-muted)]">
          {entry.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-[28px] text-[var(--jc-ink)]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="mt-3">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <EditorialByline settings={settings} reviewedAt={entry.reviewedAt} />

        <div className="mt-12 border-t border-[var(--jc-line-light)] pt-8">
          <Link href="/inquire" className="jc-btn-teal">
            Request a callback
          </Link>
        </div>
      </div>
    </article>
  );
}
