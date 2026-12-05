import type { Metadata } from "next";
import {
  getCharterCatalog,
  getFaqsByScope,
  getMediaAsset,
  getPublishedAircraft,
  getPublishedCaseStudies,
  getPublishedServices,
  getPublishedTestimonials,
  getSceneById,
  getSiteSettings,
} from "@/content/repository";
import type { MediaAsset } from "@/content/schemas";
import { buildPageMetadata, buildWebPageJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { HomeExperience } from "@/features/home/HomeExperience";

const settings = getSiteSettings();
const og = getMediaAsset(settings.defaultSeo.ogImageId);

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: settings.defaultSeo.title,
    description: settings.defaultSeo.description,
    canonicalPath: "/",
    ogImage: og,
  }),
  title: {
    absolute: settings.defaultSeo.title,
  },
};

export default function HomePage() {
  const services = getPublishedServices();
  const aircraftList = getPublishedAircraft();
  const faqs = getFaqsByScope("home");
  const caseStudies = getPublishedCaseStudies();
  const testimonials = getPublishedTestimonials();
  const arrivalScene = getSceneById("home-arrival-approach");
  const catalog = getCharterCatalog();

  const requiredMediaIds = [
    "hero-sky-plate",
    "jesko-sky-daylight",
    "jesko-clouds-marquee",
    "jesko-cabin-window-photo",
    "jesko-window-shade-photo",
    "hawker-hero",
    "hawker-low-angle",
    "hawker-blueprint-planform",
    "falcon-hero",
    "helicopter-editorial",
    "group-charter-editorial",
    "cabin-editorial",
  ];

  const mediaById: Record<string, MediaAsset> = {};
  for (const id of requiredMediaIds) {
    mediaById[id] = getMediaAsset(id);
  }

  const webPageLd = buildWebPageJsonLd({
    type: "WebPage",
    name: settings.defaultSeo.title,
    description: settings.defaultSeo.description,
    path: "/",
    dateModified: "2026-11-29",
    imagePath: og.path,
    speakableSelectors: ["h1", "[data-speakable='true']"],
  });

  return (
    <>
      <JsonLd data={webPageLd} />
      <HomeExperience
        settings={settings}
        services={services}
        aircraftList={aircraftList}
        arrivalScene={arrivalScene}
        catalog={catalog}
        faqs={faqs}
        caseStudies={caseStudies}
        testimonials={testimonials}
        mediaById={mediaById}
      />
    </>
  );
}
