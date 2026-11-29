# Jayant Charter — Future-Proof Netlify & SEO / GEO / AEO / SXO Architecture

**Updated:** 29 November 2026  
**Product Role:** Moving, interactive private aviation digital brochure & 3D aircraft showroom whose primary job is connecting prospective travellers directly to the salesperson / founder inquiry desk (**Jayant Olhyan**) with licensed carrier transparency.

---

## 1. End-to-End Request & Lead-Capture Flow on Netlify

```text
Visitor / Crawler
   │
   ▼
Netlify Edge & OpenNext Runtime (@netlify/plugin-nextjs)
   ├─ Static / SSG brochure pages (75 routes: /, /services/*, /destinations/*, /routes/*, /aircraft/*, /glossary, /about, /how-it-works, /inquire)
   │     └─ Immutable 1-year CDN cache for /models/v1/*, /media/v1/*, /brand/*, /vendor/*
   │     └─ Security + SEO headers: HSTS preload, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy
   │     └─ Deploy Preview / Branch Preview protection: SITE_INDEXABLE="false" -> robots.txt Disallow: / + X-Robots-Tag: noindex, nofollow
   ├─ AI & Machine Discovery Endpoints
   │     ├─ /robots.txt (force-dynamic, explicit Googlebot/Bingbot/DuckDuckBot + GPTBot/OAI-SearchBot/ClaudeBot/PerplexityBot/Google-Extended/Applebot-Extended)
   │     ├─ /sitemap.xml (force-dynamic modern XML + Image Sitemap, zero deprecated <priority>/<changefreq>)
   │     ├─ /llms.txt & /llms-full.txt (absolute production URLs when NEXT_PUBLIC_SITE_URL or Netlify production URL is set)
   │     └─ /indexnow-key.txt (serves INDEXNOW_KEY for Bing & Microsoft Copilot instant push via scripts/submit-indexnow.mjs)
   ├─ Edge Timezone Lookup (/api/visitor-time)
   │     └─ Reads Netlify `x-nf-geo` (and Cloudflare/CloudFront/Vercel geo headers) with live browser Intl fallback
   └─ Salesperson Handoff & Inquiry Intake (/api/inquiries + /__forms.html)
         ├─ Primary API: Zod + E.164 phone validation, sliding-window rate limit, idempotency hash, Drizzle/SQLite (/tmp fallback on serverless)
         ├─ Serverless Salesperson Webhook: optional OWNER_NOTIFICATION_WEBHOOK_URL (HMAC SHA-256 signed)
         └─ Zero-Ops Netlify Forms Mirror & 503 Failover: ProgressiveInquiryForm mirrors to public/__forms.html (`charter-inquiry`) and promotes to primary capture if serverless storage returns 503
```

---

## 2. Why This Setup Is Future-Proof on Netlify

1. **Zero Read-Only Filesystem Crashes (`src/server/db/client.ts`):**
   - Locally, inquiries persist to `./data/jayant-charter.db`.
   - On Netlify Functions (`NETLIFY` / `AWS_LAMBDA_FUNCTION_NAME`), `resolveInquiryDbPath()` automatically selects `os.tmpdir()/jayant-charter.db` instead of failing on a read-only bundle directory (`EROFS`), unless `INQUIRY_DB_PATH` is explicitly overridden.
2. **Netlify Forms Guarantee (`public/__forms.html`):**
   - Serverless `/tmp` SQLite resets on cold starts, so relying on serverless SQLite alone without an external database would risk losing brochure leads if `OWNER_NOTIFICATION_WEBHOOK_URL` is not set yet.
   - `public/__forms.html` registers the static `charter-inquiry` skeleton required by Netlify's Next.js Runtime v5, and `ProgressiveInquiryForm.tsx` submits every valid lead (`200`/`201`) to Netlify Forms too — and automatically fails over to Netlify Forms if `/api/inquiries` ever returns `503`.
   - Result: every inquiry appears directly in **Netlify UI → Forms → charter-inquiry**, and you can attach email, Slack, webhook, or Zapier/n8n salesperson alerts in two clicks inside Netlify without deploying backend infrastructure.
3. **Preview URL Cannibalization Shield (`netlify.toml`, `next.config.ts`, `src/lib/seo.ts`, `src/app/robots.ts`):**
   - `[context.deploy-preview.environment]` and `[context.branch-deploy.environment]` force `SITE_INDEXABLE = "false"`.
   - `getSiteUrl()` resolves `NEXT_PUBLIC_SITE_URL` → production `URL` → `DEPLOY_PRIME_URL` → `http://localhost:3000`.
   - Non-production builds automatically emit both `X-Robots-Tag: noindex, nofollow` and `Disallow: /` in `robots.txt`.
4. **Mobile Digital Brochure 1-Tap Access (`SiteHeader.tsx`):**
   - Mobile visitors (`< 1024px`) get a clean `Inquire` pill in the top header alongside the centered logo and menu trigger so connecting with the salesperson never requires hunting through a drawer.

---

## 3. SEO / GEO / AEO / SXO / IndexNow / Drift Toolchain

| Capability | Files / Scripts | Verification Command |
|---|---|---|
| Modern 2026 Schema.org Graph (`Organization`+`LocalBusiness`, `WebSite SearchAction`, `WebPage`+`ItemList`, `AboutPage`+`ProfilePage`, `ContactPage`, `Service`, `Place`, `Vehicle`, `DefinedTermSet`, `FAQPage`, `SpeakableSpecification`, 5-decimal `GeoCoordinates`, zero deprecated `HowTo`) | [src/lib/seo.ts](../src/lib/seo.ts), [content/site-settings.json](../content/site-settings.json) | `npm run audit:seo` |
| Modern XML + Image Sitemap (`<image:loc>`, zero `<priority>`/`<changefreq>`) | [src/app/sitemap.ts](../src/app/sitemap.ts) | `npm run audit:seo` |
| Bing & Microsoft Copilot Instant Push (IndexNow) | [src/app/indexnow-key.txt/route.ts](../src/app/indexnow-key.txt/route.ts), [scripts/submit-indexnow.mjs](../scripts/submit-indexnow.mjs) | `npm run indexnow:submit -- --verify-only` |
| Automated SEO Drift Baseline & Regression Gate | [scripts/seo-drift.mjs](../scripts/seo-drift.mjs), [docs/seo-drift-baseline.json](./seo-drift-baseline.json) | `npm run seo:drift:compare` |
| Edge Caching, Skew Protection, Security Headers & HSTS | [netlify.toml](../netlify.toml), [next.config.ts](../next.config.ts) | `npm run audit:seo` |
