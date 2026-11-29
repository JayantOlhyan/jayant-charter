import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Deliberate per-bot crawler policy (Checklist 1A & 5A):
 * - Preview/staging (SITE_INDEXABLE !== "true"): disallow "/" globally to prevent pre-launch indexing.
 * - Production (SITE_INDEXABLE === "true"): explicitly ALLOW major search engines and AI citation crawlers
 *   (Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-Web, anthropic-ai,
 *   PerplexityBot, Google-Extended, Applebot, Applebot-Extended, CCBot) while blocking /api/ endpoints.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  const isPreview = process.env.SITE_INDEXABLE !== "true";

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
        disallow: ["/api/"],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "PerplexityBot",
          "Google-Extended",
          "Applebot",
          "Applebot-Extended",
          "CCBot",
        ],
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
