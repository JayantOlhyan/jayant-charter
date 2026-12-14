# Jayant Charter production review

15 December 2026 · Proposed operating procedure. Jayant is the business escalation contact. Assign technical and backup owners before relying on these controls. Record each result against the release SHA, UTC time, environment, operator, evidence link, exceptions, decision and next review. Use a private incident register. Never paste customer records or keys into tickets or CI.

## Release checks and budgets

For PERF-01/02/03/23/24 run npm ci with Node 22, then npm run build and node scripts/release-budget.mjs > budget.json. Compare baseline and candidate with the same environment, font source, routes and lockfile. The workflow retains reports for 30 days. A nonzero exit requires review. Make release checks required in branch protection before claiming enforcement. A push job alone does not prevent a parallel Netlify deployment.

| Per-file ceiling | KiB | Baseline peak in bytes |
|---|---:|---:|
| Initial linked JS, summed gzip per page | 320 | 303268 |
| Inline and linked CSS, gzip | 32 | 20980 |
| HTML including inline styles, gzip | 160 | 151535 |
| Individual GLB, raw | 1600 | 1492136 |

Baseline from the local release artifact, 94 HTML files including error output. These ceilings bound growth. Reduce FAQ, Fleet and Destinations below 120 KiB HTML next. CSS and HTML overlap. Dynamic imports, images, streaming and third-party requests require browser measurement.

Before release compare Home, Fleet, Bell 407, FAQ and Inquire with cold and warm caches, desktop and a throttled mobile profile. Capture five runs each, network conditions, device, browser, median and worst. Exercise filtering, 3D entry and callback open/close. Inspect LCP phases, long tasks, layout shifts and failed assets. Compare mobile and desktop field p75 separately over 28 days when available. Investigate LCP over 2.5 s, INP over 200 ms or CLS over 0.1. Do not substitute the size report for field data.

## Operations schedule

- Hourly after activation (MNT-09) GitHub checks public health with a ten-second timeout. Enable workflow failure notifications for primary and backup operators. Verify receipt using a staging failure, and separately monitor missing runs. This check covers the active storage read probe and intake switch only. It cannot guarantee cloud persistence, notification delivery or an uptime SLA.
- Daily inspect failed jobs, lead counts versus acknowledgements, backup age and error trends. Escalate the first missed inquiry or failed restore. If storage is inconsistent pause intake using the documented release switch. Preserve evidence, identify affected references privately, notify Jayant and reconcile receipts before resuming.
- Weekly verify a controlled staging submission, delivery, retry and consent handling, inspect broken links, analytics and open support requests. Never dispatch synthetic notifications to customers.
- Per change record scope, reviewer, known-good deploy and rollback triggers. Revert to a schema-compatible release on regression. Retest the affected path and log timing and outcome.
- Monthly check storage cost, retention, account access, dependency notices and aircraft claims. Quarterly rehearse provider failure and restore. Confirm domain, supplier and license renewal owners. Agree coverage hours, incident deadlines, recovery targets, fees and exclusions in writing.

## Restore evidence (MNT-11/17, BE-24)

Run npm test -- tests/maintenance-restore.test.ts. The fixture creates an in-memory inquiry, snapshots SQLite, closes the source and reopens a read-only isolated copy. It verifies integrity, foreign keys, inquiry ID, event and delivery rows and deletes its temp folder. It does not prove a production backup exists.

For production, document approved recovery time and acceptable data loss, storage owner and retention first. Inventory durable Netlify records, delivery state, media, CMS overrides and configuration versions. Verify encrypted independent snapshots and access logs. Record manifest counts and checksums without customer details. Restore an approved snapshot to a separate restricted environment with notifications and outbound integrations disabled. Reconcile records, submission IDs, events, attachments and pending jobs with the manifest. Run synthetic replay, check deduplication and confirm no notifications escaped. Record elapsed time and newest recoverable timestamp. Escalate missing records, never overwrite production as a drill, and remove the temporary copy according to the retention policy. Obtain owner review before closing the check.
