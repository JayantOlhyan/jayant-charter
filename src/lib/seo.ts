import type { Metadata } from "next";
import type {
  AircraftRecord,
  MediaAsset,
  ServiceRecord,
  SiteSettings,
} from "@/content/schemas";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

/**
 * Strips any accidental trailing "| Jayant Charter" from page-level SEO titles
 * so Next.js root metadata template ("%s | Jayant Charter") never doubles the brand.
 */
export function cleanPageTitle(title: string): string {
  return title.replace(/\s*\|\s*Jayant Charter\s*$/i, "").trim();
}

export interface BuildMetadataInput {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: MediaAsset;
  noIndex?: boolean;
  keywords?: string[];
}

export function buildPageMetadata({
  title,
  description,
  canonicalPath,
  ogImage,
  noIndex,
  keywords,
}: BuildMetadataInput): Metadata {
  const normalizedTitle = cleanPageTitle(title);
  const fullTitle = `${normalizedTitle} | Jayant Charter`;

  return {
    title: normalizedTitle,
    description,
    keywords,
    alternates: { canonical: canonicalPath },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "website",
      siteName: "Jayant Charter",
      url: canonicalPath,
      title: fullTitle,
      description,
      images: ogImage
        ? [
            {
              url: ogImage.path,
              width: ogImage.width,
              height: ogImage.height,
              alt: ogImage.alt,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ogImage ? [ogImage.path] : undefined,
    },
  };
}

export function buildOrganizationAndWebsiteJsonLd(
  settings: SiteSettings,
  services: ServiceRecord[]
) {
  const siteUrl = getSiteUrl();
  const og = `${siteUrl}/media/v1/og-default.jpg`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: settings.brandName,
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/brand/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: og,
        description: settings.descriptor,
        areaServed: {
          "@type": "Place",
          name: "Worldwide",
        },
        knowsAbout: [
          "Private Jet Charter",
          "Group Airliner Charter",
          "Helicopter Charter",
          "Air Ambulance and Medical Evacuation",
          "Air Cargo and AOG Freight Charter",
          "Diplomatic and Government Aviation",
          "Empty Leg Charter",
          "Sports Team and Entertainment Tour Aviation",
          "Destination Wedding Aviation",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Global Aviation Charter Services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              url: `${siteUrl}/services/${service.slug}`,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: settings.brandName,
        url: siteUrl,
        description: settings.defaultSeo.description,
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
      },
    ],
  };
}

export function buildServiceJsonLd(service: ServiceRecord) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.citableDefinition || service.summary,
    url: `${siteUrl}/services/${service.slug}`,
    category: service.categoryLabel,
    areaServed: {
      "@type": "Place",
      name: "Worldwide",
    },
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Jayant Charter",
      url: siteUrl,
    },
  };
}

export interface DestinationJsonLdInput {
  city: string;
  country: string;
  region: string;
  slug: string;
  summary: string;
  lat: number;
  lng: number;
}

export function buildDestinationJsonLd(destination: DestinationJsonLdInput) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Private Aviation and Air Charter in ${destination.city}`,
    serviceType: "Private Aviation Charter Inquiry Desk",
    description: destination.summary,
    url: `${siteUrl}/destinations/${destination.slug}`,
    areaServed: {
      "@type": "Place",
      name: `${destination.city}, ${destination.country}`,
      geo: {
        "@type": "GeoCoordinates",
        latitude: destination.lat,
        longitude: destination.lng,
      },
      containedInPlace: {
        "@type": "Place",
        name: destination.region,
      },
    },
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Jayant Charter",
      url: siteUrl,
    },
  };
}

export interface RouteJsonLdInput {
  slug: string;
  originCity: string;
  destinationCity: string;
  summary: string;
}

export function buildRouteJsonLd(route: RouteJsonLdInput) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${route.originCity} to ${route.destinationCity} Private Charter`,
    serviceType: "Private Jet and Air Charter Corridor",
    description: route.summary,
    url: `${siteUrl}/routes/${route.slug}`,
    areaServed: [
      { "@type": "Place", name: route.originCity },
      { "@type": "Place", name: route.destinationCity },
    ],
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Jayant Charter",
      url: siteUrl,
    },
  };
}

export function buildCollectionJsonLd(params: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string }>;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: params.name,
    description: params.description,
    url: `${siteUrl}${params.path}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: params.items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        url: `${siteUrl}${item.path}`,
      })),
    },
  };
}

export function buildAircraftJsonLd(
  aircraft: AircraftRecord,
  poster: MediaAsset
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: aircraft.displayTitle,
    category: aircraft.category,
    description: aircraft.summary,
    image: `${siteUrl}${poster.path}`,
    url: `${siteUrl}/aircraft/${aircraft.slug}`,
    brand: {
      "@type": "Brand",
      name: aircraft.manufacturer,
    },
    model: aircraft.model,
    additionalProperty: aircraft.specifications.map((spec) => ({
      "@type": "PropertyValue",
      name: spec.label,
      value: spec.unit ? `${spec.value} ${spec.unit}` : spec.value,
    })),
  };
}
