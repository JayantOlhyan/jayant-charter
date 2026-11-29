import type { MetadataRoute } from "next";
import {
  getPublishedAircraft,
  getPublishedCampaigns,
  getPublishedCaseStudies,
  getPublishedGlobalDestinations,
  getPublishedGlobalRoutes,
  getPublishedInsights,
  getPublishedServices,
} from "@/content/repository";
import { getSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const siteUpdatedAt = new Date("2026-11-29T00:00:00Z");

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: siteUpdatedAt,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: siteUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/destinations`,
      lastModified: siteUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/routes`,
      lastModified: siteUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/aircraft`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/inquire`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/how-it-works`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/glossary`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: siteUpdatedAt,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: siteUpdatedAt,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const serviceEntries: MetadataRoute.Sitemap = getPublishedServices().map((s) => ({
    url: `${baseUrl}/services/${s.slug}`,
    lastModified: new Date(`${s.reviewedAt}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const destinationEntries: MetadataRoute.Sitemap =
    getPublishedGlobalDestinations().map((d) => ({
      url: `${baseUrl}/destinations/${d.slug}`,
      lastModified: new Date(`${d.reviewedAt}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.85,
    }));

  const routeEntries: MetadataRoute.Sitemap = getPublishedGlobalRoutes().map(
    (r) => ({
      url: `${baseUrl}/routes/${r.slug}`,
      lastModified: new Date(`${r.reviewedAt}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.85,
    })
  );

  const aircraftEntries: MetadataRoute.Sitemap = getPublishedAircraft().map(
    (a) => ({
      url: `${baseUrl}/aircraft/${a.slug}`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.85,
    })
  );

  const caseStudies = getPublishedCaseStudies();
  const caseEntries: MetadataRoute.Sitemap =
    caseStudies.length > 0
      ? [
          {
            url: `${baseUrl}/case-studies`,
            lastModified: siteUpdatedAt,
            changeFrequency: "monthly",
            priority: 0.7,
          },
          ...caseStudies.map((c) => ({
            url: `${baseUrl}/case-studies/${c.slug}`,
            lastModified: siteUpdatedAt,
            changeFrequency: "monthly" as const,
            priority: 0.7,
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
            changeFrequency: "monthly",
            priority: 0.7,
          },
          ...insights.map((i) => ({
            url: `${baseUrl}/insights/${i.slug}`,
            lastModified: new Date(`${i.reviewedAt}T00:00:00Z`),
            changeFrequency: "monthly" as const,
            priority: 0.7,
          })),
        ]
      : [];

  const campaignEntries: MetadataRoute.Sitemap = getPublishedCampaigns()
    .filter((c) => !c.seo.noIndex)
    .map((c) => ({
      url: `${baseUrl}/charter/${c.slug}`,
      lastModified: siteUpdatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [
    ...staticEntries,
    ...serviceEntries,
    ...destinationEntries,
    ...routeEntries,
    ...aircraftEntries,
    ...caseEntries,
    ...insightEntries,
    ...campaignEntries,
  ];
}
