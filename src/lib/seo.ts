import type { Metadata } from "next";
import type {
  AircraftRecord,
  CharterCatalog,
  FleetAircraftRecord,
  GlossaryTerm,
  MediaAsset,
  ServiceRecord,
  SiteSettings,
} from "@/content/schemas";

export function getSiteUrl(): string {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.CONTEXT === "production" ? process.env.URL : undefined) ||
    process.env.DEPLOY_PRIME_URL ||
    process.env.URL ||
    "http://localhost:3000";
  return candidate.replace(/\/+$/, "");
}

export function isSiteIndexable(): boolean {
  const isProdContext =
    !process.env.CONTEXT || process.env.CONTEXT === "production";
  return process.env.SITE_INDEXABLE !== "false" && isProdContext;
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
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildPageMetadata({
  title,
  description,
  canonicalPath,
  ogImage,
  noIndex,
  keywords,
  type = "website",
  publishedTime,
  modifiedTime,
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
      type,
      siteName: "Jayant Charter",
      url: canonicalPath,
      title: fullTitle,
      description,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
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

export function getActiveSameAsUrls(settings: SiteSettings): string[] {
  return [
    settings.channels.linkedinUrl,
    settings.channels.instagramUrl,
    settings.channels.xUrl,
    settings.channels.youtubeUrl,
  ].filter((url): url is string => Boolean(url));
}

export function buildOrganizationAndWebsiteJsonLd(
  settings: SiteSettings,
  services: ServiceRecord[]
) {
  const siteUrl = getSiteUrl();
  const og = `${siteUrl}/media/v1/og-default.jpg`;
  const sameAs = getActiveSameAsUrls(settings);
  const lb = settings.localBusiness;

  const organizationNode: Record<string, unknown> = {
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: settings.brandName,
    alternateName: ["Jayant Charter Desk", "Jayant Prive"],
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/brand/icon-512.png`,
      width: 512,
      height: 512,
    },
    image: og,
    description: settings.descriptor,
    disambiguatingDescription:
      "Founder-led private jet, helicopter, and group airliner charter inquiry desk based in New Delhi, India, founded by Jayant Olhyan. Flights are contracted and operated worldwide by DGCA NSOP and international AOC licensed air carriers.",
    slogan: "Worldwide private aviation arranged around your itinerary.",
    ...(settings.founder
      ? {
          founder: {
            "@type": "Person",
            "@id": `${siteUrl}/#founder`,
            name: settings.founder.name,
            jobTitle: settings.founder.role,
            description: settings.founder.credentials,
            url: `${siteUrl}/about`,
            worksFor: {
              "@id": `${siteUrl}/#organization`,
            },
            knowsAbout: [
              "Private Jet Charter",
              "Helicopter Charter Operations",
              "DGCA NSOP Compliance",
              "Air Ambulance & Group Airliner Charters",
            ],
          },
        }
      : {}),
    ...(lb
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: lb.locality,
            addressRegion: lb.region,
            addressCountry: lb.country,
            ...(lb.streetAddress ? { streetAddress: lb.streetAddress } : {}),
            ...(lb.postalCode ? { postalCode: lb.postalCode } : {}),
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: lb.latitude,
            longitude: lb.longitude,
          },
          ...(settings.responseHoursConfigured
            ? {
                openingHoursSpecification: [
                  {
                    "@type": "OpeningHoursSpecification",
                    dayOfWeek: [
                      "Monday",
                      "Tuesday",
                      "Wednesday",
                      "Thursday",
                      "Friday",
                      "Saturday",
                      "Sunday",
                    ],
                    opens: "00:00",
                    closes: "23:59",
                  },
                ],
              }
            : {}),
          areaServed: lb.areaServed.map((place) => ({
            "@type": "Place",
            name: place,
          })),
        }
      : {
          areaServed: {
            "@type": "Place",
            name: "Worldwide",
          },
        }),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      url: `${siteUrl}/inquire`,
      availableLanguage: ["English", "Hindi"],
      ...(settings.channels.email ? { email: settings.channels.email } : {}),
      ...(settings.channels.phone ? { telephone: settings.channels.phone } : {}),
    },
    ...(settings.channels.email ? { email: settings.channels.email } : {}),
    ...(settings.channels.phone ? { telephone: settings.channels.phone } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    knowsAbout: [
      "Private Jet Charter",
      "Group Airliner Charter",
      "Helicopter Charter",
      "DGCA NSOP Aviation Compliance",
      "Private Aviation Membership Programs",
      "Helicopter Helipad and Election Charter Operations",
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
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode,
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: settings.brandName,
        url: siteUrl,
        description: settings.defaultSeo.description,
        publisher: {
          "@id": `${siteUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}/services?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function buildFaqJsonLd(
  items: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export interface WebPageJsonLdInput {
  type?: "WebPage" | "AboutPage" | "ContactPage" | "ProfilePage" | Array<"AboutPage" | "ProfilePage">;
  name: string;
  description: string;
  path: string;
  dateModified?: string;
  imagePath?: string;
  speakableSelectors?: string[];
  mainEntity?: Record<string, unknown>;
}

export function buildWebPageJsonLd(params: WebPageJsonLdInput) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${params.path === "/" ? "" : params.path}` || siteUrl;

  return {
    "@context": "https://schema.org",
    "@type": params.type ?? "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: params.name,
    description: params.description,
    inLanguage: "en",
    isPartOf: {
      "@id": `${siteUrl}/#website`,
    },
    about: {
      "@id": `${siteUrl}/#organization`,
    },
    dateModified: params.dateModified || "2026-12-06",
    ...(params.imagePath
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: `${siteUrl}${params.imagePath}`,
          },
        }
      : {}),
    ...(params.speakableSelectors && params.speakableSelectors.length > 0
      ? {
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: params.speakableSelectors,
          },
        }
      : {}),
    ...(params.mainEntity ? { mainEntity: params.mainEntity } : {}),
  };
}

export function buildProcessPageJsonLd(params: {
  name: string;
  description: string;
  path: string;
  dateModified?: string;
  steps: Array<{ name: string; text: string }>;
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${params.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    name: params.name,
    description: params.description,
    url: pageUrl,
    inLanguage: "en",
    dateModified: params.dateModified || "2026-12-06",
    isPartOf: {
      "@id": `${siteUrl}/#website`,
    },
    about: {
      "@id": `${siteUrl}/#organization`,
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "[data-speakable='true']"],
    },
    mainEntity: {
      "@type": "ItemList",
      name: params.name,
      numberOfItems: params.steps.length,
      itemListElement: params.steps.map((step, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: step.name,
        description: step.text,
      })),
    },
  };
}

export function buildGlossaryJsonLd(terms: GlossaryTerm[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "Private Aviation & Air Charter Glossary",
    description:
      "Authoritative definitions of private jet charter, AOC licensing, FBO terminals, cabotage, permits, and flight operations terms.",
    url: `${siteUrl}/glossary`,
    inLanguage: "en",
    dateModified: "2026-12-06",
    hasDefinedTerm: terms.map((term) => ({
      "@type": "DefinedTerm",
      name: term.term,
      description: term.shortDefinition,
      url: `${siteUrl}/glossary#${term.slug}`,
      inDefinedTermSet: `${siteUrl}/glossary`,
    })),
  };
}

export function buildServiceJsonLd(service: ServiceRecord, heroImage?: MediaAsset) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/services/${service.slug}`;
  const imageNode = heroImage
    ? {
        "@type": "ImageObject",
        url: `${siteUrl}${heroImage.path}`,
        width: heroImage.width,
        height: heroImage.height,
        caption: heroImage.caption || heroImage.alt,
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: service.title,
        description: service.citableDefinition || service.summary,
        inLanguage: "en",
        dateModified: service.reviewedAt || "2026-12-06",
        isPartOf: { "@id": `${siteUrl}/#website` },
        ...(imageNode ? { primaryImageOfPage: imageNode } : {}),
        mainEntity: { "@id": `${pageUrl}#service` },
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: service.title,
        serviceType: service.title,
        description: service.citableDefinition || service.summary,
        url: pageUrl,
        category: service.categoryLabel,
        ...(imageNode ? { image: imageNode } : {}),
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
      },
    ],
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
  reviewedAt?: string;
}

export function buildDestinationJsonLd(
  destination: DestinationJsonLdInput,
  heroImage?: MediaAsset
) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/destinations/${destination.slug}`;
  const serviceName = `Private Aviation and Air Charter in ${destination.city}`;
  const imageNode = heroImage
    ? {
        "@type": "ImageObject",
        url: `${siteUrl}${heroImage.path}`,
        width: heroImage.width,
        height: heroImage.height,
        caption: heroImage.caption || heroImage.alt,
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: serviceName,
        description: destination.summary,
        inLanguage: "en",
        dateModified: destination.reviewedAt || "2026-12-06",
        isPartOf: { "@id": `${siteUrl}/#website` },
        ...(imageNode ? { primaryImageOfPage: imageNode } : {}),
        mainEntity: { "@id": `${pageUrl}#service` },
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: serviceName,
        serviceType: "Private Aviation Charter Inquiry Desk",
        description: destination.summary,
        url: pageUrl,
        ...(imageNode ? { image: imageNode } : {}),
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
      },
    ],
  };
}

export interface RouteJsonLdInput {
  slug: string;
  originCity: string;
  destinationCity: string;
  summary: string;
  reviewedAt?: string;
}

export function buildRouteJsonLd(
  route: RouteJsonLdInput,
  heroImage?: MediaAsset
) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/routes/${route.slug}`;
  const serviceName = `${route.originCity} to ${route.destinationCity} Private Charter`;
  const imageNode = heroImage
    ? {
        "@type": "ImageObject",
        url: `${siteUrl}${heroImage.path}`,
        width: heroImage.width,
        height: heroImage.height,
        caption: heroImage.caption || heroImage.alt,
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: serviceName,
        description: route.summary,
        inLanguage: "en",
        dateModified: route.reviewedAt || "2026-12-06",
        isPartOf: { "@id": `${siteUrl}/#website` },
        ...(imageNode ? { primaryImageOfPage: imageNode } : {}),
        mainEntity: { "@id": `${pageUrl}#service` },
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: serviceName,
        serviceType: "Private Jet and Air Charter Corridor",
        description: route.summary,
        url: pageUrl,
        ...(imageNode ? { image: imageNode } : {}),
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
      },
    ],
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
  const pageUrl = `${siteUrl}/aircraft/${aircraft.slug}`;
  const serviceName = `${aircraft.displayTitle} Charter Inquiries`;
  const imageNode = {
    "@type": "ImageObject",
    url: `${siteUrl}${poster.path}`,
    width: poster.width,
    height: poster.height,
    caption: poster.caption || poster.alt,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: serviceName,
        description: aircraft.summary,
        inLanguage: "en",
        dateModified: "2026-12-06",
        isPartOf: { "@id": `${siteUrl}/#website` },
        primaryImageOfPage: imageNode,
        mainEntity: { "@id": `${pageUrl}#service` },
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: serviceName,
        serviceType: aircraft.category,
        description: aircraft.summary,
        image: imageNode,
        url: pageUrl,
        provider: {
          "@type": "Organization",
          "@id": `${siteUrl}/#organization`,
          name: "Jayant Charter",
          url: siteUrl,
        },
        offers: {
          "@type": "Offer",
          url: pageUrl,
          itemOffered: {
            "@type": "Vehicle",
            name: aircraft.displayTitle,
            manufacturer: {
              "@type": "Organization",
              name: aircraft.manufacturer,
            },
            model: aircraft.model,
            vehicleConfiguration: aircraft.variant,
            additionalProperty: aircraft.specifications.map((spec) => ({
              "@type": "PropertyValue",
              name: spec.label,
              value: spec.unit ? `${spec.value} ${spec.unit}` : spec.value,
            })),
          },
        },
      },
    ],
  };
}

export function buildFleetAircraftJsonLd(
  aircraft: FleetAircraftRecord,
  heroImage?: MediaAsset
) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/fleet/${aircraft.slug}`;
  const serviceName = `${aircraft.displayTitle} Private Charter`;
  const imgUrl = aircraft.gallery[0]?.url
    ? `${siteUrl}${aircraft.gallery[0].url}`
    : heroImage
      ? `${siteUrl}${heroImage.path}`
      : `${siteUrl}/media/v1/og-default.jpg`;
  const imageNode = {
    "@type": "ImageObject",
    url: imgUrl,
    width: aircraft.gallery[0]?.width ?? heroImage?.width ?? 1400,
    height: aircraft.gallery[0]?.height ?? heroImage?.height ?? 900,
    caption: aircraft.gallery[0]?.caption ?? aircraft.displayTitle,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: serviceName,
        description: aircraft.summary,
        inLanguage: "en",
        dateModified: aircraft.reviewedAt || "2026-12-06",
        isPartOf: { "@id": `${siteUrl}/#website` },
        primaryImageOfPage: imageNode,
        mainEntity: { "@id": `${pageUrl}#service` },
      },
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: serviceName,
        serviceType: aircraft.classification,
        description: aircraft.summary,
        url: pageUrl,
        image: imageNode,
        provider: {
          "@type": "Organization",
          "@id": `${siteUrl}/#organization`,
          name: "Jayant Charter",
          url: siteUrl,
        },
        offers: {
          "@type": "Offer",
          url: pageUrl,
          itemOffered: {
            "@type": "Vehicle",
            name: aircraft.displayTitle,
            manufacturer: {
              "@type": "Organization",
              name: aircraft.manufacturer,
            },
            model: aircraft.model,
            vehicleConfiguration: aircraft.classification,
            vehicleSeatingCapacity: aircraft.seating.maxSeatsNumeric,
            additionalProperty: aircraft.specifications.map((spec) => ({
              "@type": "PropertyValue",
              name: spec.label,
              value: spec.metricValue,
            })),
          },
        },
      },
    ],
  };
}

export function buildPricingCatalogJsonLd(
  cards: CharterCatalog["pricing"]["cards"]
) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/pricing`;
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Jayant Charter Hourly & Bespoke Charter Rates",
    url: pageUrl,
    itemListElement: cards.map((card) => {
      const hasNumericBaseline = /1\.7\s*Lac/i.test(card.startingPrice);
      return {
        "@type": "Offer",
        name: card.title,
        description: card.summary,
        url: pageUrl,
        offeredBy: {
          "@id": `${siteUrl}/#organization`,
        },
        itemOffered: {
          "@type": "Service",
          name: card.title,
          description: card.summary,
          provider: {
            "@id": `${siteUrl}/#organization`,
          },
        },
        ...(hasNumericBaseline
          ? {
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                price: "170000",
                priceCurrency: "INR",
                unitText: "HOUR",
                valueAddedTaxIncluded: false,
              },
            }
          : {}),
      };
    }),
  };
}

export function buildMembershipProductJsonLd(
  tiers: CharterCatalog["membership"]["tiers"],
  imagePath: string
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Jayant Prive Private Flying Membership",
    category: "Private Aviation Annual Flying Membership",
    image: `${siteUrl}${imagePath}`,
    brand: {
      "@id": `${siteUrl}/#organization`,
    },
    description:
      "Annual private aviation membership. Choose 50, 100, or 200 passenger flying hours per year; ferry/repositioning hours, landing and parking charges, and home-to-airport transfers are included.",
    url: `${siteUrl}/membership`,
    offers: tiers.map((tier) => ({
      "@type": "Offer",
      name: `${tier.id} - ${tier.hours} hours per year`,
      description: `${tier.blurb} Includes ferry/repositioning hours, landing charges, parking charges, and complimentary home-to-airport transfers.`,
      price: String(tier.priceNumericInr),
      priceCurrency: "INR",
      availability: "https://schema.org/LimitedAvailability",
      url: `${siteUrl}/membership#tiers`,
      seller: {
        "@id": `${siteUrl}/#organization`,
      },
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(tier.priceNumericInr),
        priceCurrency: "INR",
        unitText: "YEAR",
        valueAddedTaxIncluded: false,
      },
    })),
  };
}
