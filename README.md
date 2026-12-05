# Jayant Charter — Private Aviation Portfolio & Inquiry Platform

Founder-led private aviation web application for **Jayant Charter**, presenting private jets, group charters, and helicopters around custom itineraries with poster-first interactive 3D aircraft exploration and durable, Jayant-owned inquiry intake.

Built to **Portfolio Website PRD v1.1** (`25 November 2026`), the REA technical dissection in [docs/JESKO-REA-DISSECTION.md](./docs/JESKO-REA-DISSECTION.md), and the canonical [DESIGN.md](./DESIGN.md) — combining Jesko Jets' atmospheric opening cabin-window zoom-through, sky-to-cream scroll choreography, overhead X-ray blueprint wipe, and live 3D `Globe.gl` finale with our full multi-page architecture and interactive Digital Jets-inspired 3D aircraft showroom on `/aircraft`.

---

## Project Status & Milestone Checklist

- [x] **Milestone A — Repository, Design System & Content Foundations**
  - Next.js App Router (TypeScript strict), Tailwind CSS v4, shadcn/ui (Base UI), semantic CSS token system (`src/styles/tokens.css`), root `DESIGN.md`
  - Typed Zod content schemas (`src/content/schemas.ts`), build-time cross-reference/privacy validator (`npm run validate:content`), production bundle leakage scanner (`npm run verify:bundle`)
- [x] **Milestone B — 3D Asset Optimization & Poster-First Viewer**
  - All 5 aircraft GLBs optimized with `@gltf-transform/cli` into desktop (`0.70–1.39 MiB`, zero geometry loss on 3D lettering/hardware) and mobile (`0.61–1.24 MiB`) tiers
  - `Studio Small 09` HDR downsampled to `512×256` (`512 KB` raw / `319 KB` gzip)
  - Single-renderer `AircraftStudioViewer` with pinned `model-viewer` v4.1.0, camera presets, accessible HTML hotspots, race-safe configuration switching, 10s timeout fallback, WebGL context-loss recovery, mobile scroll safety, and reduced-motion support
- [x] **Milestone C — Public Portfolio & Expandable Templates**
  - Continuous 8-chapter homepage experience (`Arrival` → `The Approach` → `Choose the Journey` → `3D Hangar` → `Detail & Atmosphere` → `Process, Trust & Example Scenarios` → `FAQ & Inquiry` → `Closing Horizon`)
  - Dedicated pages: `/services/private-jets`, `/services/group-charter`, `/services/helicopters`, `/aircraft`, `/aircraft/hawker-4000`, `/aircraft/falcon-2000-classic`, `/about`, `/how-it-works`, `/inquire`, `/privacy`, `/terms`, custom `404`, dynamic `sitemap.xml` & `robots.txt`
  - Hidden-until-published expansion templates: `/case-studies`, `/case-studies/[slug]`, `/insights`, `/insights/[slug]`, `/destinations/[slug]`, `/charter/[slug]`
- [x] **Milestone D — Durable Inquiry Backend & Outbox**
  - `POST /api/inquiries` with Zod + `libphonenumber-js` international validation, sliding-window rate limiter, honeypot check, idempotency key + payload hash (`201`/`200`/`409`), internal duplicate flagging, atomic Drizzle/SQLite persistence (`inquiries`, `inquiry_events`, `delivery_jobs`), exponential retry outbox, PII redaction, and explicit onward-handoff consent guard
- [x] **Milestone E — Signature Scroll Choreography, Visual/A11y Audit & Release Gate**
  - Live desktop (`1440px`) and mobile (`390px`) reference audit of Jesko Jets and Digital Jets documented in [docs/REFERENCE-AUDIT.md](./docs/REFERENCE-AUDIT.md) and [docs/VISUAL-BOARD.md](./docs/VISUAL-BOARD.md)
  - Full REA reverse-engineering dissection of `https://jeskojets.com/` documented in [docs/JESKO-REA-DISSECTION.md](./docs/JESKO-REA-DISSECTION.md)
- [x] **Milestone F — REA-Faithful Jesko Multi-Page Rebuild & Digital Jets 3D Showroom**
  - **Photographic Cabin Window, Altimeter Preloader & Universal Aspect-Ratio Framing (`JeskoOpeningHero`, `FlightAltimeterRail`)**: Symmetric aviation altimeter intro climb (`0 → FL410`, once per session), real photographed dark espresso-suede cabin bulkhead & sculpted two-step bezel (`jesko-cabin-window-photo.webp`, feathered transparent glass cutout seamlessly extended into `#17120d` suede surround so phones `360×640`/`390×844`, portrait tablets `768×1024`, laptops `1280×720`/`1440×900`, and ultrawides `2560×1080` all frame the complete oval bezel without cropping), real photographed woven accordion-pleated cabin blind with interactive brushed-titanium handle (`jesko-window-shade-photo.webp`), mirror-tiled 48-second cloud drift, desktop mouse-parallax cabin depth, scroll-scrubbed zoom-through on mobile, tablet, and desktop, and a vertical flight-level progress rail (`FL450 → INTL`)
  - **Cloud Philosophy (`JeskoCloudPhilosophy`)**: Scroll-scrubbed word-highlight statement (`0.18 → 1.0`) and horizontal snap-scroll mobile pillar carousel / 2×2 tablet-desktop founder grid transitioning smoothly into warm cream (`#FFF8ED`)
  - **Live 3D Overhead Planform & X-Ray Scanline Blueprint Wipe (`JeskoPlanformBlueprint`)**: Pinned `320svh` desktop warm architectural stone-to-cream studio framing our real-time overhead 3D Hawker 4000 (`90deg 14deg`), hairline metric sheet (`21.08 m / 18.82 m / 6.02 m`), and dual opposing `clip-path` X-ray scanline wipe into a true alpha-transparent Swiss CAD blueprint (`Scroll wipe | 3D Exterior | Blueprint`), paired with a dedicated vertical nose-up Jesko-proportioned mobile/tablet spread
  - **Multi-Page Services Gateway, Synced Trust Accordion & Animated 404 (`HomeExperience`, `TrustEditorialSplit`, `NotFoundFlight`)**: GSAP curtain-revealed editorial links to `/services/private-jets`, `/services/group-charter`, `/services/helicopters`, flush counter-parallax accordion with inline mobile/tablet cabin imagery & desktop side split, IP-aware visitor local time clock (`/api/visitor-time` + `useLocalClock` in `lg+` header and desk strip), and Awwwards-inspired animated top-down aircraft `404` page
  - **Global 3D Globe Finale (`JeskoGlobalGlobe`)**: Feathered looping corridor wheel (`Delhi NCR`, `Mumbai`, `Rajasthan`, `Goa`, `London`, `Geneva`, `Singapore`, `Zurich`, `New York`, `Tokyo`) with live lat/lng telemetry and click-to-fly `Globe.gl` camera orientation over self-hosted Natural Earth polygons + animated gold flight arcs and cursor-following radial spotlight
  - **Global Magnetic Pill CTA, Sculpted Slide-Up Callback Drawer & Route Transitions (`CallbackDrawerProvider`, `ProgressiveInquiryForm`, `SiteHeader`, `PageTransition`)**: Dynamic `[data-nav-theme]` header with dual-layer roll links, IP-aware visitor local time clock (`/api/visitor-time` edge geo headers with live browser timezone fallback), magnetic floating pill (`power4.out` / `elastic.out`) with character-stagger + diagonal plane takeoff hover, and a seamless border-free slide-up `ProgressiveInquiryForm` drawer (`embedded` mode, warm elevated `.jc-field` paper inputs immune to OS dark-mode gray overrides, tactile pill selectors, flush hairline trip-details accordion, and unified `.jc-editorial-card` panels across `/inquire`, `/about`, `/aircraft/[slug]`, and `/services/[slug]`) wired to `POST /api/inquiries`
  - **Dedicated Digital Jets 3D Aircraft Showroom (`/aircraft`, `/aircraft/[slug]`)**: Full-bleed `AircraftStudioViewer` (*Twilight hangar*, *Daylight apron*, *Evening silhouette*, `In flight` / `Parked` / `Boarding`, Hawker 4000 & Falcon 2000 Classic), edge-to-edge Parked ↔ Boarding airstair comparison slider, and flush 4-panel macro CGI strip
  - **Intensive Mobile-Priority & 11-Aspect-Ratio Visual QA Pass**: Audited across 7 mobile viewports (`320×568` iPhone SE, `360×640`, `375×812`, `390×844`, `430×932`, `549×977` narrow split, `844×390` landscape) plus tablets, laptops, Full HD, and `2560×1080` ultrawide across all 13 routes at every scroll depth — replaced the snapping horizontal cloud-pillar strip with a clean vertical mobile stack inside `.jc-container` with high-contrast azure sky gradient (eliminating left-edge bleed and mid-word clipping), scaled `SiteHeader` logo and `/aircraft` model tabs cleanly down to `320px`, replaced mobile horizontal-scrolling specification tables on `/aircraft/[slug]` with stacked editorial cards, added compact mobile badges and 4:3 framing on `ConfigurationCompareSlider`, aligned mobile accordion imagery symmetrically (`pl-0`), separated the mobile 3D Globe from closing CTAs, scoped the floating callback pill cleanly to the Homepage while auto-hiding over inline mobile CTA/accordion/FAQ/Globe/Footer regions, and verified `0` mobile geometric defects (`0` overflow, `0` edge bleeds, `0` internal horizontal scroll traps, `0` pill overlaps)
  - Automated Vitest suite (`13/13` passing), 20-route / 7-viewport / 3D / Globe / Drawer / Mobile / Reduced-motion / E2E Playwright audit (`scripts/live-verify.mjs`, `0` console/page errors), 7-phone intensive mobile deep-scan (`0` unique findings across 13 routes), production bundle privacy scan (`npm run verify:bundle`), and repo-wide Hallmark `sloplint` (`0 FAIL, 0 REFLEX` across 51 files)
- [x] **Milestone G — Frontend Bug Audit, Global Aviation Services & Worldwide SEO/GEO Expansion**
  - **Bug Audit & Reliability Fixes (Frontend-Only)**:
    - Fixed `AircraftStudioViewer` false 10-second timeout when clicking camera presets or exterior hotspots (`activePresetIdRef` + already-loaded `src` guard)
    - Fixed `ProgressiveInquiryForm` orphaned multi-stop leg submission when switching back to `one-way`/`return`, timezone reset detection, error summary coverage, and consent `aria-describedby`
    - Added missing `--z-modal` token in `src/styles/tokens.css`, eliminated `JeskoPlanformBlueprint` ScrollTrigger teardown flicker on view-mode toggles, added keyboard `:focus-visible` ring on `ConfigurationCompareSlider`, fixed `CallbackDrawerProvider` dialog focus management, synced lazy `JeskoGlobalGlobe` selection on mount, and eliminated duplicate `| Jayant Charter` `<title>` tags
  - **18 Worldwide Charter Service Landing Pages (`/services`, `/services/[slug]`)**:
    - Expanded `content/services.json` from 3 to 18 global disciplines across Passenger & Executive (`private-jets`, `group-charter`, `helicopters`, `executive-roadshows`, `empty-legs`, `ultra-long-range`), Urgent & Mission-Critical (`air-ambulance`, `cargo-charter`, `diplomatic-government`, `emergency-evacuation`, `oil-gas-mining`, `acmi-wet-lease`), and Events, Lifestyle & Bespoke (`wedding-event-charter`, `sports-team-charter`, `music-entertainment-tours`, `pet-friendly-charter`, `yacht-resort-transfers`, `bespoke-anything-missions`), backed by interactive category/keyword filtering on `/services`
  - **18 Global Aviation Hubs & 16 Charter Corridors (`/destinations`, `/destinations/[slug]`, `/routes`, `/routes/[slug]`)**:
    - Authored `content/destinations.json` (18 global hubs across Europe, Middle East, North America, South Asia, Asia-Pacific, and Oceania with ICAO/IATA airport tables and regulatory notes) and `content/routes.json` (16 flagship international charter corridors with aircraft class pairings and operational notes)
  - **Global SEO / GEO & Zero-Backend Inquiry Center Integration**:
    - Centralized metadata & Schema.org JSON-LD helpers (`src/lib/seo.ts`: `Organization`, `WebSite`, `Service`, `Place`, `Product`, `CollectionPage`, `BreadcrumbList`), AI-crawler-friendly `robots.ts`, complete `sitemap.xml`, and `public/llms.txt`
    - Connected every service, hub, and corridor landing page directly into the existing Inquiry Center (`/inquire` + global `CallbackDrawerProvider`) via `InquiryTriggerButton` and `buildInquireHref` prefill (`service`, `topic`, `from`, `to`, `venue`, `passengers`) with zero backend modifications
- [x] **Milestone H — Official Brand Identity Kit, Logos, Monograms, Icons & Opening Animation Integration**
  - **Complete Brand Asset Suite (`public/brand/`, `BrandLogo`)**: Installed all primary (`primary-transparent`, `primary-dark`, `primary-white`, `primary-black`), horizontal (`website-horizontal`, `website-horizontal-dark`), `JC` monogram (`monogram-transparent`, `monogram-dark`, `monogram-white`), and icon assets (`favicon.ico`, `icon-16`–`icon-1080`, `apple-icon.png`, `approved-original.png`), plus regenerated OpenGraph social preview (`public/media/v1/og-default.jpg`) and dynamic PWA `manifest.ts`
  - **Midnight-Navy Opening Animation & Cabin-Window Monogram (`JeskoOpeningHero`, `ReplayIntroButton`)**: Integrated the `#101C2C` primary logo reveal synced with the `0 → FL410` altimeter climb (`jc_intro_seen`, reduced-motion safe, replayable via `Replay intro` in `SiteFooter`), opening into the sunlit oval cabin window featuring the official `JC` monogram
  - **Sitewide Surface-Aware Logo Integration**: Added theme-reactive horizontal crossfade logos in `SiteHeader` (`[data-nav-theme]` dark/light), mobile nav drawer, and `CallbackDrawerProvider`; `JC` monograms in `JeskoCloudPhilosophy`, `/inquire`, and `404`; and stacked primary lockups in `SiteFooter` and `/about`
- [x] **Milestone I — Full SEO, GEO & AI-Search Optimization Checklist**
  - **Technical SEO, AI Crawlers & Automated `llms.txt` / `llms-full.txt`**: Updated `src/app/robots.ts` (`force-dynamic`, explicitly allowing `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `anthropic-ai`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `CCBot` when `SITE_INDEXABLE="true"`), added `scripts/generate-llms.mjs` into `npm run build` (`100%` coverage of all 65 sitemap URLs), eliminated `useSearchParams()` Suspense SSR bailouts on `/services` and `/inquire`, and added `@layer base` `<noscript>` rules so all FAQ and Trust accordion content is readable with JavaScript disabled
  - **On-Page, Schema.org JSON-LD, E-E-A-T & AEO/GEO Calibration**: Centralized JSON-LD via `<JsonLd />` (`src/components/seo/JsonLd.tsx`), expanded `src/lib/seo.ts` (`Organization` + `LocalBusiness`, `WebSite SearchAction`, `FAQPage`, `HowTo`, `Article`, `DefinedTermSet`, `Service` + `Vehicle`, `Person`, `BreadcrumbList`), added `EditorialByline` attribution across guides, calibrated 100% of titles (`50–60` chars), meta descriptions (`140–160` chars), and FAQ/citable definitions (`40–60` words), added semantic comparison `<table>`s, and removed template overlap (`18%` max 5-gram similarity across hubs and corridors, `0` orphan pages, `minWordCount: 309`)
  - **Private Aviation Glossary (`/glossary`), Local Hub Signals & Env-Gated GA4**: Authored 18 plain-language glossary definitions (`content/glossary.json`), enriched all 18 destination hubs (`localNeighbourhoods`, `localInsights`, official civil aviation links, hub FAQs) and 16 corridors (`sectorBrief`, `seasonalAndRoutingNotes`, `planningChecklist`, route FAQs), added `/inquire` desk contact/map scaffold, and wired PII-free `GoogleAnalytics` + GSC/Bing verification env hooks
  - **Automated Verification & Checklist Ledger**: Added `npm run audit:seo` (`scripts/audit-seo.mjs` passing all 65 sitemap pages, AI bots, no-JS SSR, schemas, and uniqueness thresholds) plus [docs/SEO-GEO-AEO-CHECKLIST-STATUS.md](./docs/SEO-GEO-AEO-CHECKLIST-STATUS.md) tracking all 10 categories and post-launch operational SOPs
- [x] **Milestone J — Future-Proof Netlify Brochure Architecture, 2026 Schema.org Upgrade, IndexNow & SEO Drift Monitoring**
  - **Netlify Runtime v5 Resilience & Salesperson Lead Capture (`netlify.toml`, `public/__forms.html`)**: Added schema-validated `netlify.toml` (`NODE_VERSION = "22"`, `NETLIFY_NEXT_SKEW_PROTECTION = "true"`, deploy-preview `SITE_INDEXABLE = "false"`, 1-year immutable asset caching, UTF-8 headers on `llms*.txt`, `noindex` on `/__forms.html`), serverless `/tmp` SQLite fallback in `src/server/db/client.ts` (preventing `EROFS`), and automatic Netlify Forms mirroring + `503` failover in `ProgressiveInquiryForm.tsx` alongside mobile header 1-tap `Inquire` drawer access
  - **2026 Schema.org Entities, Image Sitemap & Bing/Copilot IndexNow**: Replaced deprecated `HowTo` with `WebPage` + `ItemList` on `/how-it-works`, added `AboutPage`+`ProfilePage` (`/about`), `ContactPage` (`/inquire`), `SpeakableSpecification` (`data-speakable`), 5-decimal `GeoCoordinates`, structured `ImageObject` metadata, modern `<image:loc>` XML sitemap (`src/app/sitemap.ts`), `/indexnow-key.txt` + `npm run indexnow:submit` (`scripts/submit-indexnow.mjs`), and production-origin links in `llms.txt`
  - **Core Web Vitals Image Polish & Automated Drift Gate**: Fixed hero LCP `fetchPriority="high"` contention (`JeskoOpeningHero`, `BrandLogo`), added `decoding="async"` + explicit dimensions across renders, upgraded `scripts/audit-seo.mjs` (HSTS/security headers, semantic landmarks, deprecated-schema guard, `<image:loc>` check), and added `npm run seo:drift:baseline` / `seo:drift:compare` (`scripts/seo-drift.mjs`, [docs/seo-drift-baseline.json](./docs/seo-drift-baseline.json)) documented in [docs/SEO-NETLIFY-ARCHITECTURE.md](./docs/SEO-NETLIFY-ARCHITECTURE.md)
- [x] **Milestone K — Hero GPU Compositor Glitch Fix & Lighthouse 90+ Optimization (Mobile & Desktop)**
  - **Hero GPU Compositor & Cloud Marquee Fix (`JeskoOpeningHero`, `JeskoCloudPhilosophy`, `globals.css`)**: Replaced the oversized `150vmax` `box-shadow` surround on `.jc-window-cover-stage` with a lightweight 3×3 flex `#17120d` matte-bar layout, eliminating Chromium/Skia GPU tile eviction artifacts (stray corner blocks and window notches); replaced the `400%`-wide screen-blended cloud strip with two `100%`-wide horizontally seamless tiles (`.jc-cloud-tile-a` / `.jc-cloud-tile-b`), removing the vertical sky seam; defaulted `usePinnedZoom` on SSR and scoped the altimeter preloader overlay to manual `Replay intro` so the cabin window paints immediately
  - **Bundle, Font, Image & Hydration Optimization**: Converted `HomeExperience` into a Server Component (`InquiryTriggerButton`), added `experimental.inlineCss: true` in `next.config.ts`, generated responsive AVIF/WebP brand & media assets (`src/components/media/MediaPicture.tsx`, `BrandLogo.tsx`), self-hosted an instanced `Archivo` (`wdth=122, wght=500`, `37 KB`) font via `next/font/local` and trimmed `Cinzel` to weight `600`, switched the initial hero shade lift to CSS keyframes (`.jc-shade-lift`), and deferred `gsap`, `ScrollTrigger`, `lenis`, `ProgressiveInquiryForm`, `MobileNavSheet`, `world-atlas`/`topojson-client`, and `model-viewer.min.js` until interaction or viewport entry
  - **Accessibility (`100`) & Production Crawlability (`100`)**: Updated `--jc-muted` (`#635b57`) and removed low-opacity scroll-reveal wrappers on service captions (`HomeExperience`), and updated `isSiteIndexable()` / `next.config.ts` / `netlify.toml` so production defaults to indexable while `deploy-preview` and `branch-deploy` stay `noindex`
  - **Verified Lighthouse Scores (Local Production `next start`, Mobile & Desktop)**: `/` Mobile (`91` Perf / `100` A11y / `100` BP / `100` SEO), `/` Desktop (`99` Perf / `100` A11y / `100` BP / `100` SEO), `/aircraft` Mobile (`94` Perf / `100` A11y / `100` BP / `100` SEO), `/aircraft` Desktop (`100` Perf / `100` A11y / `100` BP / `100` SEO), `/services` Mobile (`100` Perf / `100` A11y / `100` BP / `100` SEO)
- [x] **Milestone L — Complete Charter Catalog, Membership, Pricing, Options, Safety, FAQs & Legal Pages**
  - **Structured Charter Catalog & Expanded FAQs (`content/charter-catalog.json`, `content/faqs.json`, `content/services.json`)**: Added 4 operational benchmarks (`500+` cities, `30+` aircraft options, `24/7` charter desk, `1,000+` safe flight hours), 6 filterable aircraft categories (Twin-engine Helicopters, Light Jets, Midsize Jets, Super Midsize Jets, Large Jets, Chartered Airliners), 4 DGCA/MRO safety standards, 5 charter arrangement models, 4 mission profiles (Political flying, Corporate travel, Special occasions, Emergencies), hourly pricing starting from `₹1.7 Lac/hr` with 18% GST & ferry/handling disclosures, **Jayant Privé** annual flying memberships (`JC 50`, `JC 100`, `JC 200`), 3-tier charter cancellation policy, 4 charter departments, and 22 categorized charter FAQs (excluding Air Taxi services)
  - **Seven New Theme-Native Pages & Interactive Modules (`src/features/charter/*`)**: Launched `/fleet` (`FleetCategoryExplorer`), `/options` (`WhoWeFlyTabs`), `/pricing`, `/membership` (9-row comparison matrix & international extension), `/faq` (`FaqDirectoryClient`), `/cancellation`, and `/contact` using existing `--jc-*` palette tokens, typography, and shadcn Base UI primitives
  - **Homepage, Inquiry Form, Navigation & SEO/LLMs Integration**: Added aircraft categories, travel options, pricing, and membership sections to `/`, added optional aircraft category & value-added service chips (`Airport Pickup`, `Hotel Drop-off`, `Ground Transfers`, `In-flight Catering`, `Wi-Fi & Entertainment`, `Concierge`, `Flower Showers`) to `ProgressiveInquiryForm.tsx`, expanded `/about`, `/inquire`, `/privacy`, `/terms`, `SiteHeader`, `MobileNavSheet`, `SiteFooter`, `sitemap.ts`, `next.config.ts` redirects, and `scripts/generate-llms.mjs` (`72` sitemap URLs passing `npm run audit:seo`)
- [x] **Milestone M — Curated Workspace SEO Skill Suite (`AgriciDaniel/claude-seo` `v2.7.1`) & Budget Hygiene**
  - **Workspace-Scoped Skills (`.agents/skills/`)**: Installed `claude-seo` `v2.7.1` directly into the repository's `.agents/skills/` directory (without disturbing global machine skill folders) and pruned all 18 skills unused by Jayant Charter (`seo-shopify`, `seo-ecommerce`, `seo-posthog`, `seo-matomo`, `seo-hreflang`, `seo-maps`, `seo-ahrefs`, `seo-dataforseo`, `seo-firecrawl`, `seo-profound`, `seo-seranking`, `seo-image-gen`, `seo-competitor-pages`, `seo-backlinks`, `seo-plan`, `seo-cluster`, `seo-content-brief`, `seo-flow`)
  - **17 Active Project-Relevant SEO Skills Retained**: `seo`, `seo-agentic`, `seo-audit`, `seo-bing`, `seo-content`, `seo-drift`, `seo-geo`, `seo-google`, `seo-images`, `seo-local`, `seo-page`, `seo-programmatic`, `seo-schema`, `seo-sitemap`, `seo-sxo`, `seo-technical`, `seo-unlighthouse`, plus shared runtime assets under `.agents/skills/seo/` and ESLint/TypeScript exclusions in `eslint.config.mjs` and `tsconfig.json`
  - **Project Customization Exclusions (`.agents/plugins.json`, `.agents/skills.json`)**: Excluded 10 unrelated global plugins (keeping `ponytail`, `netlify`, `chrome-devtools-plugin`, `modern-web-guidance-plugin`, and `nateherk-design`) and 42 unrelated global skills (video/OrionEdits/HyperFrames/Cardboard and unused SEO tools) so customization usage stays comfortably within Antigravity's 20,000-token budget without evicting `ponytail` or active web/SEO skills
- [x] **Milestone N — Hybrid Vector Search & Sandboxed Charter Advisor (`⌘K`)**
  - **Hybrid Semantic Vector + BM25 Search Index (`src/server/search-index.ts`, `/api/search`)**: Built an in-memory 256-dimensional semantic vector index (unigrams, bigrams, character trigrams, and a 36-cluster Aviation Semantic Concept Matrix) fused with BM25 lexical scoring across all 22 FAQs, 18 services, 6 fleet categories, 4 safety standards, 2 3D aircraft, 18 hubs, 16 corridors, 18 glossary terms, 5 travel options, pricing, Jayant Privé (`JC 50 / 100 / 200`), and legal/cancellation policies — with optional Gemini `text-embedding-004` upgrade (`GEMINI_API_KEY`) and automatic local fallback
  - **Strictly Sandboxed Charter Advisor (`src/server/charter-advisor.ts`, `/api/advisor`)**: Implemented a guided *"Help me decide"* aircraft/program recommender and catalog-grounded Q&A assistant (optional `gemini-2.5-flash` grounded synthesis with zero-config deterministic fallback) enforced by hard PII, Air Taxi exclusion, and prompt-injection/off-topic guardrails plus 1-click prefill into `CallbackDrawerProvider`
  - **Header Search & Advisor Modal (`CharterSearchAdvisorModal.tsx`, `SiteHeader.tsx`, `MobileNavSheet.tsx`)**: Added a theme-aware top-right `Search` button (`⌘K`) beside `Request a callback` (plus mobile icon trigger and drawer button), dynamically lazy-loaded (`ssr: false`) to preserve initial bundle size, tested end-to-end in `tests/search-and-advisor.test.ts` (`19/19` passing)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) + React 19 + TypeScript (`strict`) |
| Styling & Primitives | Tailwind CSS v4 + CSS custom properties + shadcn/ui (`@base-ui/react`) + `lucide-react` |
| Typography | `Cinzel` (`600`, sculpted brand crest) + self-hosted instanced `Archivo` (`wdth: 122, wght: 500`, `src/app/fonts/archivo-expanded-500.woff2`) + `Plus Jakarta Sans` (body, UI, `tabular-nums`) via `next/font` |
| Motion & Scroll | GSAP + ScrollTrigger + Lenis (desktop fine-pointer only; auto-disabled under reduced motion) + GPU-composited CSS transitions |
| Interactive 3D & Globe | Self-hosted pinned Google `model-viewer` v4.1.0 (Apache-2.0) + `meshopt_decoder.js` (MIT) + `globe.gl` + `world-atlas` + `topojson-client` |
| Forms & Validation | `react-hook-form` + `zod` + `libphonenumber-js` |
| Durable Storage | Drizzle ORM + SQLite (`better-sqlite3`, WAL mode; Postgres-ready adapter seam) |
| Testing | Vitest + Playwright visual/a11y verification |

---

## Local Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template (optional; sensible local defaults work out of the box)
cp .env.example .env.local

# 3. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification & Utility Scripts

```bash
npm run typecheck         # TypeScript strict check (tsc --noEmit)
npm run lint              # ESLint check
npm test                  # Vitest backend, idempotency, handoff & SEO/content tests
npm run validate:content  # Validate content/*.json schemas, cross-refs & zero-leak rules
npm run generate:llms     # Regenerate public/llms.txt and public/llms-full.txt from content/
npm run audit:seo         # Full-site SEO, GEO, AEO, schema, AI-bot, header & overlap audit against running server
npm run seo:drift:baseline # Capture SEO snapshot across all sitemap URLs into docs/seo-drift-baseline.json
npm run seo:drift:compare # Detect CRITICAL/WARNING SEO regressions against docs/seo-drift-baseline.json
npm run indexnow:submit   # Push all canonical URLs to Bing/Copilot/Yandex IndexNow API (requires INDEXNOW_KEY)
npm run build             # Full pipeline: validate:content -> generate:llms -> next build -> verify:bundle
npm run optimize:assets   # Regenerate optimized desktop/mobile GLBs & WebP renders from source kits
```

---

## Configuration & Publishing Content

- **Site Settings & Feature Flags:** Edit `content/site-settings.json` to configure the public brand name, legal entity notice, verified contact channels, staffed response hours, and independent rollback flags (`enableLive3D`, `enableIntake`, `enableSmoothScroll`, `showPreviewBanner`).
- **Publishing Approved Case Studies or New Aircraft:** Add validated JSON records under `content/` (see [docs/OPERATIONS.md](./docs/OPERATIONS.md)). Empty collections stay hidden from navigation, homepage, and `sitemap.xml` until approved `status: "published"` records exist.
- **Asset Licensing, Reference Audit, Netlify SEO/GEO/AEO Architecture & Performance Profile:** See [docs/SEO-NETLIFY-ARCHITECTURE.md](./docs/SEO-NETLIFY-ARCHITECTURE.md), [docs/REFERENCE-AUDIT.md](./docs/REFERENCE-AUDIT.md), [docs/VISUAL-BOARD.md](./docs/VISUAL-BOARD.md), [docs/ASSET-LICENSES.md](./docs/ASSET-LICENSES.md), [docs/PERFORMANCE-PROFILE.md](./docs/PERFORMANCE-PROFILE.md), [docs/ACCEPTANCE-MATRIX.md](./docs/ACCEPTANCE-MATRIX.md), and [docs/SEO-GEO-AEO-CHECKLIST-STATUS.md](./docs/SEO-GEO-AEO-CHECKLIST-STATUS.md).

---

## Pre-Launch Owner Checklist (Before Live Public Traffic)

1. Confirm final legal entity name and jurisdiction notice (`content/site-settings.json`, `/privacy`, `/terms`).
2. Supply verified live receiving channel (`OWNER_NOTIFICATION_WEBHOOK_URL` / email / WhatsApp) and set `showPreviewBanner: false`.
3. Set `NEXT_PUBLIC_SITE_URL` and `SITE_INDEXABLE="true"` in production environment variables.
4. Optionally add real founder portrait/biography (`/about`) and approved anonymized case studies (`content/case-studies.json`).
