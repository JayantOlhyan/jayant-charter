import type { MetadataRoute } from "next";
import {
  getMediaAsset,
  getPublishedAircraft,
  getPublishedCampaigns,
  getPublishedCaseStudies,
  getPublishedFleetAircraftBaseline,
  getPublishedGlobalDestinations,
  getPublishedGlobalRoutes,
  getPublishedInsights,
  getPublishedServices,
  getSiteSettings,
} from "@/content/repository";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const siteUpdatedAt = new Date("2026-12-06T00:00:00Z");
  const settings = getSiteSettings();
  const defaultOg = getMediaAsset(settings.defaultSeo.ogImageId);
  const hawkerHero = getMediaAsset("hawker-hero");
  const falconHero = getMediaAsset("falcon-hero");
  const heliMedia = getMediaAsset("helicopter-editorial");
  const cabinMedia = getMediaAsset("cabin-editorial");
  const groupMedia = getMediaAsset("group-charter-editorial");

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${defaultOg.path}`],
    },
    {
      url: `${baseUrl}/services`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${hawkerHero.path}`],
    },
    {
      url: `${baseUrl}/fleet`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${heliMedia.path}`, `${baseUrl}${hawkerHero.path}`, `${baseUrl}${groupMedia.path}`],
    },
    {
      url: `${baseUrl}/options`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${cabinMedia.path}`, `${baseUrl}${heliMedia.path}`],
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${defaultOg.path}`],
    },
    {
      url: `${baseUrl}/membership`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${cabinMedia.path}`, `${baseUrl}${defaultOg.path}`],
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${defaultOg.path}`],
    },
    {
      url: `${baseUrl}/destinations`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${falconHero.path}`],
    },
    {
      url: `${baseUrl}/routes`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${hawkerHero.path}`],
    },
    {
      url: `${baseUrl}/aircraft`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${hawkerHero.path}`, `${baseUrl}${falconHero.path}`],
    },
    {
      url: `${baseUrl}/inquire`,
      lastModified: siteUpdatedAt,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: siteUpdatedAt,
      images: [`${baseUrl}${defaultOg.path}`],
    },
    {
      url: `${baseUrl}/how-it-works`,
      lastModified: siteUpdatedAt,
    },
    {
      url: `${baseUrl}/glossary`,
      lastModified: siteUpdatedAt,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: siteUpdatedAt,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: siteUpdatedAt,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: siteUpdatedAt,
    },
    {
      url: `${baseUrl}/cancellation`,
      lastModified: siteUpdatedAt,
    },
  ];

  const serviceEntries: MetadataRoute.Sitemap = getPublishedServices().map((s) => {
    const hero = getMediaAsset(s.heroMediaId);
    return {
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: new Date(`${s.reviewedAt}T00:00:00Z`),
      images: [`${baseUrl}${hero.path}`],
    };
  });

  const destinationEntries: MetadataRoute.Sitemap =
    getPublishedGlobalDestinations().map((d) => {
      const hero = getMediaAsset(d.heroMediaId);
      return {
        url: `${baseUrl}/destinations/${d.slug}`,
        lastModified: new Date(`${d.reviewedAt}T00:00:00Z`),
        images: [`${baseUrl}${hero.path}`],
      };
    });

  const routeEntries: MetadataRoute.Sitemap = getPublishedGlobalRoutes().map(
    (r) => {
      const hero = getMediaAsset(r.heroMediaId);
      return {
        url: `${baseUrl}/routes/${r.slug}`,
        lastModified: new Date(`${r.reviewedAt}T00:00:00Z`),
        images: [`${baseUrl}${hero.path}`],
      };
    }
  );

  const aircraftEntries: MetadataRoute.Sitemap = getPublishedAircraft().map(
    (a) => {
      const poster = getMediaAsset(a.posterId);
      return {
        url: `${baseUrl}/aircraft/${a.slug}`,
        lastModified: siteUpdatedAt,
        images: [`${baseUrl}${poster.path}`],
      };
    }
  );

  const fleetEntries: MetadataRoute.Sitemap =
    getPublishedFleetAircraftBaseline().map((a) => {
      const heroPath = a.gallery[0]?.url || getMediaAsset(a.heroMediaId).path;
      return {
        url: `${baseUrl}/fleet/${a.slug}`,
        lastModified: new Date(`${a.reviewedAt}T00:00:00Z`),
        images: [
          heroPath.startsWith("http") ? heroPath : `${baseUrl}${heroPath}`,
        ],
      };
    });

  const caseStudies = getPublishedCaseStudies();
  const caseEntries: MetadataRoute.Sitemap =
    caseStudies.length > 0
      ? [
          {
            url: `${baseUrl}/case-studies`,
            lastModified: siteUpdatedAt,
          },
          ...caseStudies.map((c) => ({
            url: `${baseUrl}/case-studies/${c.slug}`,
            lastModified: siteUpdatedAt,
          })),
        ]
      : [];

  const insights = getPublishedInsights();
  const insightEntries: MetadataRoute.Sitemap =
    insights.length > 0
      ? [
          {
            url: `${baseUrl}/insights`,
            lastModified: siteUpdatedAt,
          },
          ...insights.map((i) => ({
            url: `${baseUrl}/insights/${i.slug}`,
            lastModified: new Date(`${i.reviewedAt}T00:00:00Z`),
          })),
        ]
      : [];

  const campaignEntries: MetadataRoute.Sitemap = getPublishedCampaigns()
    .filter((c) => !c.seo.noIndex)
    .map((c) => ({
      url: `${baseUrl}/charter/${c.slug}`,
      lastModified: siteUpdatedAt,
    }));

  return [
    ...staticEntries,
    ...serviceEntries,
    ...destinationEntries,
    ...routeEntries,
    ...aircraftEntries,
    ...fleetEntries,
    ...caseEntries,
    ...insightEntries,
    ...campaignEntries,
  ];
}
