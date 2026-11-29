# Jayant Charter — SEO, GEO & AI-Search Optimization Checklist Status

**Audit & Implementation Date:** 29 November 2026  
**Target Stack:** Next.js 15 App Router (SSR / Static SSG — zero client-only blank-div SPA fallback)  
**Target Markets:** India (`Delhi NCR`, `Mumbai`, `Rajasthan`, `Goa`) + Worldwide Private Aviation Corridors  
**Automated Verification Gate:** `npm run audit:seo` (`scripts/audit-seo.mjs`) + `npm test` (`tests/content-and-privacy.test.ts`) + Playwright mobile (`375px`), desktop (`1280px`), no-JS, and `?q=` SearchAction checks.

> **Legend**
> - `[x]` **Implemented & Verified in Codebase** — built, typechecked, and verified across all **65** indexable sitemap URLs via `scripts/audit-seo.mjs` and Playwright.
> - `[ ]` **Post-Launch / External Account Action** — requires live production domain (`NEXT_PUBLIC_SITE_URL`), Cloudflare/CDN edge, Google/Bing dashboards, GBP verification, or recurring human outreach/monitoring.

---

## Verified Baseline Metrics (`npm run audit:seo` — 29 Nov 2026)

| Metric | Measured Result | Target |
|---|---|---|
| Indexable pages in `sitemap.xml` | **65** (`/` + 9 hubs/legal + 18 services + 18 destinations + 16 routes + 2 aircraft + `/glossary`) | 100% HTTP 200 |
| AI crawler `User-Agent` HTTP status on `/` | **200 OK** for `GPTBot`, `ClaudeBot`, `anthropic-ai`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `CCBot` | 200 OK |
| `/llms.txt` coverage of `sitemap.xml` | **100%** (all 65 URLs listed with descriptions) + `/llms-full.txt` (771 lines) | >= 90% |
| Unique `<title>` lengths | **100% strictly 50–60 chars**, zero duplicates | 50–60 chars |
| Unique `<meta description>` lengths | **100% strictly 140–160 chars**, zero duplicates | 140–160 chars |
| Minimum visible `<main>` word count | **309 words** (all 65 pages >= 300 words) | >= 300 words |
| Maximum pairwise 5-gram phrase overlap | **18%** across destinations, **18%** across routes | < 20% |
| Orphan pages & click depth | **0 orphan pages**, max depth **2 clicks** from `/` | 0 orphans, depth <= 3 |
| No-JS SSR readability | All FAQ answers (`<noscript>` `@layer base` override + `keepMounted`) and Trust rows rendered & readable with JS disabled | 100% readable |

---

## 1. Technical SEO & AI-Crawler Access

### 1A. Crawlability & Rendering
- [x] **`robots.txt` explicitly allows `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`** — [src/app/robots.ts](../src/app/robots.ts) (`export const dynamic = "force-dynamic"`; when `SITE_INDEXABLE="true"`, explicitly allows `Googlebot`, `Bingbot`, `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `anthropic-ai`, `PerplexityBot`, `Google-Extended`, `Applebot`, `Applebot-Extended`, `CCBot`, blocking only `/api/`).
- [x] **Full SSR / Static HTML rendering (not a blank SPA `<div>`)** — Next.js 15 App Router prerenders all 76 static/SSG routes (`○` / `●`), with `useSearchParams()` Suspense SSR bailouts removed from `ServicesDirectoryClient` and `InquirePageClient`.
- [x] **`llms.txt` published at root** — Generated via [scripts/generate-llms.mjs](../scripts/generate-llms.mjs) -> [public/llms.txt](../public/llms.txt) covering 100% of sitemap URLs.
- [x] **`llms-full.txt` published at root** — Generated via [scripts/generate-llms.mjs](../scripts/generate-llms.mjs) -> [public/llms-full.txt](../public/llms-full.txt) (full service, airport, corridor, aircraft, glossary, and FAQ context).
- [x] **Local app server returns 200 OK for AI User-Agents** — Verified all 7 AI `User-Agent` headers return `200` on `/`.
- [ ] **Production WAF / Cloudflare Bot Fight Mode tested on live domain** — Run after DNS cutover:
  ```bash
  for bot in GPTBot ClaudeBot anthropic-ai PerplexityBot Google-Extended Applebot-Extended CCBot; do
    echo -n "$bot: "; curl -s -o /dev/null -w "%{http_code}\n" -A "$bot" https://yourdomain.com/
  done
  ```
- [ ] **Sitemap submitted to Google Search Console & Bing Webmaster Tools** — Set `SITE_INDEXABLE="true"` & `NEXT_PUBLIC_SITE_URL`, then submit `https://yourdomain.com/sitemap.xml` in GSC and Bing WMT.
- [x] **Canonical tag on every indexable page** — `buildPageMetadata` in [src/lib/seo.ts](../src/lib/seo.ts) emits self-referencing canonicals on 65/65 pages (`audit-seo.mjs` verified).
- [x] **Soft-404s return HTTP 404** — Custom [src/app/not-found.tsx](../src/app/not-found.tsx); verified `/nonexistent-seo-verification-slug` returns HTTP `404`.
- [x] **Zero redirect chains** — Verified `redirect: "manual"` returns direct `200` on all 65 canonical paths.
- [x] **Pagination self-canonical discipline** — Filter/category directories (`/services`, `/destinations`, `/routes`, `/glossary`) render unified indexable directory hubs without `?page=2` noindex traps.

### 1B. URL Structure & Site Architecture
- [x] **Lowercase, hyphenated, descriptive URL slugs** — Enforced by Zod `/^[a-z0-9-]+$/` in [src/content/schemas.ts](../src/content/schemas.ts); zero query-ID routes.
- [x] **Site depth <= 3 clicks from homepage** — Measured `maxClickDepth: 2` across all 65 pages (`audit-seo.mjs`).
- [x] **Zero orphan pages** — Measured `orphanPages: []`; fixed inbound links for `bespoke-anything-missions` and `hong-kong`.
- [x] **Visible breadcrumb navigation matching `BreadcrumbList` schema** — Unified in [src/components/layout/Breadcrumbs.tsx](../src/components/layout/Breadcrumbs.tsx) across all interior pages (including `/aircraft` and `/charter/[slug]`).
- [x] **Near-duplicate templated pages have genuinely unique content (<20% overlap)** — Added unique `localNeighbourhoods`, `localInsights`, regulatory links, and FAQs to all 18 hubs, plus unique `sectorBrief`, `seasonalAndRoutingNotes`, `planningChecklist`, and FAQs to all 16 corridors (`maxDestinationOverlapPct: 18%`, `maxRouteOverlapPct: 18%`).

---

## 2. On-Page SEO

### 2A. Titles, Meta & Headings
- [x] **Unique `<title>` on every page (50–60 chars)** — All 65 pages verified between 50–60 chars in `Primary Keyword | Jayant Charter` format.
- [x] **Unique `<meta description>` on every page (140–160 chars)** — All 65 pages verified between 140–160 chars with zero duplicates.
- [x] **Single `<h1>` per page** — Verified `h1.length === 1` across all 65 pages.
- [x] **Logical heading hierarchy (`h1 -> h2 -> h3`, no skipped levels)** — Fixed `AircraftStudioViewer`, `ConfigurationCompareSlider`, and `AccordionTrigger` (`h3`); verified zero skipped levels across all 65 pages.
- [x] **Open Graph tags (`og:title`, `og:description`, `og:image` 1200x630, `og:url`)** — Present on 65/65 pages via `buildPageMetadata` using `public/media/v1/og-default.jpg` (`1200x630`).
- [x] **Twitter Card tags (`twitter:card`, `twitter:title`, `twitter:image`)** — Present on 65/65 pages.

### 2B. Content & Internal Linking
- [x] **Primary keyword in title, H1, opening copy, and H2s** — Calibrated across Home, Services, Destinations, Routes, Aircraft, and Glossary.
- [x] **All images have descriptive alt text (or `alt=""` on purely decorative textures)** — Verified zero missing `alt` attributes across all 65 pages; `content/media.json` verified.
- [x] **Descriptive anchor text on internal links** — Zero `"click here"` / `"read more"` generic links across pages.
- [x] **Every pillar/service page internally linked from >= 2 supporting pages** — Verified all services, hubs, and routes have >= 2 inbound links.
- [x] **Zero thin pages (<300 words) on indexable URLs** — Minimum `<main>` word count across all 65 pages is **309** words (`/inquire`, `/privacy`, `/terms` expanded).
- [x] **Core answer in first 1–2 sentences** — `citableDefinition` / `citableOverview` lead blocks rendered directly above the fold/top of guide sections.

---

## 3. Structured Data & Schema Markup

### 3A. Core Schema Types
- [x] **`Organization` & `LocalBusiness` JSON-LD on homepage** — [src/lib/seo.ts](../src/lib/seo.ts) (`buildOrganizationAndWebsiteJsonLd`: `name`, `logo`, `url`, `founder`, `address`, `geo`, `openingHoursSpecification`, `areaServed`, `contactPoint`, dynamic `sameAs`).
- [x] **`WebSite` schema with `SearchAction`** — Points to `/services?q={search_term_string}`; verified `?q=cargo` pre-filters [ServicesDirectoryClient.tsx](../src/features/services/ServicesDirectoryClient.tsx).
- [x] **`BreadcrumbList` schema on all non-homepage routes** — [src/components/layout/Breadcrumbs.tsx](../src/components/layout/Breadcrumbs.tsx) verified on 64/64 interior pages.
- [x] **`Article` schema on editorial & case study templates** — Implemented via `buildArticleJsonLd` in `/insights/[slug]` and `/case-studies/[slug]` (hidden until published per AC17).
- [x] **`FAQPage` schema mirroring visible Q&A 1:1** — Emitted automatically by [src/components/blocks/FaqBlock.tsx](../src/components/blocks/FaqBlock.tsx) on `/`, `/how-it-works`, `/glossary`, all 18 `/services/[slug]`, all 18 `/destinations/[slug]`, and all 16 `/routes/[slug]`.
- [x] **`Service` + `Vehicle` schema for Charter Services, Hubs, Routes & Aircraft** — Updated `buildAircraftJsonLd` to `Service` + `about: Vehicle` (eliminating Rich Results missing-`offers` errors without inventing prices).
- [x] **`WebPage` + `ItemList` process schema on `/how-it-works` (`AboutPage`+`ProfilePage` on `/about`, `ContactPage` on `/inquire`, `SpeakableSpecification`)** — Replaced deprecated `HowTo` schema with `buildProcessPageJsonLd` and active 2026 page/speakable entities in [src/lib/seo.ts](../src/lib/seo.ts).
- [x] **Netlify Runtime v5 future-proofing & IndexNow** — Added [netlify.toml](../netlify.toml) (`NODE_VERSION=22`, `NETLIFY_NEXT_SKEW_PROTECTION=true`, preview `noindex`), [public/__forms.html](../public/__forms.html) salesperson lead capture, `/tmp` serverless DB fallback, HSTS preload, `<image:loc>` sitemap entries, `/indexnow-key.txt` + `npm run indexnow:submit`, and `npm run seo:drift:compare` regression monitoring (see [docs/SEO-NETLIFY-ARCHITECTURE.md](./SEO-NETLIFY-ARCHITECTURE.md)).
- [x] **`DefinedTermSet` + `DefinedTerm` schema on `/glossary`** — Emitted via `buildGlossaryJsonLd` in [src/app/glossary/page.tsx](../src/app/glossary/page.tsx).

### 3B. Implementation & Validation
- [x] **100% JSON-LD in `<script type="application/ld+json">` (zero microdata)** — Verified zero `itemscope`/`itemtype` across all 65 pages.
- [x] **Single shared React component (`<JsonLd />`)** — Every route uses [src/components/seo/JsonLd.tsx](../src/components/seo/JsonLd.tsx).
- [x] **Zero unverified `Review` / `AggregateRating` schema** — Explicitly verified absent in `audit-seo.mjs`.
- [ ] **Run Google Rich Results Test on live public URLs post-deploy** — Test `/`, `/how-it-works`, `/glossary`, `/services/private-jets`, `/destinations/delhi-ncr`, `/routes/delhi-to-mumbai` after deployment.

---

## 4. Content Strategy & E-E-A-T

### 4A. E-E-A-T Signals
- [x] **Author/reviewer bio & attribution bar on content pages** — [src/components/blocks/EditorialByline.tsx](../src/components/blocks/EditorialByline.tsx) links to `/about`, `/glossary`, and LinkedIn (when configured), displaying `Reviewed by Jayant Olhyan` and visible `Last verified` date.
- [x] **Founder identity & `Person` schema on `/about` (zero fake stock team photos)** — [src/app/about/page.tsx](../src/app/about/page.tsx) uses official brand crest + real founder details (`content/site-settings.json`); no fabricated portraits.
- [x] **Contact desk location & channel scaffold on `/inquire`** — Shows Delhi NCR (`Asia/Kolkata`) operating desk and automatically renders verified email, telephone, physical street address, and Google Map embed once populated in `content/site-settings.json` (honestly noting channel setup pause until launch per AC23).
- [x] **Primary authoritative regulatory sources cited** — Aircraft reference specs link to AOPA & EASA TCDS A.008; glossary terms and destination hubs link to ICAO, DGCA India, FAA, EASA, UK CAA, Swiss FOCA, UAE GCAA, Saudi GACA, CAAS, JCAB, HK CAD, and CASA.
- [x] **Original 3D renders, CAD blueprint & bespoke plates (zero stock photos)** — All 20 assets in `content/media.json` are internal 3D GLB renders or custom visual productions.
- [x] **Visible review/update dates (`reviewedAt` = `2026-11-29`)** — Synced across content JSONs, `EditorialByline`, JSON-LD `dateModified`, and `sitemap.ts`.

### 4B. Content Planning & Topic Clusters
- [x] **Zero keyword cannibalization (distinct primary intent per URL)** — Services cover *mission types*; Destinations cover *city airports/FBOs*; Routes cover *city-pair stage logistics*; Glossary covers *what is X* definitions.
- [x] **Topic clusters interconnected** — 3 core pillars + 15 specialist services + 18 hubs + 16 corridors + 18-term `/glossary`, all cross-linked (`>= 2` inlinks each).
- [x] **Glossary / definitions page published at `/glossary`** — 18 terms (`>= 10` target), 42–47 word standalone definitions, `DefinedTermSet` + `FAQPage` schemas.
- [x] **Audited for AI-generated boilerplate** — Removed `"seamlessly"`, `"premier"`, `"effortlessly"`, and `"In today's..."` openers across `content/*.json`.
- [ ] **Monthly editorial publishing cadence (>= 2 articles/month)** — Populate `content/editorial.json` (`kind: "insight"`, `status: "published"`) with operational briefings (e.g., *Delhi Winter Fog & CAT-III Charter Planning*, *Rajasthan Wedding Airport Slot & Parking Guide*).

---

## 5. GEO — Generative Engine Optimization

### 5A. AI Crawler Access
- [x] **`robots.txt` per-bot decisions documented** — [src/app/robots.ts](../src/app/robots.ts).
- [x] **`llms.txt` & `llms-full.txt` automated in `npm run build`** — [scripts/generate-llms.mjs](../scripts/generate-llms.mjs) guarantees 100% sync on every build.
- [ ] **Bing Webmaster Tools verified & indexed** — Feeds Microsoft Copilot citations; add `NEXT_PUBLIC_BING_VERIFICATION` env var and submit sitemap on launch.
- [ ] **Verify live domain WAF returns `200` for AI bots** — Run curl checks after DNS cutover.

### 5B. Content Structured for LLM Citation
- [x] **Standalone, quotable key facts** — `citableDefinition` (services), `citableOverview` (destinations/routes), and `shortDefinition` (glossary) are 40–58 words each.
- [x] **Key specs, airports, and aircraft comparisons in real text & semantic `<table>` markup** — Added `<table><thead><th><tbody><td>` tables on `/services/[slug]`, `/routes/[slug]`, `/destinations/[slug]`, `/aircraft`, and `/aircraft/[slug]`.
- [x] **100% parity between visible Q&As and `FAQPage` JSON-LD** — Single data array drives both UI and `<JsonLd />` in `FaqBlock.tsx`.
- [x] **All critical content readable with JavaScript disabled** — Verified in Playwright with `javaScriptEnabled: false`: `<noscript>` `@layer base` CSS exposes all `FaqBlock` answers and `TrustEditorialSplit` panels cleanly.
- [ ] **48-hour SLA for real-world contact/policy updates** — Whenever live phone, email, WhatsApp, or office address activates, update `content/site-settings.json` and redeploy within 48h.

### 5C. Brand Presence in AI Sources
- [ ] **Run launch GEO baseline queries** — Test `"What is Jayant Charter?"`, `"Private jet charter desk in Delhi NCR"`, `"22 passenger group charter India"` across ChatGPT, Perplexity, Gemini, and Copilot; log results in a sheet.
- [ ] **Organic participation on relevant forums** — Helpful, non-spam answers on aviation/travel threads when appropriate.
- [ ] **List on India-specific directories once phone/address go live** — Justdial, Sulekha, IndiaMART (B2B corporate charter), and aviation directories with identical NAP.
- [ ] **Set up Google Alerts** — Track `"Jayant Charter"` and production domain mentions.

---

## 6. AEO — Answer Engine Optimization

### 6A. Featured Snippets & PAA
- [x] **>= 10 question keywords mapped across core topics** — 12 core FAQs (`content/faqs.json`), 36 destination FAQs, 32 route FAQs, and 18 glossary `questionHeading` entries (98 total question-targeted answers).
- [x] **40–60 word direct answers** — Unit-tested in [tests/content-and-privacy.test.ts](../tests/content-and-privacy.test.ts): 100% of FAQ answers and glossary definitions fall strictly inside **40–60 words**.
- [x] **Semantic `<ul>/<ol>/<li>` lists and `<table>/<th>/<td>` tables** — Verified across all guide templates.
- [x] **Definition-first formatting for "What is X" queries** — `/glossary` and all 18 service pages open with concise 1–2 sentence definitions.
- [ ] **Audit live SERP snippet competitors for top 5 queries post-launch**.

### 6B. Voice Search & Mobile Performance
- [x] **Conversational natural-language phrasing** — Question headings and read-aloud-natural answers across FAQs and glossary.
- [x] **Local-intent queries include explicit neighbourhoods & landmarks** — Added `localNeighbourhoods` + `localInsights` across all 18 hubs (including `Lutyens Delhi`, `Gurugram Cyber City`, `Aerocity`, `BKC`, `Nariman Point`, `Lake Pichola`, `Assagao`, etc.).
- [x] **`HowTo` schema on `/how-it-works`**.
- [ ] **Verify mobile field LCP <= 3s in PageSpeed Insights / CrUX** — Run PSI on live domain post-deploy.

---

## 7. Local SEO (Delhi NCR & India Hubs)

- [x] **On-site `LocalBusiness` schema with `PostalAddress`, 5-decimal `GeoCoordinates` (`28.55616, 77.10028`), `openingHoursSpecification`, and `areaServed`** — [src/lib/seo.ts](../src/lib/seo.ts).
- [x] **City/area names mentioned naturally in body copy** — `Delhi NCR`, `Mumbai`, `Rajasthan`, `Goa` on homepage, `/about`, `/inquire`, and dedicated `/destinations/*` pages.
- [x] **Interactive Google Map embed slot ready on `/inquire`** — Renders automatically when `localBusiness.mapEmbedUrl` is populated in `content/site-settings.json`.
- [x] **18 unique location/hub pages (<20% overlap)** — `maxDestinationOverlapPct: 18%`.
- [ ] **Claim, verify, and complete Google Business Profile (GBP) to 100%** — Use exact NAP matching `content/site-settings.json` once live phone & address are confirmed; select primary category (*Aircraft Rental Service* / *Charter Service*), publish >= 2 GBP posts/month, request post-flight client reviews, and reply within 48h.
- [ ] **List on Justdial, Sulekha, IndiaMART with identical NAP**.

---

## 8. Off-Page SEO & Link Building

- [x] **Dynamic `sameAs` array in `Organization` schema** — Automatically emits all configured `linkedinUrl`, `instagramUrl`, `xUrl`, `youtubeUrl` from `content/site-settings.json`.
- [x] **Linkable interactive assets live** — Interactive `/aircraft` 3D Showroom (Hawker 4000 & Falcon 2000 Classic), X-Ray Planform Blueprint, and `/glossary` reference guide.
- [ ] **Establish launch backlink baseline** — Ahrefs Webmaster Tools / GSC Links report.
- [ ] **Claim social & high-DA profiles** — LinkedIn Company Page, Instagram, X/Twitter, YouTube, Crunchbase, Product Hunt (for the 3D Aircraft Showroom), NBAA/regional directories.
- [ ] **Outreach & cross-linking** — Convert unlinked mentions via Google Alerts; cross-link contextually from founder portfolio/owned projects; zero paid/bulk links ever.

---

## 9. Analytics, Rank Tracking & AI Monitoring

- [x] **Env-gated PII-free GA4 component implemented** — [src/components/analytics/GoogleAnalytics.tsx](../src/components/analytics/GoogleAnalytics.tsx) fires `page_view`, `form_submit`, `generate_lead`, `inquiry_started`, `contact_channel_click`, `service_view`, and 3D viewer telemetry when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set (zero third-party calls when unset in preview).
- [x] **GSC & Bing meta verification hooks ready** — `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_VERIFICATION` in [src/app/layout.tsx](../src/app/layout.tsx).
- [ ] **Launch setup:** Set `NEXT_PUBLIC_GA_MEASUREMENT_ID`, mark `generate_lead` / `form_submit` as Key Events (Conversions) in GA4 Admin, verify domain property in GSC, review Core Web Vitals (`>= 90%` Good URLs), and monitor `chatgpt.com` / `perplexity.ai` referral traffic monthly.

### Top 20 Target Keywords to Track from Launch Day 1
1. `private jet charter india`
2. `private jet charter delhi ncr`
3. `private jet charter mumbai`
4. `delhi to mumbai private jet charter`
5. `mumbai to udaipur group charter`
6. `destination wedding charter flights india`
7. `22 passenger group charter aircraft`
8. `helicopter charter udaipur rajasthan`
9. `dubai to mumbai private jet`
10. `delhi to london private jet charter`
11. `air ambulance charter india`
12. `aog air cargo charter`
13. `empty leg flights india`
14. `pet friendly private jet charter`
15. `dgca nsop charter meaning`
16. `charter inquiry desk vs operator`
17. `new york to london private jet`
18. `london to dubai private jet charter`
19. `singapore to tokyo private jet`
20. `hawker 4000 charter aircraft specs`

---

## 10. Ongoing Maintenance & Growth SOP

- **After every content/code release:** `npm run build` automatically runs `validate:content` -> `generate:llms` -> `next build` -> `verify:bundle`. Run `npm run audit:seo` against staging/production to ensure zero regressions.
- **Within 24h of publishing any new page:** Confirm >= 2 inbound internal links (`audit:seo`) and re-check `llms.txt` coverage (`>= 90%`).
- **Quarterly:** Run full site crawl (`audit:seo` + Screaming Frog), evaluate new AI search engines/features, and review keyword/content gaps.
- **Every 6 months:** Review GSC Performance date comparisons; refresh or consolidate any page with >20% traffic decline and update `reviewedAt`.
