# Operations, Content Editing & Rollback Guide

## 1. Adding Approved Content Without Code Changes

All structured records live in `content/` and are validated automatically before every build (`npm run validate:content`):

- **Publish a new Case Study:** Add a record to `content/case-studies.json` with `status: "published"` and `anonymizationVerified: true` (never auto-publish private itinerary records). Navigation links, homepage `ConditionalProofSection`, `/case-studies`, `/case-studies/[slug]`, and `/sitemap.xml` automatically activate on the next build.
- **Publish a new Aircraft Example:** Optimize desktop and mobile GLBs into `public/models/v1/`, add responsive posters to `content/media.json`, and append the new record to `content/aircraft.json`. `/aircraft`, `/aircraft/[slug]`, and the homepage 3D Hangar automatically include it.
- **Activate Live Contact Channels (D02 / D03):** Update `content/site-settings.json` (`channels`, `responseHoursConfigured`, `responseHoursLabel`, `featureFlags.showPreviewBanner: false`) and set `OWNER_NOTIFICATION_WEBHOOK_URL` + `OWNER_NOTIFICATION_SECRET` in the server environment.

## 2. Independent Feature & Rollback Switches

Controlled in `content/site-settings.json` under `featureFlags`:

- `enableLive3D`: Set `false` to serve pure high-resolution studio posters across all pages without loading `model-viewer`.
- `enableIntake`: Set `false` to pause `POST /api/inquiries` cleanly (`503`) with a clear maintenance notice.
- `enableSmoothScroll`: Set `false` to disable desktop Lenis smooth scrolling immediately.
- `showPreviewBanner`: Set `false` once live contact channels and legal entity disclosures are finalized.

## 3. Inquiry Storage, Netlify Forms & Permissioned Handoff

- Locally, inquiries persist atomically to SQLite (`INQUIRY_DB_PATH` -> `./data/jayant-charter.db`, WAL mode). On Netlify Functions (`NETLIFY` / Lambda runtimes), `src/server/db/client.ts` falls back cleanly to `os.tmpdir()` unless `INQUIRY_DB_PATH` is explicitly set, and `ProgressiveInquiryForm` also mirrors verified submissions (and fails over on `503`) to Netlify Forms (`public/__forms.html` -> `charter-inquiry`).
- Enable **Forms → Form detection** in the Netlify UI to receive instant email, Slack, webhook, or CRM notifications when prospective clients request a callback.
- Switching to PostgreSQL in production only requires swapping the Drizzle driver in `src/server/db/client.ts` while preserving the identical schema and service interface.
- Onward partner handoff is **never** automatic on form submission; `transitionInquiryStage` requires `recordOnwardConsent: true` before transitioning to `sent_to_partner`.

## 4. Production SEO Launch & Deploy Routine

- Configure Netlify production env vars: `NEXT_PUBLIC_SITE_URL`, `SITE_INDEXABLE="true"`, `INDEXNOW_KEY`, plus optional `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, and `NEXT_PUBLIC_BING_VERIFICATION`. Deploy Previews automatically keep `SITE_INDEXABLE="false"` via `netlify.toml`.
- After deploying updates, push new/updated URLs to Bing & Microsoft Copilot with `npm run indexnow:submit` and compare against [docs/seo-drift-baseline.json](./seo-drift-baseline.json) using `npm run seo:drift:compare`.
