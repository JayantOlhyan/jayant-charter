import { getSiteUrl, isSiteIndexable } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Deliberate per-bot crawler and Content-Signal policy:
 * - Preview/staging (SITE_INDEXABLE=false or non-production CONTEXT): disallow "/" globally.
 * - Production: explicitly separate Search & AI Citation crawlers from AI Training crawlers
 *   so licensing/training policy can be toggled independently without harming search citability,
 *   while blocking internal endpoints (/api/, /__forms.html) and publishing Content-Signal directives.
 */
export function GET(): Response {
  const baseUrl = getSiteUrl();
  const isPreview = !isSiteIndexable();

  if (isPreview) {
    const previewBody = [
      "User-agent: *",
      "Disallow: /",
      "",
      `Sitemap: ${baseUrl}/sitemap.xml`,
      "",
    ].join("\n");

    return new Response(previewBody, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  }

  const productionBody = [
    "# Default crawler policy & Content-Signal preferences",
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /admin/",
    "Disallow: /__forms.html",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "",
    "# Search Engines & AI Search Citability Crawlers",
    "User-agent: Googlebot",
    "User-agent: Bingbot",
    "User-agent: DuckDuckBot",
    "User-agent: Applebot",
    "User-agent: OAI-SearchBot",
    "User-agent: ChatGPT-User",
    "User-agent: Claude-SearchBot",
    "User-agent: Claude-User",
    "User-agent: PerplexityBot",
    "User-agent: Perplexity-User",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /admin/",
    "Disallow: /__forms.html",
    "",
    "# AI Model Training & Grounding Crawlers (governed independently from search citability)",
    "User-agent: GPTBot",
    "User-agent: ClaudeBot",
    "User-agent: Google-Extended",
    "User-agent: Google-CloudVertexBot",
    "User-agent: Applebot-Extended",
    "User-agent: CCBot",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "Disallow: /admin/",
    "Disallow: /__forms.html",
    "",
    `Sitemap: ${baseUrl}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(productionBody, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
