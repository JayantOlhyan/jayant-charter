# Jayant Charter · 15 December 2026

Production target https://jayant-charter.netlify.app/ • fallback revision 7f9b9e7 • release owner Jayant Olhyan. This technical record does not imply policy sign-off.

## Intake and continuity

Production browser inquiries go straight to Netlify Forms under charter-inquiry. Keep Forms detection on. Check verified and spam lists. Reconcile by inquiryId before calling, especially if a browser lost the confirmation. Forms cannot guarantee deduplication across a network retry. No second browser copy is sent. A successful response confirms transport only. API health does not measure the inbox.

The separate inquiry API remains available for server integrations. Its production record uses Netlify Blobs under inquiries-prod / intake-v2. The object combines the receipt, payload hash, contact, permission and notification state. Never post customer data in issues or CI.

The owner webhook requires both OWNER_NOTIFICATION_WEBHOOK_URL and OWNER_NOTIFICATION_SECRET. Restrict the receiver to the owner. Verify the signature over the raw body and deduplicate by inquiryId. Use the private recordKey to read the object with authorized account access and match inquiryId before following up. Never forward to any operator without separate permission.

The scheduled function checks pending records every five minutes. It scans the whole prefix in batches of eight. Monitor scan time, backlog and cost. On failure after four attempts, reconcile the receiver and Forms inbox by ID before retrying. A designated operator can conditionally reset only the delivery fields to pending, zero attempts and due zero with the current ETag. Re-read on conflict. Confirm exactly one acknowledgement. Reconcile pre-release key/ and inquiry/ records separately. No migration or replay is automatic.

## Release and rollback

Confirm notification routing, recipient sign-off and storage access. Submit one approved synthetic request, match its ID to the durable record and destination, then remove only that test record under the approved retention process. Check hourly health, alert owners and verify a scoped restore in isolation. Verify the new function appears in Netlify and review its execution log. Local fixtures do not substitute for production evidence.

Stop intake if a receipt has no corresponding record, duplicate dispatches occur or customer information is exposed. Preserve existing Blobs and logs. On frontend regression revert affected UI files only. Do not roll the intake API back to the old two-key writer after new submissions without reconciling the v2 records. Restore forward using the single-record reader. Review the prior deployment for comparison without replaying traffic.

Admin sign-in requires ADMIN_CMS_PASSWORD and an independent random ADMIN_SESSION_SECRET of at least 32 characters. Missing configuration disables production sign-in. Rotate through the hosting secret manager. Verify MFA on the hosting and source accounts, restrict editor access, revoke sessions on offboarding and record the owner and date. These steps require operator evidence.

## Verification still needed

Approve public identity, policy text, retention and pricing before treating the site as commercially signed off. Verify domain ownership, search properties, GA consent traffic, external links, real devices, screen-reader paths and provider alert delivery. Track dates, approver, evidence and exceptions using the 12 source checklists.
