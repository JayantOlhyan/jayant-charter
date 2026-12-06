# Jayant Charter — 12-Checklist Agency QA Audit & Implementation Plan

**Audit Date:** 6 December 2026  
**Source Standard:** `Website_Client_Checklists` (`01_SEO_Checklist.pdf` through `12_Accessibility_Checklist.pdf` — **312 total checks**)  
**Codebase Baseline:** Next.js 15 App Router + React 19 + TypeScript strict + Tailwind CSS v4 + shadcn/ui (`@base-ui/react`) + Drizzle/SQLite + Netlify Runtime v5

---

## 1. Executive Summary Across All 12 Checklists

| # | Checklist | Total | Done in Code | Completed Now (Milestone P) | Remaining (Code / Architecture) | Remaining (Launch / Ops / Human QA) | N/A by Scope |
|---|---|---:|---:|---:|---:|---:|---:|
| 01 | **SEO** (`01_SEO_Checklist.pdf`) | 32 | 21 | 1 (`SEO-05` 500/404 title) | 0 | 8 (GSC, Bing, live crawl, backlinks) | 2 (`SEO-22` hreflang, `SEO-23` ecommerce) |
| 02 | **GEO & AI Search** (`02_GEO_and_AI_Search_Checklist.pdf`) | 28 | 15 | 0 | 0 | 13 (live WAF, fixed prompt panel, experiments) | 0 |
| 03 | **Front-End** (`03_Front_End_Checklist.pdf`) | 24 | 15 | 6 (`FE-03`, `FE-04`, `FE-09`, `FE-10`, `FE-11`, `FE-16`) | 0 | 2 (`FE-13` physical devices, `FE-15` real touch/rotation) | 1 (`FE-22` role/session UI) |
| 04 | **Design** (`04_Design_Checklist.pdf`) | 20 | 18 | 1 (`DES-17` error summary focus) | 0 | 1 (`DES-20` client sign-off) | 0 |
| 05 | **Back-End** (`05_Back_End_Checklist.pdf`) | 28 | 12 | 0 | 7 (Postgres, migrations, retention, webhooks) | 3 (live webhook, restore drill, handover) | 6 (auth/RBAC/multi-tenant/uploads) |
| 06 | **Website Launch** (`06_Website_Launch_Checklist.pdf`) | 28 | 6 | 0 | 1 (`LAN-18` CMP/consent wiring) | 21 (DNS, TLS, live smoke, Go/No-Go, handover) | 0 |
| 07 | **Cybersecurity** (`07_Cybersecurity_Checklist.pdf`) | 28 | 10 | 0 | 5 (CSP nonces, vuln triage, distributed abuse, docs) | 7 (prod authorization, tabletop, retests) | 6 (MFA/sessions/RBAC/CSRF/uploads) |
| 08 | **Performance** (`08_Performance_Checklist.pdf`) | 24 | 15 | 0 | 1 (`PERF-24` CI budget alerts) | 8 (field CrUX/PSI, CDN timing, k6 load) | 0 |
| 09 | **Analytics & Conversion** (`09_Analytics_and_Conversion_Tracking_Checklist.pdf`) | 24 | 6 | 0 | 5 (CMP consent mode, GA4 dedup, data dictionary) | 10 (GA4 admin, CRM reconciliation, alerts) | 3 (`ANA-07/08/10` bookings/purchases/x-domain) |
| 10 | **Social Growth** (`10_Social_Growth_Checklist.pdf`) | 24 | 1 (`SOC-14` OG/Twitter) | 0 | 0 | 19 (profiles, pillars, cadence, UTM) | 4 (`SOC-21..24` paid ads unless contracted) |
| 11 | **Maintenance** (`11_Maintenance_Checklist.pdf`) | 24 | 3 | 0 | 1 (`MNT-11/17` automated DB backup) | 20 (SLA, uptime monitor, cadence, drills) | 0 |
| 12 | **Accessibility** (`12_Accessibility_Checklist.pdf`) | 28 | 17 | 5 (`A11Y-04`, `A11Y-06`, `A11Y-07`, `A11Y-08`, `A11Y-10/11/21`) | 0 | 3 (`A11Y-01/15/27/28` NVDA/VoiceOver/200% zoom) | 3 (`A11Y-19/20/25` AV/live/auth) |
| **Total** | **All 12 Checklists** | **312** | **139** | **13** | **20** | **115** | **25** |

---

## 2. Detailed Status by Checklist (What Is Done vs. Remaining)

### 01. SEO Checklist (`01_SEO_Checklist.pdf` — 32 checks)
- **Done in Codebase:**
  - `SEO-01`..`SEO-04`: Complete URL inventory across 72+ routes (`content/*.json`), intent separation (services vs hubs vs corridors vs glossary vs commercial hubs), max depth `2`, `0` orphan pages, clean hyphenated slugs enforced by Zod.
  - `SEO-05`..`SEO-11`: `src/app/not-found.tsx` (with `title`, `description`, `noindex` metadata added in Milestone P), `src/app/error.tsx` & `src/app/global-error.tsx` (HTTP 500 boundaries), `src/app/robots.txt/route.ts`, `src/app/sitemap.ts` (including `<image:loc>`), `buildPageMetadata` canonicals (`src/lib/seo.ts`), permanent redirects in `next.config.ts`.
  - `SEO-13`..`SEO-19`: Distinct 50–60 char `<title>`s, 140–160 char `<meta description>`s, single `<h1>`, logical heading hierarchy, `<20%` pairwise 5-gram overlap, JSON-LD via `<JsonLd />`, full SSR HTML + `<noscript>` readability (`npm run audit:seo` & Playwright verified).
  - `SEO-21`: `LocalBusiness` JSON-LD (`Delhi NCR`, `28.55616, 77.10028`) and `/inquire` + `/contact` desk readiness.
- **N/A by Scope:** `SEO-22` (multilingual hreflang — single English global site), `SEO-23` (ecommerce product facets).
- **Remaining (Launch & Post-Launch):**
  - `SEO-12` (P0): Verify any legacy URL redirect map if migrating an older domain.
  - `SEO-24`, `SEO-25`, `SEO-26`, `SEO-27`, `SEO-28`, `SEO-29`, `SEO-30`, `SEO-31`, `SEO-32` (P1/P2): Live GSC & Bing Webmaster Tools property verification, IndexNow submission (`npm run indexnow:submit`), live Screaming Frog crawl, CRM-to-organic lead reconciliation, external listing audit (`Justdial`, `IndiaMART`, aviation directories), and post-launch visibility monitoring.

### 02. GEO & AI Search Checklist (`02_GEO_and_AI_Search_Checklist.pdf` — 28 checks)
- **Done in Codebase:**
  - `GEO-01`..`GEO-03`, `GEO-05`..`GEO-11`, `GEO-13`..`GEO-15`, `GEO-25`..`GEO-27`: Canonical brand/founder entity record (`content/site-settings.json`, `/about`, `Organization.disambiguatingDescription`), 75 buyer FAQs (`40–60` words each), 24 glossary definitions, primary regulatory links (DGCA, ICAO, FAA, EASA, UK CAA, etc.), per-bot `robots.txt` + `Content-Signal`, `llms.txt` & `llms-full.txt` (`scripts/generate-llms.mjs`), `FAQPage` 1:1 parity with visible DOM.
  - `GEO-12` (P0): Draft/private routes (`/case-studies`, `/insights` when empty) return `404`; `scripts/verify-bundle.mjs` blocks private content or partner leakage.
- **Remaining (Launch & Ops):**
  - `GEO-04`, `GEO-11` (live WAF), `GEO-16`..`GEO-24`, `GEO-28`: Live Cloudflare/Netlify bot curl checks (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `OAI-SearchBot`), Bing AI Performance review, fixed prompt panel baseline across ChatGPT/Perplexity/Gemini/Copilot, referral tracking under consent rules, and optional `llms.txt`/answer-format experiments.

### 03. Front-End Checklist (`03_Front_End_Checklist.pdf` — 24 checks)
- **Done in Codebase (including Milestone P):**
  - `FE-01`, `FE-02`, `FE-05`..`FE-08`, `FE-12`, `FE-14`, `FE-17`..`FE-21`, `FE-23`, `FE-24`: Deep-link SSR routing, Zod + `libphonenumber-js` form validation, end-to-end SQLite + Netlify Forms failover submission, idempotent `submissionKey` duplicate prevention, monotonic request guard in `AircraftStudioViewer`, 7-viewport responsive audits (`320px`–`2560px`), AVIF/WebP fallback via `MediaPicture`, zero browser source maps (`productionBrowserSourceMaps: false`), `Skew Protection` (`NETLIFY_NEXT_SKEW_PROTECTION = "true"`), runbooks (`docs/OPERATIONS.md`, `README.md`).
  - **Completed in Milestone P:**
    - `FE-03`: Added `src/app/error.tsx`, `src/app/global-error.tsx`, and explicit `metadata` (`title`, `description`, `noindex`) on `src/app/not-found.tsx`.
    - `FE-04`: Added route-change focus reset (`PageTransition.tsx` -> `#main-content`).
    - `FE-09`: Added `src/app/loading.tsx` route loading boundary.
    - `FE-10` & `FE-11`: Added offline detection (`navigator.onLine`), `AbortController` request timeouts (12s search, 15s inquiry/advisor, 8s Netlify backup), and visible retry banners in `CharterSearchAdvisorModal.tsx` and `ProgressiveInquiryForm.tsx`.
    - `FE-16`: Added `src/lib/use-modal-focus.ts` (`inert` background landmarks + `Tab` focus trap + `Escape` + focus restoration) across `CallbackDrawerProvider` and portaled `CharterSearchAdvisorModal`.
- **N/A by Scope:** `FE-22` (authenticated role/session switching — public inquiry site).
- **Remaining (Manual / Hardware QA):**
  - `FE-13` & `FE-15` (P1): Execute physical hardware test matrix (real iPhone Safari, Android Chrome, orientation lock/rotation, on-screen keyboard overlap on forms).

### 04. Design Checklist (`04_Design_Checklist.pdf` — 20 checks)
- **Done in Codebase (including Milestone P):**
  - `DES-01`..`DES-19`: Canonical `DESIGN.md` + `src/styles/tokens.css`, typography (`Archivo` expanded, `Cinzel`, `Plus Jakarta Sans`), semantic surfaces, focus rings, reduced-motion fallbacks, mobile-first breakpoints, asset license register (`docs/ASSET-LICENSES.md`), honest trust signals without fabricated stats, paired screenshot verification (`docs/VISUAL-BOARD.md`).
  - **Completed in Milestone P:** `DES-17` — error summary focus management + complete `aria-describedby` links in `ProgressiveInquiryForm.tsx`.
- **Remaining (Sign-Off):**
  - `DES-20` (P1): Final stakeholder design approval / sign-off log upon channel activation.

### 05. Back-End Checklist (`05_Back_End_Checklist.pdf` — 28 checks)
- **Done in Codebase:**
  - `BE-02`, `BE-03`, `BE-09` (SQLite schema), `BE-10`, `BE-11`, `BE-17` (outbound timeout), `BE-22`, `BE-23` (`/api/health`), `BE-25`, `BE-26`: Strict Zod validation + 16 KB body cap, safe error JSON without stack leakage, atomic Drizzle SQLite transaction (`inquiries` + `inquiry_events` + `delivery_jobs`), idempotency key + SHA-256 hash (`200`/`201`/`409`), PII redaction (`src/server/redaction.ts`), `13/13` inquiry backend tests (`tests/inquiry-backend.test.ts`).
- **N/A by Scope:** `BE-04` (public list pagination), `BE-05`..`BE-08` (end-user login/RBAC/multi-tenant auth), `BE-21` (file upload storage).
- **Remaining (Major Architecture / Infrastructure):**
  - `BE-01` (P1): Document formal API contract (OpenAPI/JSON Schema for `/api/inquiries`, `/api/search`, `/api/advisor`, `/api/health`, `/api/visitor-time`).
  - `BE-09`, `BE-12`, `BE-13`, `BE-14`, `BE-15`, `BE-24`, `BE-28` (P0/P1): **Migrate from ephemeral Netlify `/tmp` SQLite to managed Postgres** (Netlify DB / Neon via Drizzle Postgres driver) with versioned migrations, `EXPLAIN` query review, automated daily snapshots + isolated restore drill, and scheduled retention/deletion cron.
  - `BE-16`, `BE-18`, `BE-19`, `BE-20`, `BE-27` (P0/P1): Live HMAC webhook endpoint (`OWNER_NOTIFICATION_WEBHOOK_URL`), bounce/delivery testing, dead-letter queue visibility, and operator handover.

### 06. Website Launch Checklist (`06_Website_Launch_Checklist.pdf` — 28 checks)
- **Done in Codebase:**
  - `LAN-11`, `LAN-12`, `LAN-13`, `LAN-19` (draft policies published), `LAN-22` (feature flag rollback switches in `content/site-settings.json` + `docs/OPERATIONS.md`), `LAN-24` (smoke scripts).
- **Remaining (Launch Cutover Gate — mostly P0):**
  - `LAN-18` (P0 — Code): Implement real Consent Management Platform (CMP) / Consent Mode v2 behavior before production GA4 is enabled.
  - `LAN-01`..`LAN-10`, `LAN-14`..`LAN-17`, `LAN-20`, `LAN-21`, `LAN-23`, `LAN-25`..`LAN-28`: Freeze release scope, populate real contact channels (`email`, `phone`, `whatsappUrl`, `streetAddress`, `postalCode`) & final legal entity in `content/site-settings.json` (`showPreviewBanner: false`), registrar/DNS/TLS cutover, production smoke tests + real CRM/webhook verification, uptime monitor alert drill, backup checkpoint, Go/No-Go sign-off, and client handover/training.

### 07. Cybersecurity Checklist (`07_Cybersecurity_Checklist.pdf` — 28 checks)
- **Done in Codebase:**
  - `CYB-09`, `CYB-13`, `CYB-14` (baseline CSP + headers), `CYB-16` (`no-store` on `/api/*` & `/__forms.html`), `CYB-17`, `CYB-20`, `CYB-21` (in-memory rate limit), `CYB-22` (no client secrets): Parameterized Drizzle queries, HSTS preload, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, PII redaction, bundle scanner.
- **N/A by Scope:** `CYB-05`..`CYB-08`, `CYB-10`, `CYB-12` (user auth, cookies/sessions, CSRF cookies, file uploads).
- **Remaining (Code Hardening + Ops):**
  - `CYB-14` (P1 — Code): Tighten Content-Security-Policy in `next.config.ts` (move toward nonce-based / `strict-dynamic` scripts instead of `'unsafe-inline' 'unsafe-eval'` once verified with Next 15 & `model-viewer`).
  - `CYB-18` (P1 — Code/Ops): Run `npm audit` / dependency triage against CISA KEV and configure Dependabot/Renovate.
  - `CYB-21` (P1 — Code): Replace in-memory `src/server/rate-limit.ts` with a persistent/distributed store (Redis / Upstash / Netlify Edge rate limiting) so serverless cold starts cannot bypass rate limits.
  - `CYB-01`..`CYB-04`, `CYB-11`, `CYB-15`, `CYB-19`, `CYB-23`..`CYB-28`: Formal asset inventory, trust-boundary data-flow diagram, OWASP ASVS 5.0.0 mapping, SSRF/egress review (Gemini & webhook endpoints), incident tabletop, and authorized production verification.

### 08. Performance Checklist (`08_Performance_Checklist.pdf` — 24 checks)
- **Done in Codebase:**
  - `PERF-01`..`PERF-03`, `PERF-06`..`PERF-15`, `PERF-19`, `PERF-20`: Self-hosted `Archivo` (`37 KB`), responsive AVIF/WebP (`MediaPicture`), GLB desktop/mobile tiers (`0.61–1.39 MiB`), lazy-loaded `Globe.gl` + `model-viewer` + GSAP/Lenis, `experimental.inlineCss: true`, `1-year immutable` CDN cache headers, verified Lighthouse Mobile `91–100` & Desktop `99–100` locally.
- **Remaining (Field Validation & Load Testing):**
  - `PERF-24` (P1 — Code/CI): Add automated CI Lighthouse/bundle-size regression budget check + alert.
  - `PERF-04`, `PERF-05`, `PERF-16`..`PERF-18`, `PERF-21`..`PERF-23`: Live CrUX / PageSpeed Insights field CWV (`>= 90%` Good URLs), CDN/origin latency across India/EU/US regions, Postgres `EXPLAIN` query plans, real lower-end mobile throttled 3G/4G testing, and `k6` load testing on `/api/inquiries` & `/api/search`.

### 09. Analytics & Conversion Tracking Checklist (`09_Analytics_and_Conversion_Tracking_Checklist.pdf` — 24 checks)
- **Done in Codebase:**
  - `ANA-03`, `ANA-06` (triggers only on `200`/`201` inquiry acceptance), `ANA-12` (`AttributionTracker` UTM + `ref` capture), `ANA-15` (PII-free `SafeAnalyticsEvent`), `ANA-16` (env-gated GA4 measurement ID): `src/lib/analytics.ts`, `src/components/analytics/GoogleAnalytics.tsx`, `src/features/inquiry/attribution.ts`.
- **N/A by Scope:** `ANA-07` (online bookings), `ANA-08` (ecommerce purchases), `ANA-10` (multi-domain linker).
- **Remaining (Major Pre-Launch Workstream):**
  - `ANA-13` & `ANA-14` (P0 — Code): **Build a lightweight Cookie/Analytics Consent Banner + Google Consent Mode v2 integration** (`default: denied` until explicit user choice, with withdrawal persistence and zero pre-consent GA4 cookies/requests).
  - `ANA-05` (P1 — Code): Fix `GoogleAnalytics.tsx` `send_page_view: true` + `useEffect` `page_view` double-fire on initial mount (`send_page_view: false` in `gtag('config')` or skip first mount in `useEffect`).
  - `ANA-01`, `ANA-02`, `ANA-04`, `ANA-09`, `ANA-11`, `ANA-17`..`ANA-24` (P1/P2): Document formal KPI map & event dictionary, mark `generate_lead` as GA4 Key Event, verify `tel:`/`mailto:`/`whatsapp` channel click events once live, reconcile GA4 counts against Postgres inquiry IDs, and set up tracking failure alerts.

### 10. Social Growth Checklist (`10_Social_Growth_Checklist.pdf` — 24 checks)
- **Done in Codebase:** `SOC-14` (`og-default.jpg` 1200×630 + OpenGraph & Twitter cards on all routes).
- **N/A by Scope (unless contracted):** `SOC-21`..`SOC-24` (paid social media buying).
- **Remaining (Brand & Channel Operations):**
  - `SOC-01`..`SOC-13`, `SOC-15`..`SOC-20`: Claim/verify official LinkedIn, Instagram, X, and YouTube accounts under client ownership + MFA, align profiles with `content/site-settings.json`, verify `sameAs` links, test in-app browser landing journeys + UTM attribution, and establish editorial cadence.

### 11. Maintenance Checklist (`11_Maintenance_Checklist.pdf` — 24 checks)
- **Done in Codebase:** `MNT-06` (automated `audit:seo` & `seo:drift:compare`), `MNT-14` (link/sitemap validation), `MNT-20` (`reviewedAt` timestamps on all content JSONs).
- **Remaining (Operations & Recurring Cadence):**
  - `MNT-01`..`MNT-05`, `MNT-07`..`MNT-13`, `MNT-15`..`MNT-19`, `MNT-21`..`MNT-24`: Establish service agreement, system owner register, RTO/RPO targets, uptime/error monitoring + alerting (`MNT-09`), automated DB backups + quarterly restore drills (`MNT-11`, `MNT-17`), monthly `npm` patch triage (`MNT-07`), quarterly Lighthouse & WCAG retests (`MNT-19`), and registrar/TLS renewal alerts (`MNT-21`).

### 12. Accessibility Checklist (`12_Accessibility_Checklist.pdf` — 28 checks)
- **Done in Codebase (including Milestone P):**
  - `A11Y-02`, `A11Y-03`, `A11Y-05`, `A11Y-09`, `A11Y-12`, `A11Y-13`, `A11Y-14`, `A11Y-16`..`A11Y-18`, `A11Y-22`..`A11Y-24`, `A11Y-26`: Semantic landmarks, single `<h1>`, `<table>` markup, `:focus-visible` outlines, 44–54px touch targets, AA contrast (`100` Lighthouse A11y score), `prefers-reduced-motion` support, descriptive `alt` text, `aria-live` status regions.
  - **Completed in Milestone P:**
    - `A11Y-04`: `<main id="main-content" tabIndex={-1}>` makes the skip link reliably move focus into main content.
    - `A11Y-06`: Route-change focus reset (`PageTransition.tsx`) + `scroll-padding-bottom: 96px` in `globals.css` so the fixed callback pill never covers focused controls.
    - `A11Y-07`: `useModalFocus` (`inert` background landmarks, `Tab` trap, `Escape`, focus restoration) on `CallbackDrawerProvider` and portaled `CharterSearchAdvisorModal`.
    - `A11Y-08`: `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard tablist + `role="tabpanel"` in `CharterSearchAdvisorModal`, and `Escape` focus return on the `SiteHeader` Services dropdown.
    - `A11Y-10` & `A11Y-11`: Wizard `<label htmlFor>` links, `ProgressiveInquiryForm` error summary focus on failure, and full `aria-describedby` coverage.
    - `A11Y-21`: Always-visible `Pause wheel` / `Resume wheel` button + focus-pause on `JeskoGlobalGlobe`.
- **N/A by Scope:** `A11Y-19`, `A11Y-20` (no prerecorded/live audio/video streams), `A11Y-25` (no user login).
- **Remaining (Manual AT & Zoom Verification):**
  - `A11Y-01`, `A11Y-15`, `A11Y-27`, `A11Y-28` (P0/P1): Manual end-to-end journey testing with **VoiceOver (macOS/iOS)** and **NVDA (Windows)**, **200% browser zoom + WCAG 1.4.12 text-spacing override**, and delivering the final WCAG 2.2 AA criterion-level evaluation matrix.

---

## 3. Implementation Plan for Massive / Major Remaining Workstreams

The remaining front-end engineering gaps (`500` boundaries, `loading.tsx`, `404` metadata, modal `inert`/focus trap, offline/timeout states, ARIA tablist/labels, skip-link target, moving-wheel pause control) are **complete** as of Milestone P. The remaining major workstreams below require infrastructure/backend changes, privacy-legal decisions, or external production accounts:

### Phase 1 — Analytics Consent & Telemetry Hardening (`P0` Pre-Launch)
**Addresses:** `ANA-13`, `ANA-14`, `ANA-05`, `ANA-01`, `ANA-02`, `LAN-18`
1. **Consent Mode v2 & Preferences Control:**
   - Create `src/components/analytics/ConsentBanner.tsx` (matching `DESIGN.md` warm cream/espresso tokens, non-blocking bottom dock, explicit *Accept analytics* and *Decline* buttons with equal visual weight) + footer *"Privacy preferences"* reopen trigger in `SiteFooter.tsx`.
   - Store choice in a minimal strictly-functional cookie/localStorage key (`jc_consent_v1`) and update `src/components/analytics/GoogleAnalytics.tsx` to initialize `gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })` before loading `gtag.js`, updating only on explicit opt-in (`ANA-13`, `ANA-14`).
2. **GA4 Initial Load Deduplication:**
   - Set `send_page_view: false` in `gtag('config', ...)` inside `GoogleAnalytics.tsx` so the `usePathname` effect is the single authoritative `page_view` emitter (`ANA-05`).
3. **KPI & Event Dictionary:**
   - Document all `SafeAnalyticsEvent` names, parameters, triggers, and exclusions in `docs/ANALYTICS-DICTIONARY.md` (`ANA-01`, `ANA-02`).

### Phase 2 — Production Database, Rate Limiting & Data Governance (`P0` Backend Durability)
**Addresses:** `BE-09`, `BE-12`, `BE-13`, `BE-14`, `BE-16`, `BE-24`, `BE-28`, `CYB-21`, `MNT-11`, `MNT-17`
1. **Managed Postgres Migration (Replacing Ephemeral Serverless SQLite):**
   - Currently `src/server/db/client.ts` falls back to `os.tmpdir()` (`jayant-charter.db`) on Netlify Functions (`EROFS`-safe, but ephemeral across cold starts).
   - Add `drizzle-orm/postgres-js` or `@neondatabase/serverless` adapter behind the existing `getInquiryDb()` seam (preserving `inquiries`, `inquiry_events`, `delivery_jobs`, `fleet_aircraft_overrides`), keep SQLite for local dev/Vitest when `DATABASE_URL` is unset, generate versioned Drizzle SQL migrations (`BE-13`), and verify query plans with `EXPLAIN ANALYZE` (`BE-14`).
2. **Distributed Rate Limiting:**
   - Upgrade `src/server/rate-limit.ts` to support Upstash Redis / Netlify Blobs / Postgres sliding-window counters when `RATE_LIMIT_STORE_URL` is configured, keeping the in-memory limiter for local dev (`CYB-21`).
3. **Retention & Backup Verification:**
   - Implement a scheduled Netlify Function (`netlify/functions/cleanup-retention.ts`) enforcing `retentionUntil` archival/anonymization (`BE-16`, `BE-28`) and run an isolated Postgres snapshot restore drill (`BE-24`, `MNT-17`).

### Phase 3 — Cybersecurity & Outbound Webhook Hardening (`P1` Security & Integrations)
**Addresses:** `CYB-01`, `CYB-02`, `CYB-03`, `CYB-14`, `CYB-18`, `BE-01`, `BE-17`, `BE-18`, `BE-20`
1. **Strict CSP & Dependency Hygiene:**
   - Audit `next.config.ts` CSP to migrate from `'unsafe-inline' 'unsafe-eval'` to per-request nonces via `middleware.ts` where compatible with `model-viewer` / Next 15 inline scripts (`CYB-14`).
   - Run `npm audit --omit=dev`, patch any high/critical advisories, and enable automated lockfile scanning (`CYB-18`).
2. **Live Owner Notification Pipeline & Security Documentation:**
   - Wire `OWNER_NOTIFICATION_WEBHOOK_URL` + `OWNER_NOTIFICATION_SECRET` (HMAC-SHA256 verification), exercise synthetic timeout/5xx retry + bounce handling (`BE-17`, `BE-20`), and publish `docs/SECURITY-ARCHITECTURE.md` (asset inventory, trust-boundary data-flow diagram, OWASP ASVS 5.0.0 control mapping — `CYB-01`..`CYB-03`).

### Phase 4 — Production Launch Cutover, Field Performance & Physical A11y Sign-Off (`P0` Cutover Gate)
**Addresses:** `LAN-01`..`LAN-28`, `FE-13`, `FE-15`, `PERF-04`, `PERF-05`, `PERF-21`, `PERF-22`, `A11Y-01`, `A11Y-15`, `A11Y-27`, `A11Y-28`
1. **Activate Public Identity & Channels (`content/site-settings.json`):**
   - Populate verified `channels` (`email`, `phone`, `whatsappUrl`, `linkedinUrl`, etc.), `localBusiness` (`streetAddress`, `postalCode`, `mapEmbedUrl`), `legalEntity`, and `responseHoursLabel`; set `featureFlags.showPreviewBanner = false`.
2. **DNS, TLS, Search Consoles & Live Verification:**
   - Verify registrar & DNS cutover, TLS/HSTS, `SITE_INDEXABLE="true"`, Google Search Console + Bing Webmaster Tools verification, `npm run indexnow:submit`, Rich Results Test, and live AI crawler curl checks (`SEO-25`, `SEO-26`, `GEO-11`..`GEO-15`).
3. **Physical Device, Assistive Tech & Load QA:**
   - Complete the physical phone matrix (iOS Safari + Android Chrome, rotation, keyboard open — `FE-13`, `FE-15`), VoiceOver + NVDA full-journey pass + 200% zoom/text-spacing check (`A11Y-01`, `A11Y-15`, `A11Y-27`), field PSI/CrUX check, and staging `k6` load test (`PERF-22`).
4. **Go / No-Go Sign-Off & Handover:**
   - Record final P0 Go/No-Go sign-off (`LAN-23`), execute production smoke tests (`LAN-15`), and transfer operator runbooks (`LAN-26`..`LAN-28`).

### Phase 5 — Post-Launch Growth, GEO Monitoring & Maintenance Cadence (`P1`/`P2` Ongoing)
**Addresses:** `SOC-01`..`SOC-20`, `GEO-17`..`GEO-24`, `MNT-01`..`MNT-24`
- Establish external uptime monitoring + alert routing (`MNT-09`), social channel verification & UTM tracking (`SOC-05`, `SOC-06`, `SOC-15`), monthly GEO fixed-prompt citation tracking (`GEO-17`, `GEO-18`), monthly SEO/broken-link/analytics reconciliation (`MNT-14`, `MNT-15`), and quarterly backup restore + Lighthouse + WCAG retests (`MNT-17`, `MNT-19`).
