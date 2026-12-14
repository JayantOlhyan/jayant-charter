# Jayant Charter | Measurement and social operations

15 December 2026 • Working brief for owner review • India Standard Time

## What counts

Jayant owns commercial review. Engineering owns event quality. Use the Netlify Forms verified inquiry register deduplicated by reference as the source of truth for accepted inquiries. Count distinct receipt IDs, excluding tests and manually flagged duplicates. A qualified inquiry has reachable contact, route, date, party size and credible trip intent. Count a booking only when the actual carrier confirms it in writing. Report flown trips separately. Do not treat a brochure download or a form click as revenue.

| Event | Condition | Allowed fields beyond route family | Unit |
|---|---|---|---|
| page_view | First consented public page and each subsequent changed pathname | None | Page displays |
| inquiry_started | Inquiry form starts an interaction | service_type | Starts |
| generate_lead | Netlify Forms successful non-redirected POST in production, or a new HTTP 201 receipt in API mode | service_type, has_referral | New acceptances |

No checkout, purchase, phone conversion or cross-domain booking event is enabled. Do not sum browser events with server counts. A 200 replay can restore a receipt without producing another lead event. A lost 201 response can cause a missing browser event. The secondary Forms inbox is best effort. Analytics excludes full URLs, query strings, fragments, dynamic slugs, raw referrers, contact and receipt IDs. Unknown page families are omitted. Session attribution is separate from GA. The first landing path and campaign tuple stay together until the tab session ends. Never use customer names, aircraft registrations or personal identifiers as campaign tags.

## Acceptance run for ANA-01 through ANA-24

1. Record the build, owner, stream ID suffix, host, timestamp and test browser. Use an isolated test property. Leave the measurement ID unset when approval is missing. Before enabling GA, disable automatic enhanced measurement including history, click and form collection. Verify property filters, account recovery, owner access and the approved consent policy.
2. In fresh browser storage check decline, grant, reload, cross-tab change and withdrawal. Inspect request payloads. Before opt-in expect no Google script from this component. After withdrawal expect no new manually tracked events. Verify ad storage stays denied. Do not enable production measurement unless the network evidence matches.
3. Test Home → Fleet → two profiles → back. Each changed public pathname emits once. Same-path query changes do not count. Test synthetic identifying strings in URL and form fields. Inspect destination events for leaks including automatically populated dimensions. Test a valid submission on staging, a 200 replay, malformed success, timeout and 503. Expect one lead across that sequence. Match the stored record and owner alert independently.
4. Each Monday compare seven complete IST days against the preceding seven. Record accepted inquiries, consented events, qualified inquiries, confirmed bookings and flown trips. Report qualified / accepted and confirmed / qualified with raw counts. Use a dash for zero denominators. Recheck delayed reports after 48 hours. Investigate any duplicate receipt, unknown event parameter or unexplained drop to zero against the prior period. Re-run after releases and archive redacted evidence.
5. GA consent, blocked scripts, offline discussions, canceled requests and repeat sessions make web attribution incomplete. Report mismatches with a reason and accountable owner. Do not combine unrelated denominators or assume causation from a short trend.

## Social operating plan for SOC-01 through SOC-24

Proposed two-channel pilot. Jayant approves copy and image rights, owns recovery access, and handles replies. Confirm each profile URL, access list, contact route and campaign before publishing. No paid budget is authorized by this plan.

| Audience and placement | Week 1 | Week 2 | Landing route |
|---|---|---|---|
| LinkedIn, Tuesday | Executive assistants • Five details for a same-day return | Corporate planners • Comparing a single group charter with split departures | /services/private-jets or /services/group-charter |
| Instagram, Thursday | Wedding planners • What to ask before a helicopter arrival | Families • How baggage changes aircraft choice | /services/helicopters or /fleet |

Suggested profile text — Jayant Charter is an independent aviation brokerage. We compare private jet, group charter and helicopter options for your itinerary. Request a callback.

For each post, show one useful scenario, one constraint and a single request to use the callback form. Adapt LinkedIn to a short decision checklist and Instagram to a vertical captioned carousel. State that aircraft are examples and availability requires operator confirmation. Keep sponsorship disclosures visible before expansion. Require a rights record and written approval before showing any operator, client, journey or supplier badge. Never promise permissions, timing, availability or price. Redirect private trip details to the secure inquiry form. Escalate urgent changes directly to Jayant and do not disclose passenger details in comments.

Example relative link — /services/helicopters?utm_source=instagram&utm_medium=organic_social&utm_campaign=wedding_arrivals_01

Validate the final HTTPS destination, rendered preview card and mobile CTA on each platform. Verify the exact source, medium and campaign on a synthetic staging record. Use short lowercase letters, digits, hyphens and underscores. Keep referral tokens separate. The application rejects long digit runs and malformed or duplicate parameters. Verify each release with the actual platform before recording a pass.

For four weeks alternate one CTA wording per channel, holding topic and format as consistent as possible. Record publishing date, link, reach, saves, landing visits, accepted inquiries and qualified inquiries by campaign. Compare within channel against a documented prior period. Low volume is inconclusive. Review workload and lead quality monthly. Pause any misleading creative immediately. Paid campaigns require separate written approval for audience, maximum spend, dates, billing owner, stop rules and tracking tests. Calculate spend per qualified inquiry only after reconciling accepted leads. Do not claim a financial return from estimated trip value.

## Evidence log template

| Date / build | Check ID | Owner | Test or channel | Expected | Observed | Redacted proof | Decision / next review |
|---|---|---|---|---|---|---|---|
| Pending | ANA-13 | Engineering | Consent lifecycle | No tag before opt-in | Pending | Pending | Hold activation |
| Pending | SOC-14 | Jayant | Live preview | Approved image and route | Pending | Pending | Hold promotion |
