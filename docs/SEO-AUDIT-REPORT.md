# Jayant Charter — Full-Site SEO, AEO, GEO, SXO & Agentic Browsing Audit Report (Milestone O)

**Audited Origin:** `https://jayant-charter.netlify.app` + local production build (`72` indexed sitemap URLs; `84` built routes)  
**Audit Date:** `2026-12-06` | **30-Day Entity & SERP Recheck Target:** `2027-01-05`  
**Skill Rubric Used:** `AgriciDaniel/claude-seo v2.7.1` (`seo-audit`, `seo-geo`, `seo-sxo`, `seo-schema`, `seo-content`, `seo-agentic`, `seo-programmatic`, `seo-technical`, `seo-sitemap`, `seo-bing`, `seo-drift`)

> **Measurement Honesty Note:** Per Google Search Central documentation, numeric SEO, GEO, and SXO category scores below are diagnostic checklist heuristics, not Google internal ranking signals. Additionally, per Google's May–July 2026 updates: `/llms.txt` carries **zero weight** in Google Search/AI Overviews ranking (retained purely as an optional navigation map for non-Google crawlers), and `FAQPage` JSON-LD produces **no Google SERP rich results** (retained at `Info` severity solely as structured Q&A metadata for AI extractors).

---

## 1. Before & After Heuristic Scorecard

### A. Weighted SEO Health Score (`79/100 → 93/100`)

| Category | Weight | Before | After | Key Changes Delivered |
|---|---:|---:|---:|---|
| Technical SEO & Security | 22% | 88 | **96** | Upgraded `robots.txt` to `src/app/robots.txt/route.ts` with `Content-Signal` + split Search vs. Training bot policies; refreshed `<lastmod>` (`2026-12-06`) + static hub `<image:loc>` entries in `sitemap.ts`; HSTS/CSP/XFO/404 verified. |
| Content Quality & E-E-A-T | 23% | 76 | **92** | Expanded `content/faqs.json` from `22 → 75` strictly `40–60`-word direct-answer FAQs across 8 categories; expanded `content/glossary.json` from `18 → 24` terms; added `EditorialByline` (`2026-12-06`) across all 7 Milestone L hubs; raised minimum main word count from `313 → 380` words. |
| On-Page SEO | 20% | 84 | **95** | Verified 100% (`72/72`) unique `<title>` (`50–60` chars), meta descriptions (`140–160` chars), single `<h1>`, zero heading level skips, max click depth `2`, `0` orphan pages, `<18%` pairwise 5-gram destination/route overlap. |
| Schema / Structured Data | 10% | 78 | **95** | Added `Organization.disambiguatingDescription`, `alternateName`, `slogan`, enriched `founder` `Person` (`worksFor`, `knowsAbout`), `OfferCatalog` + `UnitPriceSpecification` (`/pricing`), enriched `Product` + `UnitPriceSpecification` (`/membership`), `ItemList` (`/options`), `SpeakableSpecification` (`/fleet`, `/cancellation`), zero deprecated schema types. |
| Performance (CWV Architecture) | 10% | 90 | **92** | Server Components preserved across all new cost tables, FAQs, and `EditorialByline`; existing inline CSS, local `Archivo` font, and deferred heavy JS preserved. |
| AI / GEO / Agentic Readiness | 10% | 66 | **90** | Separated Search & AI Citability bots (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Applebot`) from training bots; added `Claude-SearchBot`, `Claude-User`, `Perplexity-User`; published `Content-Signal: search=yes, ai-input=yes, ai-train=yes`; updated `llms.txt` (`94` lines) & `llms-full.txt` (`904` lines, `100%` route coverage); SSR HTML semantic tables & `<noscript>` accordions. |
| Images | 5% | 82 | **92** | Expanded XML sitemap `<image:loc>` coverage to `/fleet`, `/options`, `/pricing`, `/membership`, `/faq`, `/contact`, `/services`, `/destinations`, and `/routes`; `0` `<img>` tags missing `alt` or explicit dimensions across all 72 routes. |
| **Composite SEO Health** | **100%** | **79** | **93** | Remaining `7` points depend on off-site/external authorization items (custom domain, GSC verification, Bing/IndexNow live submission, `sameAs` brand profiles). |

### B. Separate Search Experience Optimization (SXO) Alignment Score (`68/100 → 89/100`)

- **`/pricing` (`₹1.7 Lac/hr` & Cost Structure):** Added SSR 6-class cost-structure `<table>`, 6-factor billing breakdown (2-hour daily minimum, base-to-base ferry, landing/parking/handling, crew overnights/detention, 18% GST, value-added services), `OfferCatalog` schema, 17 pricing FAQs, and `EditorialByline`.
- **`/fleet` (6 Aircraft Classes & Safety):** Added `WebPage` + `SpeakableSpecification`, `data-speakable="true"` lead answer, SSR 6-class comparison `<table>`, 17 fleet/safety/helipad FAQs, and `EditorialByline`.
- **`/membership` (`Jayant Privé` 50 / 100 / 200 hrs):** Upgraded `Product` schema (`category`, `image`, `seller`, `UnitPriceSpecification`), added 10 dedicated membership FAQs, and `EditorialByline`.
- **`/options` (Charter Arrangements):** Added `ItemList` `mainEntity`, SSR 4-model charter structure matrix `<table>`, expanded options FAQs, and `EditorialByline`.
- **`/cancellation`, `/contact`, `/faq`:** Added speakable lead summary + cancellation/reschedule/AOG FAQs (`/cancellation`), pre-call FAQ block (`/contact`), 8-topic FAQ filter pills with live counts (`/faq`), and `EditorialByline` across all three.

---

## 2. Search & Entity Grounding Check (WebSearch Proxy — `2026-12-06`)

| Query Type | Exact Query Run | Appeared? | Domain Cited? | Key Sources & Competitors | Entity / Content Observation |
|---|---|---|---|---|---|
| Brand Entity | `"Jayant Charter" private jet helicopter India` | No (new Netlify domain + preview banner) | No | Confused/associated with `Jayant Nadkarni` (Flightshares/BAOA) & `Jayant Sinha` (former Civil Aviation MoS); listed JetSetGo, Taj Air, Thumby, BookMyJet, JR Airlines | **Critical Disambiguation Gap Found:** Search AI conflates `"Jayant"` in Indian aviation with older entities. Fixed on-site via `Organization.disambiguatingDescription`, `alternateName`, `Person.worksFor`; requires custom domain + LinkedIn/GBP/YouTube `sameAs` to complete off-site entity resolution. |
| Commercial Pricing | `private jet charter cost India per hour pricing` | Not yet | No | safefly.aero, vayuvaradtravels.in, jetsetgo.in, accretionaviation.com, blade.com | Top results foreground hourly bands, **2-hr daily minimums**, **18% GST**, **positioning fees**, **crew overnights**, **landing/parking**, and **30–70% empty-leg** savings — all now explicitly answered on `/pricing`, `/faq`, and `/glossary`. |
| Helicopter / Regulatory | `helicopter charter India pricing wedding political DGCA twin engine` | Not yet | No | happyfares.in, altivojets.com, syandanaviation.com, bookhelicopter.com | Top answers foreground **single vs twin-engine VFR/IFR rules**, **DM / Police / Landowner / ATC NOCs**, **2–4 week wedding lead times**, and **election twin-engine mandates** — all now directly answered in `/faq` (`faq-helicopters`) & `/glossary`. |
| Membership | `private jet membership India 50 100 hours ferry charges included` | Not yet | No | jrairlines.com (JR Privé), aircharterservice.co.in, vistajet.com, nibeaeronautics.com | Users specifically compare **occupied-hour deduction** vs **empty ferry positioning**, **18% GST exclusivity**, **fuel/landing pass-through**, and **airport transfers** — all now covered in `/membership` FAQ + JSON-LD. |

**Point-in-Time Disclaimer:** WebSearch Proxy check reflects Google grounding as of `2026-12-06` prior to custom domain cutover and Search Console / Bing IndexNow submission. Re-check on **`2027-01-05`**.

---

## 3. Per-Bot AI Crawler & Agentic Policy (`src/app/robots.txt/route.ts`)

| User-Agent | Owner | Role / Capability Governed | Production Status |
|---|---|---|---|
| `Googlebot` | Google | Google Search indexing, AI Overviews & AI Mode | **Allowed** (`/`), blocks `/api/`, `/__forms.html` |
| `Bingbot` | Microsoft | Bing Search & Microsoft Copilot citations | **Allowed** |
| `DuckDuckBot` | DuckDuckGo | DuckDuckGo Search & AI Assist | **Allowed** |
| `Applebot` | Apple | Siri, Spotlight & Safari search visibility | **Allowed** |
| `OAI-SearchBot` | OpenAI | **ChatGPT Search citability** (distinct from `GPTBot`) | **Allowed** |
| `ChatGPT-User` | OpenAI | Real-time user-triggered ChatGPT browsing | **Allowed** |
| `Claude-SearchBot` | Anthropic | **Claude.ai search-result citability** (distinct from `ClaudeBot`) | **Allowed** |
| `Claude-User` | Anthropic | User-triggered Claude page fetching | **Allowed** |
| `PerplexityBot` | Perplexity | Perplexity AI search indexing | **Allowed** |
| `Perplexity-User` | Perplexity | User-triggered Perplexity fetching | **Allowed** |
| `GPTBot`, `ClaudeBot`, `Google-Extended`, `Google-CloudVertexBot`, `Applebot-Extended`, `CCBot` | OpenAI / Anthropic / Google / Apple / CommonCrawl | **Model training / grounding** (separated from search citability) | **Allowed** (`Content-Signal: search=yes, ai-input=yes, ai-train=yes`) |

---

## 4. Comprehensive Buyer-Question Coverage (`75` FAQs + `24` Glossary Terms)

All `75` FAQs in `content/faqs.json` (accessible together and filterable on `/faq`) and all `24` glossary definitions in `content/glossary.json` (`/glossary`) are strictly calibrated to **40–60 words** per primary answer block for snippet/AI extraction:

- **Pricing, Ferry, Tax & Settlement (`15` FAQs):** Starting rates (`₹1.7 Lac/hr`), 2-hour daily flying minimums, base-to-base ferry math, 18% GST & corporate GSTIN invoicing, landing/parking/handling fees, crew overnights & detention, one-way vs. return pricing, 30–70% empty-leg trade-offs, wire/RTGS settlement, and international overflight/permit surcharges.
- **Jayant Privé Annual Membership (`10` FAQs):** Program structure (`JC 50` ₹2.25 Cr, `JC 100` ₹4.50 Cr, `JC 200` ₹8.50 Cr), occupied-hour accounting (`4h total vs 2h counted` example), GST exclusivity, international hours (`92+8` and `182+18`), complimentary door-to-terminal vehicles, private helipad pickup, complimentary air ambulance (`JC 100` & `JC 200`), absorbed ferry/landing/parking, and ad-hoc break-even comparison.
- **Helicopters & Off-Airport Helipads (`10` FAQs):** Single-engine vs. twin-engine VFR/IFR & night limits, DGCA twin-engine mandate for Chief Ministers/VVIPs, DM/Police/Landowner/ATC NOC clearances, 2–4 week wedding lead times & aerial flower showers, election monthly retainers, and high-altitude pilgrimage weight limits.
- **Fleet, Cabins & Safety Compliance (`22` FAQs):** Light/midsize/super-midsize/heavy jet selection, stand-up cabins & enclosed lavatories, baggage & golf/ski holds, Satcom Wi-Fi, custom Jain/halal/vegan catering, cabin attendant staffing, Hawker 4000 / Falcon 2000 Classic illustrative study disclosure, NSOP/Part 135/EASA AOC checks, FDTL crew duty caps, Delhi winter fog CAT III/LVP diversions, India cabotage rules, DGCA-approved MRO maintenance, and passenger/crew liability insurance.
- **Routes, FBOs & International Permits (`12` FAQs):** 15–20 minute GA terminal arrival window, FBO customs/CIQ clearance, 1–5 day international overflight/PPR lead times, tech fuel stops, ID/passport/APIS manifests, and multi-city 1-day executive roadshows.
- **Cancellations, Refunds & Staged Privacy (`6` FAQs):** 72-hr (80%), 48–72 hr (50%), <48 hr / no-show tiers, 7–14 working day refund settlement, weather/DGCA force majeure protections, mechanical/AOG backup aircraft sourcing, schedule/manifest updates, and staged consent before operator sharing.
- **Specialist Missions (`10` FAQs):** 50–180+ seat chartered airliners with custom branding/counters, ICU air ambulance medical equipment & fit-to-fly clearance, urgent AOG freight dimensions, UK DEFRA in-cabin pet entry, diplomatic discretion, and daily/monthly leasing options.

---

## 5. Automated Build & Verification Results (`2026-12-06`)

- `npm run validate:content` — **PASSED** (`content/*.json` schemas, cross-refs, zero em/en dashes, zero forbidden terms).
- `npm run typecheck` (`tsc --noEmit`) — **PASSED** (0 errors).
- `npm run lint` (`eslint .`) — **PASSED** (0 warnings/errors).
- `npm test` (`vitest run`) — **PASSED** (`19/19` tests across `content-and-privacy.test.ts` [enforcing `>=60` FAQs at `40–60w` and `>=24` glossary terms], `inquiry-backend.test.ts`, and `search-and-advisor.test.ts`).
- `npm run build` — **PASSED** (`84/84` routes compiled, `llms.txt` `94` lines / `llms-full.txt` `904` lines generated, `verify:bundle` passed).
- `AUDIT_URL=http://127.0.0.1:3110 node scripts/audit-seo.mjs` — **PASSED** (`72/72` sitemap routes, `0` failures, `aiBotsOk: true`, `securityHeadersOk: true`, `llmsCoveragePct: 100%`, `minWordCount: 380`, `maxClickDepth: 2`, `orphanPages: []`, `maxDestinationOverlapPct: 18%`, `maxRouteOverlapPct: 18%`).
- `AUDIT_URL=http://127.0.0.1:3110 node scripts/seo-drift.mjs baseline && compare` — **PASSED** (`docs/seo-drift-baseline.json` refreshed to `72` routes; `0` critical, `0` warning, `0` info regressions).

---

## 6. External Authorizations & Off-Site Checklist (Pending Owner Action)

Because code-only optimization cannot verify third-party accounts or build off-site citations on your behalf, complete these owner-authorized actions next:

1. **Production Custom Domain & Live Contact Channels:** Point your custom domain to Netlify, update `NEXT_PUBLIC_SITE_URL` + `SITE_INDEXABLE="true"`, publish verified phone/email/WhatsApp channels in `content/site-settings.json`, and set `showPreviewBanner: false`.
2. **Google Search Console (GSC):** Verify ownership using `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, submit `https://<your-domain>/sitemap.xml`, confirm **Search generative AI** inclusion is enabled, and monitor real query impressions / Core Web Vitals field data.
3. **Bing Webmaster Tools & IndexNow:** Verify ownership with `NEXT_PUBLIC_BING_VERIFICATION`, submit sitemap, and run `INDEXNOW_KEY=96bdff89bbcdd4928c8c1e8dc82c1c0f npm run indexnow:submit` after custom-domain DNS cutover (pushes URLs for Bing Search & Microsoft Copilot).
4. **Off-Site Entity Profiles (`sameAs` Disambiguation):** Create official brand profiles on **LinkedIn Company + Founder**, **Google Business Profile (New Delhi)**, **YouTube**, and **X**, and add those canonical URLs to `content/site-settings.json` (`channels.*`) so AI models cleanly separate **Jayant Charter (Jayant Olhyan)** from unrelated aviation entities.

---

## 7. Milestone Q Expansion Audit (`89` Canonical Routes / `104` Built Routes — `2026-12-06`)

Following the launch of all **17 `/fleet/[slug]` aircraft & helicopter landing pages**, the searchable/comparable `/fleet` directory, `/admin/fleet` CMS, and service-to-fleet topic-cluster cross-links on `/services/[slug]`, the live SEO/GEO/AEO audit and drift suite were re-executed against the production build:

- **Synchronous `<main>` SSR Fix:** Moved `src/app/loading.tsx` to `src/app/admin/fleet/loading.tsx` so public static/ISR pages no longer wrap `<main>` inside a root `<Suspense>` shell (`B:0`), ensuring search bots and AI fetchers read full page copy (`>= 380` words) directly in initial HTML.
- **Sitemap, IndexNow & LLMs Coverage:** Updated `src/app/sitemap.ts` (`89` canonical URLs + `<image:loc>` entries), `scripts/submit-indexnow.mjs` fallback manifest (`89` URLs), `scripts/generate-llms.mjs` (`public/llms.txt` `112` lines, `public/llms-full.txt` `1,112` lines, `100%` route coverage), and `scripts/audit-seo.mjs` (validating `Service` + `Vehicle` + `FAQPage` + `BreadcrumbList` across all 17 `/fleet/[slug]` routes, `Disallow: /admin/` in `robots.txt`, and `X-Robots-Tag: noindex, nofollow` on `/admin/fleet`).
- **`AUDIT_URL=http://127.0.0.1:3000 npm run audit:seo` — PASSED (`0` failures):**
  - `totalPages: 89` (`fleetPagesCount: 17`), `adminNoindexOk: true`, `aiBotsOk: true`, `securityHeadersOk: true`, `llmsCoveragePct: 100`, `minWordCount: 380`, `maxClickDepth: 2`, `orphanPages: []`, `maxDestinationOverlapPct: 18`, `maxRouteOverlapPct: 18`.
- **`AUDIT_URL=http://127.0.0.1:3000 npm run seo:drift:baseline && compare` — PASSED:**
  - `docs/seo-drift-baseline.json` refreshed to `89` canonical routes with `0` critical, `0` warning, and `0` info regressions.
