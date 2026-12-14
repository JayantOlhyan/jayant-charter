import { z } from "zod";

export const PublicationStatusSchema = z.enum(["draft", "review", "published"]);

export const SeoMetadataSchema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(20).max(220),
  ogImageId: z.string().min(1),
  noIndex: z.boolean().optional(),
});

export const SiteSettingsSchema = z.object({
  brandName: z.string().min(2).max(60),
  brandMarkFirst: z.string().min(1).max(30),
  brandMarkSecond: z.string().min(1).max(30),
  descriptor: z.string().min(5).max(120),
  legalEntity: z.string().min(2).max(120),
  jurisdictionNotice: z.string().min(5).max(240),
  roleDisclosure: z.string().min(20).max(400),
  corridorsNote: z.string().min(10).max(260),
  timezone: z.string().min(3).max(60),
  responseHoursConfigured: z.boolean(),
  responseHoursLabel: z.string().nullable(),
  contactNoticeVersion: z.string().min(2).max(40),
  founder: z
    .object({
      name: z.string().min(2).max(80),
      role: z.string().min(4).max(120),
      credentials: z.string().min(10).max(320),
      bioSummary: z.string().min(20).max(420),
    })
    .optional(),
  localBusiness: z
    .object({
      locality: z.string().min(2).max(80),
      region: z.string().min(2).max(80),
      country: z.string().min(2).max(10),
      postalCode: z.string().nullable(),
      streetAddress: z.string().nullable(),
      latitude: z.number(),
      longitude: z.number(),
      areaServed: z.array(z.string().min(2)).min(1),
      openingHoursLabel: z.string().min(5).max(160),
      mapEmbedUrl: z.string().url().nullable(),
    })
    .optional(),
  channels: z.object({
    email: z.string().email().nullable(),
    phone: z.string().min(7).max(30).nullable(),
    whatsappUrl: z.string().url().nullable(),
    linkedinUrl: z.string().url().nullable(),
    instagramUrl: z.string().url().nullable(),
    xUrl: z.string().url().nullable().optional(),
    youtubeUrl: z.string().url().nullable().optional(),
  }),
  featureFlags: z.object({
    enableLive3D: z.boolean(),
    enableIntake: z.boolean(),
    showPreviewBanner: z.boolean(),
    enableSmoothScroll: z.boolean(),
  }),
  defaultSeo: SeoMetadataSchema,
});

export const MediaAssetSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  type: z.enum(["image", "render"]),
  path: z.string().startsWith("/media/"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(10).max(240),
  caption: z.string().min(5).max(260),
  illustrative: z.boolean(),
  license: z.string().min(3).max(120),
  source: z.string().min(3).max(180),
  permissionStatus: z.enum(["approved", "internal-render", "generated-illustrative"]),
  focalPoint: z.string().optional(),
});

export const ModelConfigurationSchema = z.object({
  id: z.enum(["flight", "parked", "boarding"]),
  label: z.string().min(2).max(40),
  description: z.string().min(5).max(180),
  desktopUrl: z.string().startsWith("/models/"),
  mobileUrl: z.string().startsWith("/models/"),
  posterId: z.string().min(1),
  desktopBytes: z.number().int().positive(),
  mobileBytes: z.number().int().positive(),
  triangles: z.number().int().positive(),
  supportedPresets: z.array(z.string().min(1)).min(1),
  supportedHotspots: z.array(z.string().min(1)),
});

export const CameraPresetSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(2).max(40),
  orbit: z.string().min(5),
  target: z.string().min(3),
  fieldOfView: z.string().default("30deg"),
  requiredConfig: z.enum(["flight", "parked", "boarding"]).optional(),
});

export const ExteriorHotspotSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string().min(2).max(60),
  summary: z.string().min(10).max(240),
  presetId: z.string().min(1),
  position: z.string().min(3),
  normal: z.string().min(3),
  supportedConfigs: z.array(z.enum(["flight", "parked", "boarding"])).min(1),
});

export const AircraftSpecificationSchema = z.object({
  label: z.string().min(2).max(80),
  value: z.string().min(1).max(120),
  unit: z.string().max(40).optional(),
  qualification: z.string().min(5).max(200),
  sourceLabel: z.string().min(3).max(120),
  sourceUrl: z.string().url(),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const AircraftSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  manufacturer: z.string().min(2).max(80),
  model: z.string().min(2).max(80),
  variant: z.string().min(2).max(120),
  displayTitle: z.string().min(2).max(100),
  category: z.string().min(2).max(80),
  presentation: z.literal("illustrative-aircraft-example"),
  summary: z.string().min(20).max(320),
  overview: z.array(z.string().min(20).max(500)).min(1),
  tripConsiderations: z.array(z.string().min(10).max(240)).min(2),
  posterId: z.string().min(1),
  environmentUrl: z.string().startsWith("/models/"),
  configurations: z.array(ModelConfigurationSchema).min(1),
  cameraPresets: z.array(CameraPresetSchema).min(3),
  hotspots: z.array(ExteriorHotspotSchema),
  detailMediaIds: z.array(z.string().min(1)).min(1),
  specifications: z.array(AircraftSpecificationSchema),
  disclaimer: z.string().min(20).max(300),
  identityNote: z.string().min(10).max(300),
  licenseRefs: z.array(z.string().min(3)).min(1),
  relatedAircraftIds: z.array(z.string().min(1)),
  featuredOrder: z.number().int().nonnegative(),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const ServiceSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter", "decide"]),
  category: z.enum(["passenger", "mission-critical", "events-lifestyle"]),
  categoryLabel: z.string().min(3).max(80),
  title: z.string().min(3).max(80),
  shortSummary: z.string().min(15).max(200),
  headline: z.string().min(10).max(140),
  summary: z.string().min(20).max(320),
  citableDefinition: z.string().min(80).max(1100),
  inquiryTopic: z.string().min(3).max(90),
  editorialIntro: z.array(z.string().min(20).max(520)).min(1),
  typicalAircraftClasses: z
    .array(
      z.object({
        name: z.string().min(3).max(100),
        role: z.string().min(10).max(240),
        typicalRange: z.string().min(3).max(100),
      })
    )
    .min(2),
  globalRegions: z.array(z.string().min(2).max(80)).min(3),
  operationalStandards: z.array(z.string().min(10).max(260)).min(3),
  useCases: z
    .array(
      z.object({
        title: z.string().min(4).max(100),
        detail: z.string().min(15).max(280),
      })
    )
    .min(3),
  inquiryChecklist: z.array(z.string().min(8).max(180)).min(3),
  heroMediaId: z.string().min(1),
  relatedAircraftIds: z.array(z.string()),
  relatedServiceSlugs: z.array(z.string().min(2)).min(2),
  relatedDestinationSlugs: z.array(z.string().min(2)).default([]),
  relatedRouteSlugs: z.array(z.string().min(2)).default([]),
  availabilityQualifier: z.string().min(20).max(360),
  ctaLabel: z.string().min(4).max(60),
  faqIds: z.array(z.string().min(1)).min(2),
  featuredOrder: z.number().int().nonnegative(),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const GlobalAirportSchema = z.object({
  name: z.string().min(3).max(120),
  icao: z.string().regex(/^[A-Z0-9]{4}$/),
  iata: z.string().regex(/^[A-Z0-9]{3}$/),
  role: z.string().min(3).max(80),
  fboNotes: z.string().min(10).max(260),
});

export const InlineFaqSchema = z.object({
  question: z.string().min(10).max(180),
  answer: z.string().min(20).max(600),
});

export const GlobalDestinationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  city: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  region: z.enum([
    "Europe",
    "Middle East",
    "North America",
    "South Asia",
    "Asia-Pacific",
    "Oceania",
  ]),
  lat: z.number(),
  lng: z.number(),
  headline: z.string().min(10).max(140),
  summary: z.string().min(20).max(340),
  citableOverview: z.string().min(80).max(1100),
  airports: z.array(GlobalAirportSchema).min(1),
  localNeighbourhoods: z.array(z.string().min(2)).min(3).optional(),
  localInsights: z.string().min(60).max(640).optional(),
  regulatoryFramework: z.string().min(4).max(160),
  regulatorySourceUrl: z.string().url().optional(),
  operationalNotes: z.array(z.string().min(15).max(320)).min(3),
  missionProfiles: z
    .array(
      z.object({
        title: z.string().min(4).max(100),
        detail: z.string().min(15).max(280),
      })
    )
    .min(3),
  faqs: z.array(InlineFaqSchema).min(2).optional(),
  connectedRouteSlugs: z.array(z.string().min(2)).min(1),
  recommendedServiceSlugs: z.array(z.string().min(2)).min(3),
  heroMediaId: z.string().min(1),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const GlobalRouteSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  originCity: z.string().min(2).max(80),
  originCode: z.string().min(3).max(12),
  originDestinationSlug: z.string().regex(/^[a-z0-9-]+$/),
  destinationCity: z.string().min(2).max(80),
  destinationCode: z.string().min(3).max(12),
  destinationDestinationSlug: z.string().regex(/^[a-z0-9-]+$/),
  regionBand: z.enum([
    "Transatlantic",
    "Europe",
    "Middle East & Europe",
    "Middle East & Asia",
    "North America",
    "South Asia",
    "Asia-Pacific",
  ]),
  indicativeDistanceNm: z.string().min(3).max(60),
  indicativeFlightTime: z.string().min(3).max(60),
  headline: z.string().min(10).max(140),
  summary: z.string().min(20).max(340),
  citableOverview: z.string().min(80).max(1100),
  sectorBrief: z.array(z.string().min(40).max(600)).min(2).optional(),
  recommendedAircraftClasses: z
    .array(
      z.object({
        category: z.string().min(3).max(100),
        typicalEndurance: z.string().min(3).max(100),
        cabinFit: z.string().min(10).max(240),
      })
    )
    .min(2),
  airportPairing: z.object({
    departureOptions: z.array(z.string().min(3).max(140)).min(1),
    arrivalOptions: z.array(z.string().min(3).max(140)).min(1),
  }),
  operationalConsiderations: z.array(z.string().min(15).max(320)).min(3),
  seasonalAndRoutingNotes: z.array(z.string().min(20).max(360)).min(2).optional(),
  planningChecklist: z.array(z.string().min(10).max(200)).min(3).optional(),
  faqs: z.array(InlineFaqSchema).min(2).optional(),
  inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter", "decide"]),
  inquiryTopic: z.string().min(3).max(90),
  recommendedServiceSlugs: z.array(z.string().min(2)).min(2),
  heroMediaId: z.string().min(1),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const GlossaryTermSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  term: z.string().min(3).max(120),
  questionHeading: z.string().min(8).max(160),
  shortDefinition: z.string().min(120).max(600),
  operationalContext: z.string().min(60).max(520),
  category: z.enum([
    "Licensing & Regulatory",
    "Operations & Airfields",
    "Commercial & Charter Models",
    "Aircraft & Missions",
  ]),
  primarySourceLabel: z.string().min(3).max(120).optional(),
  primarySourceUrl: z.string().url().optional(),
  relatedServiceSlugs: z.array(z.string().min(2)).min(1),
  relatedDestinationSlugs: z.array(z.string().min(2)).default([]),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: PublicationStatusSchema,
});

export const ExampleScenarioSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.literal("example-itinerary-scenario"),
  badgeLabel: z.literal("Example scenario"),
  serviceId: z.string().min(1),
  routeLabel: z.string().min(4).max(80),
  title: z.string().min(6).max(100),
  summary: z.string().min(20).max(280),
  planningNotes: z.string().min(15).max(240),
  inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter"]),
  status: PublicationStatusSchema,
});

export const FaqItemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  question: z.string().min(10).max(180),
  answer: z.string().min(20).max(520),
  scopes: z.array(z.string().min(2)),
});

export const CaseStudySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(6).max(120),
  serviceId: z.string().min(1),
  audience: z.string().min(4).max(100),
  summary: z.string().min(20).max(320),
  anonymizedRoute: z.string().min(4).max(120),
  timingGranularity: z.string().min(4).max(80),
  passengerContext: z.string().min(4).max(120),
  challenge: z.string().min(20).max(600),
  approach: z.string().min(20).max(600),
  outcome: z.string().min(20).max(600),
  mediaIds: z.array(z.string()),
  relatedAircraftIds: z.array(z.string()),
  anonymizationVerified: z.boolean(),
  evidenceApprovalRef: z.string().min(3),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const TestimonialSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  quote: z.string().min(20).max(400),
  attribution: z.string().min(3).max(100),
  linkedCaseId: z.string().nullable(),
  permissionReference: z.string().min(3),
  approvedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: PublicationStatusSchema,
});

export const EditorialEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(["insight", "destination"]),
  title: z.string().min(6).max(120),
  intro: z.string().min(20).max(360),
  sections: z
    .array(
      z.object({
        heading: z.string().min(4).max(120),
        paragraphs: z.array(z.string().min(20).max(800)).min(1),
      })
    )
    .min(1),
  linkedServiceIds: z.array(z.string()),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const CampaignPageSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  headline: z.string().min(10).max(120),
  lead: z.string().min(20).max(320),
  serviceId: z.string().min(1),
  inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter", "decide"]),
  highlights: z.array(z.string().min(10).max(180)).min(3),
  enableViewer: z.boolean(),
  featuredAircraftId: z.string().nullable(),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const ClaimEvidenceSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  claimText: z.string().min(10).max(260),
  source: z.string().min(5).max(200),
  scope: z.string().min(5).max(140),
  approver: z.string().min(2).max(80),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  publicApproval: z.boolean(),
});

export const SceneKeyframeSchema = z.object({
  thetaDeg: z.number(),
  phiDeg: z.number(),
  radiusPct: z.number().positive(),
  fieldOfViewDeg: z.number().positive(),
});

export const LightingModeSchema = z.object({
  id: z.enum(["twilight", "daylight", "dusk"]),
  label: z.string().min(3).max(40),
  exposure: z.number().positive(),
  shadowIntensity: z.number().min(0).max(2),
  shadowSoftness: z.number().min(0).max(1),
  surface: z.enum(["dark", "light"]),
});

export const CharterCatalogSchema = z.object({
  stats: z
    .array(
      z.object({
        value: z.string().min(1).max(30),
        label: z.string().min(4).max(100),
        note: z.string().min(3).max(100),
      })
    )
    .min(4),
  safetyBadges: z.array(z.string().min(3).max(60)).min(3),
  fleetCategories: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        name: z.string().min(3).max(60),
        tag: z.string().min(2).max(40),
        category: z.enum(["Helicopters", "Jets", "Airliners"]),
        seats: z.string().min(3).max(40),
        range: z.string().min(3).max(40),
        blurb: z.string().min(10).max(240),
        mediaId: z.string().min(1),
        inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter", "decide"]),
        serviceSlug: z.string().regex(/^[a-z0-9-]+$/),
      })
    )
    .min(6),
  safetyStandards: z
    .array(
      z.object({
        number: z.string().min(1).max(6),
        title: z.string().min(3).max(80),
        detail: z.string().min(10).max(260),
      })
    )
    .min(4),
  travelOptions: z
    .array(
      z.object({
        number: z.string().min(1).max(6),
        title: z.string().min(3).max(80),
        detail: z.string().min(10).max(200),
      })
    )
    .min(5),
  whoWeFly: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        number: z.string().min(1).max(6),
        label: z.string().min(3).max(60),
        mediaId: z.string().min(1),
        serviceSlug: z.string().regex(/^[a-z0-9-]+$/),
        inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter", "decide"]),
        text: z.string().min(20).max(500),
      })
    )
    .min(4),
  pricing: z.object({
    cards: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          title: z.string().min(3).max(60),
          startingPrice: z.string().min(2).max(40),
          displayPrice: z.string().min(2).max(40),
          unit: z.string().min(2).max(40),
          summary: z.string().min(10).max(200),
          serviceKey: z.enum(["private-jet", "group-charter", "helicopter", "decide"]),
        })
      )
      .min(2),
    inclusionsAndFootnotes: z.array(z.string().min(10).max(240)).min(3),
  }),
  cancellationPolicy: z.object({
    updatedLabel: z.string().min(4).max(60),
    refundSummary: z.string().min(20).max(400),
    refundEligibility: z.array(z.string().min(10).max(220)).min(2),
    charterTiers: z
      .array(
        z.object({
          window: z.string().min(5).max(100),
          refund: z.string().min(3).max(60),
          detail: z.string().min(5).max(180),
        })
      )
      .min(3),
    exceptions: z.string().min(20).max(450),
  }),
  membership: z.object({
    programName: z.string().min(3).max(60),
    headline: z.string().min(5).max(100),
    hoursHeadline: z.string().min(5).max(80),
    problemItems: z
      .array(
        z.object({
          title: z.string().min(3).max(80),
          detail: z.string().min(10).max(220),
        })
      )
      .min(4),
    journeySteps: z
      .array(
        z.object({
          number: z.string().min(1).max(6),
          title: z.string().min(3).max(80),
          detail: z.string().min(5).max(160),
          badge: z.string().min(3).max(40),
        })
      )
      .min(4),
    exampleMath: z.object({
      totalHours: z.string().min(2).max(40),
      totalLabel: z.string().min(5).max(160),
      passengerHours: z.string().min(2).max(40),
      passengerLabel: z.string().min(5).max(160),
      countedLabel: z.string().min(5).max(80),
    }),
    tiers: z
      .array(
        z.object({
          id: z.string().min(2).max(30),
          hours: z.number().int().positive(),
          price: z.string().min(2).max(30),
          priceNumericInr: z.number().int().positive(),
          blurb: z.string().min(10).max(160),
          domesticHours: z.number().int().positive(),
          internationalHours: z.number().int().nonnegative(),
          airAmbulance: z.boolean(),
          bestValue: z.boolean(),
          highlights: z.array(z.string().min(4).max(120)).min(3),
        })
      )
      .min(3),
    comparisonRows: z
      .array(
        z.object({
          feature: z.string().min(3).max(100),
          jc50: z.string().min(2).max(40),
          jc100: z.string().min(2).max(40),
          jc200: z.string().min(2).max(40),
        })
      )
      .min(8),
    homeTransferSteps: z
      .array(
        z.object({
          title: z.string().min(2).max(60),
          detail: z.string().min(4).max(120),
        })
      )
      .min(4),
    helipadPickupSteps: z
      .array(
        z.object({
          number: z.string().min(1).max(6),
          title: z.string().min(2).max(60),
          detail: z.string().min(4).max(120),
        })
      )
      .min(5),
    helipadFootnote: z.string().min(10).max(200),
    lifestylePillars: z
      .array(
        z.object({
          title: z.string().min(3).max(80),
          detail: z.string().min(10).max(200),
        })
      )
      .min(3),
    privileges: z
      .array(
        z.object({
          title: z.string().min(3).max(80),
          detail: z.string().min(8).max(160),
        })
      )
      .min(8),
    internationalHubs: z.array(z.string().min(2).max(40)).min(4),
    internationalFootnote: z.string().min(20).max(360),
    pricingFootnote: z.string().min(10).max(220),
  }),
  quoteProcessSteps: z
    .array(
      z.object({
        number: z.string().min(1).max(6),
        title: z.string().min(3).max(80),
        detail: z.string().min(10).max(200),
      })
    )
    .min(3),
  aircraftTypeOptions: z.array(z.string().min(2).max(40)).min(6),
  valueAddedServices: z.array(z.string().min(3).max(80)).min(6),
  contactDepartments: z
    .array(
      z.object({
        title: z.string().min(3).max(80),
        detail: z.string().min(10).max(200),
      })
    )
    .min(4),
  supportHours: z
    .array(
      z.object({
        label: z.string().min(3).max(80),
        value: z.string().min(5).max(140),
      })
    )
    .min(3),
});

export const SceneSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  aircraftId: z.string().min(1),
  configurationId: z.enum(["flight", "parked", "boarding"]),
  environmentUrl: z.string().startsWith("/models/"),
  motionMode: z.enum(["scroll-scrubbed-profile", "interactive-orbit", "static"]),
  fallbackMediaId: z.string().min(1),
  secondaryFallbackMediaId: z.string().min(1),
  keyframes: z.object({
    arrival: SceneKeyframeSchema,
    approach: SceneKeyframeSchema,
    planform: SceneKeyframeSchema.optional(),
  }),
  lightingModes: z.array(LightingModeSchema).min(1),
  qualityPolicy: z.object({
    desktopAutoUpgrade: z.boolean(),
    mobileExplicitOnly: z.boolean(),
    reducedMotionStatic: z.boolean(),
    timeoutMs: z.number().int().positive(),
  }),
});

export type SiteSettings = z.infer<typeof SiteSettingsSchema>;
export type MediaAsset = z.infer<typeof MediaAssetSchema>;
export type AircraftRecord = z.infer<typeof AircraftSchema>;
export type ServiceRecord = z.infer<typeof ServiceSchema>;
export type GlobalAirport = z.infer<typeof GlobalAirportSchema>;
export type GlobalDestination = z.infer<typeof GlobalDestinationSchema>;
export type GlobalRoute = z.infer<typeof GlobalRouteSchema>;
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;
export type InlineFaq = z.infer<typeof InlineFaqSchema>;
export type ExampleScenario = z.infer<typeof ExampleScenarioSchema>;
export type FaqItem = z.infer<typeof FaqItemSchema>;
export type CaseStudyRecord = z.infer<typeof CaseStudySchema>;
export type TestimonialRecord = z.infer<typeof TestimonialSchema>;
export type EditorialEntry = z.infer<typeof EditorialEntrySchema>;
export type CampaignPage = z.infer<typeof CampaignPageSchema>;
export type ClaimEvidence = z.infer<typeof ClaimEvidenceSchema>;
export type SceneRecord = z.infer<typeof SceneSchema>;
export type LightingMode = z.infer<typeof LightingModeSchema>;
export type CharterCatalog = z.infer<typeof CharterCatalogSchema>;

// ============================================================================
// Fleet Aircraft Catalogue & Admin CMS Schemas (/fleet & /fleet/[slug])
// ============================================================================

export const FleetAircraftCategorySchema = z.enum([
  "light-jet",
  "midsize-jet",
  "business-jet",
  "ultra-long-range",
  "group-jet",
  "chartered-airliner",
  "turboprop",
  "single-engine-helicopter",
  "twin-engine-helicopter",
  "heavy-helicopter",
]);

export const FleetVerificationStatusSchema = z.enum([
  "dgca-permit-listed",
  "delivery-confirmed-pending",
  "operator-mention-pending",
]);

export const OperatorDisclosureModeSchema = z.enum(["hidden", "drawer", "open"]);

export const FleetTailRegistrationSchema = z.object({
  registration: z.string().min(2).max(30),
  seatsListed: z.number().int().positive().nullable(),
  note: z.string().max(180).optional().default(""),
  activeForQuote: z.boolean().optional().default(true),
});

export const FleetAmenityItemSchema = z.object({
  key: z.string().min(2).max(40),
  label: z.string().min(2).max(80),
  status: z.enum(["included", "optional", "not-fitted"]),
  detail: z.string().min(5).max(220),
});

export const FleetRouteExampleSchema = z.object({
  destination: z.string().min(2).max(80),
  iata: z.string().min(2).max(6),
  distanceKm: z.number().int().positive(),
  distanceNm: z.number().int().positive(),
  flightTimeLabel: z.string().min(3).max(40),
  feasibility: z.enum(["nonstop", "reserve-dependent"]),
});

export const FleetHubRoutesSchema = z.object({
  hubCode: z.enum(["VIDP", "VABB", "VOBL", "VOHS"]),
  hubCity: z.string().min(2).max(60),
  routes: z.array(FleetRouteExampleSchema).min(3),
});

export const FleetSpecRowSchema = z.object({
  group: z.enum([
    "cabin",
    "seating-baggage",
    "weights",
    "performance",
    "airframe-powerplant",
  ]),
  label: z.string().min(2).max(80),
  metricValue: z.string().min(1).max(120),
  imperialValue: z.string().min(1).max(120),
  qualification: z.string().min(3).max(220),
  sourceLabel: z.string().min(2).max(120),
  sourceUrl: z.string().url(),
});

const SAFE_LOCAL_ASSET_URL_REGEX = /^\/(media|models|api\/fleet-media)\/[A-Za-z0-9._/-]+$/;
const SAFE_LOCAL_PDF_URL_REGEX = /^\/(pdfs|media|api\/fleet-media)\/[A-Za-z0-9._/-]+\.pdf$/;

function isEmptyOrSafeLocalAssetUrl(value: string): boolean {
  return value === "" || SAFE_LOCAL_ASSET_URL_REGEX.test(value);
}

export const FleetBookingPdfSchema = z.object({
  url: z
    .string()
    .refine(
      (v) => v === "" || SAFE_LOCAL_PDF_URL_REGEX.test(v),
      "Booking PDF URL must be a safe self-hosted .pdf path."
    )
    .default(""),
  title: z.string().min(4).max(120).default("Charter Booking & Aircraft Dossier"),
  version: z.string().max(40).default("2026 Edition"),
  fileSizeLabel: z.string().max(40).default(""),
  highlights: z
    .array(z.string().min(4).max(140))
    .min(3)
    .max(6)
    .default([
      "Verified cabin dimensions, seating layout & baggage limits",
      "Route range, runway or helipad feasibility & cruise performance",
      "DGCA NSOP / AOC safety & operator verification checklist",
      "Charter booking workflow, GST billing & cancellation schedule",
    ]),
});

export const FleetModel3DSlotSchema = z.object({
  enabled: z.boolean().default(false),
  desktopGlbUrl: z
    .string()
    .refine(isEmptyOrSafeLocalAssetUrl, "3D model URL must be a safe self-hosted path.")
    .default(""),
  mobileGlbUrl: z
    .string()
    .refine(isEmptyOrSafeLocalAssetUrl, "3D model URL must be a safe self-hosted path.")
    .default(""),
  posterUrl: z
    .string()
    .refine(isEmptyOrSafeLocalAssetUrl, "Poster URL must be a safe self-hosted path.")
    .default(""),
  environmentUrl: z
    .string()
    .refine(isEmptyOrSafeLocalAssetUrl, "Environment URL must be a safe self-hosted path.")
    .default("/models/v1/studio-env.hdr"),
  notes: z.string().default(""),
});

export const FleetGalleryItemSchema = z.object({
  mediaId: z.string().optional(),
  url: z
    .string()
    .min(1)
    .refine(
      (v) => SAFE_LOCAL_ASSET_URL_REGEX.test(v),
      "Gallery image URL must be a safe self-hosted path."
    ),
  alt: z.string().min(8).max(240),
  caption: z.string().min(4).max(260),
  role: z.enum(["exterior", "cabin", "flight", "cockpit", "detail"]),
  credit: z.string().max(160).optional().default(""),
  license: z.string().max(80).optional().default(""),
  sourceUrl: z.string().url().optional(),
  referenceLabel: z.string().max(180).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

export const FleetOperatorDisclosureSchema = z.object({
  mode: OperatorDisclosureModeSchema.default("drawer"),
  operatorName: z.string().min(2).max(120),
  permitNumber: z.string().max(80),
  permitReferenceDate: z.string().min(4).max(80),
  totalListedTails: z.number().int().nonnegative(),
  tails: z.array(FleetTailRegistrationSchema),
  confirmBeforeQuoting: z.array(z.string().min(8).max(320)).min(1),
  publicFleetRecordNote: z.string().max(320).optional().default(""),
});

export const FleetAircraftSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  catalogNumber: z.string().min(2).max(4),
  displayTitle: z.string().min(2).max(100),
  manufacturer: z.string().min(2).max(80),
  model: z.string().min(2).max(80),
  classification: z.string().min(4).max(100),
  category: FleetAircraftCategorySchema,
  inquiryServiceKey: z.enum(["private-jet", "group-charter", "helicopter"]),
  engineCategory: z.enum(["single-engine", "twin-engine"]),
  verificationStatus: FleetVerificationStatusSchema,
  statusBannerText: z.string().max(260).optional().default(""),
  featuredOrder: z.number().int().nonnegative(),
  summary: z.string().min(20).max(320),
  overview: z.array(z.string().min(20).max(560)).min(1),
  idealMissions: z
    .array(
      z.object({
        title: z.string().min(4).max(100),
        detail: z.string().min(12).max(260),
      })
    )
    .min(3),
  seating: z.object({
    dgcaListedRange: z.string().min(2).max(60),
    sellablePassengerRange: z.string().min(2).max(60),
    maxSeatsNumeric: z.number().int().positive(),
    crewNote: z.string().min(4).max(120),
    layoutSummary: z.string().min(10).max(280),
    seatPitchNote: z.string().max(160).optional().default(""),
    pilotSeatCaveat: z.string().max(240).optional().default(""),
  }),
  cabin: z.object({
    heightM: z.number().positive().nullable(),
    widthM: z.number().positive().nullable(),
    lengthM: z.number().positive().nullable(),
    floorLengthM: z.number().positive().nullable().optional(),
    volumeM3: z.number().positive().nullable(),
    heightLabelMetric: z.string().min(2).max(60),
    heightLabelImperial: z.string().min(2).max(60),
    widthLabelMetric: z.string().min(2).max(60),
    widthLabelImperial: z.string().min(2).max(60),
    lengthLabelMetric: z.string().min(2).max(60),
    lengthLabelImperial: z.string().min(2).max(60),
    volumeLabelMetric: z.string().min(2).max(60),
    volumeLabelImperial: z.string().min(2).max(60),
    standUpFitCategory: z.enum([
      "full-stand-up",
      "aisle-stand-up",
      "stoop-entry",
      "seated-boarding",
    ]),
    maxStandingHeightCm: z.number().int().nonnegative(),
    floorplanArchetype: z.enum([
      "light-midsize-jet",
      "wide-jet-club",
      "three-zone-legacy",
      "super-midsize-jet",
      "ultra-long-range-jet",
      "regional-37-seat",
      "narrowbody-airliner",
      "turboprop-cargo",
      "light-single-heli",
      "medium-twin-heli",
      "heavy-26-heli",
    ]),
    dimensionNote: z.string().min(8).max(280),
  }),
  baggage: z.object({
    volumeM3: z.number().positive().nullable(),
    volumeLabelMetric: z.string().min(2).max(80),
    volumeLabelImperial: z.string().min(2).max(80),
    weightLimitKg: z.number().positive().nullable(),
    weightLimitLabel: z.string().min(2).max(100),
    inFlightAccessible: z.boolean(),
    practicalGuide: z.string().min(10).max(260),
    doorDimensions: z.string().max(100).optional().default(""),
  }),
  amenities: z.array(FleetAmenityItemSchema).min(5),
  weights: z.object({
    mtowKg: z.number().positive().nullable(),
    mtowLabelMetric: z.string().min(2).max(80),
    mtowLabelImperial: z.string().min(2).max(80),
    mlwKg: z.number().positive().nullable().optional(),
    mlwLabel: z.string().max(80).optional().default(""),
    emptyWeightKg: z.number().positive().nullable(),
    emptyWeightLabel: z.string().max(80).optional().default(""),
    maxPayloadKg: z.number().positive().nullable().optional(),
    maxPayloadLabel: z.string().max(80).optional().default(""),
    weightNote: z.string().min(8).max(260),
  }),
  performance: z.object({
    maxRangeNm: z.number().positive().nullable(),
    maxRangeKm: z.number().positive().nullable(),
    rangeLabelMetric: z.string().min(2).max(80),
    rangeLabelImperial: z.string().min(2).max(80),
    operationalRangeNote: z.string().min(8).max(280),
    cruiseSpeedKt: z.number().positive().nullable(),
    cruiseSpeedKmh: z.number().positive().nullable(),
    cruiseSpeedLabel: z.string().min(2).max(80),
    ceilingFt: z.number().positive().nullable(),
    ceilingLabel: z.string().min(2).max(80),
    takeoffDistanceM: z.number().positive().nullable().optional(),
    takeoffLabel: z.string().max(100).optional().default(""),
    rotorDiameterM: z.number().positive().nullable().optional(),
    overallLengthM: z.number().positive().nullable().optional(),
    powerplant: z.string().min(4).max(140),
    fieldRequirementNote: z.string().min(8).max(280),
  }),
  hubRoutes: z.array(FleetHubRoutesSchema).min(4),
  specifications: z.array(FleetSpecRowSchema).min(6),
  operatorDisclosure: FleetOperatorDisclosureSchema,
  sources: z
    .array(
      z.object({
        label: z.string().min(2).max(120),
        url: z.string().url(),
      })
    )
    .min(2),
  researchNote: z
    .object({
      sourceLabel: z.string().min(2).max(160),
      sourceUrl: z.string().url(),
      referenceFacts: z.string().min(10).max(420),
      missionFit: z.string().min(10).max(320),
      variantCaveats: z.string().min(10).max(400),
    })
    .optional(),
  heroMediaId: z.string().min(1),
  gallery: z.array(FleetGalleryItemSchema).min(1),
  model3d: FleetModel3DSlotSchema,
  bookingPdf: FleetBookingPdfSchema.optional(),
  related3dShowroomSlug: z.string().optional(),
  related3dShowroomNote: z.string().max(260).optional(),
  relatedFleetSlugs: z.array(z.string().min(2)).min(2),
  faqs: z.array(InlineFaqSchema).min(3),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seo: SeoMetadataSchema,
  status: PublicationStatusSchema,
});

export const FleetAircraftCmsOverrideSchema = z.object({
  operatorDisclosure: FleetOperatorDisclosureSchema,
  verificationStatus: FleetVerificationStatusSchema,
  statusBannerText: z.string().max(260).optional().default(""),
  status: PublicationStatusSchema,
  gallery: z.array(FleetGalleryItemSchema).min(1),
  model3d: FleetModel3DSlotSchema,
  bookingPdf: FleetBookingPdfSchema.optional(),
  updatedAt: z.string().optional(),
  updatedBy: z.string().optional(),
});

export type FleetBookingPdf = z.infer<typeof FleetBookingPdfSchema>;

export type FleetAircraftRecord = z.infer<typeof FleetAircraftSchema>;
export type FleetAircraftCmsOverride = z.infer<typeof FleetAircraftCmsOverrideSchema>;
export type OperatorDisclosureMode = z.infer<typeof OperatorDisclosureModeSchema>;
export type FleetGalleryItem = z.infer<typeof FleetGalleryItemSchema>;
export type FleetTailRegistration = z.infer<typeof FleetTailRegistrationSchema>;
export type FleetModel3DSlot = z.infer<typeof FleetModel3DSlotSchema>;

export interface AircraftPreferenceOption {
  id: string;
  slug: string;
  displayTitle: string;
  category: string;
}
