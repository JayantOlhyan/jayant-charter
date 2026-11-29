import type { MetadataRoute } from "next";
import { getSiteUrl, isSiteIndexable } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Deliberate per-bot crawler policy:
 * - Preview/staging (SITE_INDEXABLE !== "true" or non-production Netlify CONTEXT): disallow "/" globally.
 * - Production: explicitly ALLOW major search engines and AI citation crawlers
 *   while blocking /api/ and /__forms.html endpoints.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  const isPreview = !isSiteIndexable();

  if (isPreview) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      sitemap: `${baseUrl}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/__forms.html"],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "DuckDuckBot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "PerplexityBot",
          "Google-Extended",
          "Google-CloudVertexBot",
          "Applebot",
          "Applebot-Extended",
          "CCBot",
        ],
        allow: "/",
        disallow: ["/api/", "/__forms.html"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
