import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import { Suspense } from "react";
import "./globals.css";
import {
  getMediaAsset,
  getPublicAircraftCatalogue,
  getPublishedServices,
  getSiteSettings,
  getUnifiedAircraftPreferenceOptions,
} from "@/content/repository";
import { buildOrganizationAndWebsiteJsonLd, getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { ConsentBanner } from "@/components/analytics/ConsentBanner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SmoothScrollProvider } from "@/features/scroll/SmoothScrollProvider";
import { AttributionTracker } from "@/features/inquiry/attribution";
import { CallbackDrawerProvider } from "@/components/layout/CallbackDrawerProvider";
import { PageTransition } from "@/components/layout/PageTransition";
import { FleetShortlistProvider } from "@/features/fleet/FleetShortlistProvider";
import { ConciergeProvider } from "@/features/concierge/ConciergeProvider";

const archivo = localFont({
  src: "./fonts/archivo-expanded-500.woff2",
  weight: "500",
  style: "normal",
  variable: "--font-archivo",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  variable: "--font-jakarta",
  display: "swap",
});

const settings = getSiteSettings();
const defaultOg = getMediaAsset(settings.defaultSeo.ogImageId);
const siteUrl = getSiteUrl();

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: settings.defaultSeo.title,
    template: `%s | ${settings.brandName}`,
  },
  description: settings.defaultSeo.description,
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification
            ? { other: { "msvalidate.01": bingVerification } }
            : {}),
        },
      }
    : {}),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/brand/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: settings.brandName,
    title: settings.defaultSeo.title,
    description: settings.defaultSeo.description,
    images: [
      {
        url: defaultOg.path,
        width: defaultOg.width,
        height: defaultOg.height,
        alt: defaultOg.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: settings.defaultSeo.title,
    description: settings.defaultSeo.description,
    images: [defaultOg.path],
  },
};

export const viewport: Viewport = {
  themeColor: "#101C2C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const aircraftList = getUnifiedAircraftPreferenceOptions();
  const publicCatalogue = getPublicAircraftCatalogue();
  const servicesList = getPublishedServices();

  const organizationLd = buildOrganizationAndWebsiteJsonLd(settings, servicesList);

  return (
    <html
      lang="en"
      className={`${archivo.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <noscript>
          <style>
            {
              '@layer base{[data-slot="accordion-content"][hidden],[data-slot="accordion-content"]>div,[data-trust-panel][hidden]{display:block!important;height:auto!important;max-height:none!important;overflow:visible!important;visibility:visible!important;opacity:1!important;animation:none!important}}'
            }
          </style>
        </noscript>

        <a href="#main-content" className="jc-skip-link">
          Skip to main content
        </a>

        <JsonLd data={organizationLd} />
        <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        <ConsentBanner measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />

        <Suspense fallback={null}>
          <AttributionTracker />
        </Suspense>

        <SmoothScrollProvider enabled={settings.featureFlags.enableSmoothScroll}>
          <CallbackDrawerProvider
            settings={settings}
            aircraftOptions={aircraftList}
          >
            <FleetShortlistProvider catalogue={publicCatalogue}>
              <ConciergeProvider catalogue={publicCatalogue}>
                <SiteHeader settings={settings} />
                <main
                  id="main-content"
                  tabIndex={-1}
                  className="flex flex-1 flex-col outline-none"
                >
                  <PageTransition>{children}</PageTransition>
                </main>
                <SiteFooter settings={settings} />
              </ConciergeProvider>
            </FleetShortlistProvider>
          </CallbackDrawerProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
