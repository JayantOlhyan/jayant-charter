# Jayant Charter interaction checks · 15 December 2026

## Evidence and limits

- FE-07, FE-10, FE-11. The form takes a synchronous submission lock until the response settles. Only an acknowledged 200 or 201 response with an inquiry identifier opens confirmation. Transport errors preserve the same key. The local receipt test covers first delivery, replay, missing and malformed responses and unsuccessful codes. This does not prove delivery to an owner.
- DES-06, A11Y-13 and A11Y-14. The local contrast test measures eight opaque foreground and background pairs at 4.5 to 1 or better. Field outlines now use a darker solid border. Inspect all gradient, transparent, disabled and hover states separately.
- DES-12, FE-04, A11Y-06, A11Y-07 and A11Y-16. The floating callback button stays still when hovered. Header and drawer links get two-tone keyboard focus indicators. Base UI restores focus to the opener, with a menu fallback when the source unmounts. The home link now has a 44 px minimum height.
- DES-17, A11Y-10, A11Y-11 and A11Y-12. Form errors use one focus destination. Error links reveal collapsed sections, move focus to the field and avoid adding a hash history entry. The form exposes its busy state.
- Run `npx vitest run tests/ux-release.test.ts` from the repository root. Recheck the cases below on the exact deployed revision. No live submissions or sign-offs are implied.

## Repeatable acceptance scenarios

Record release, browser and OS versions, viewport, input, assistive technology, result, reviewer and an evidence link for each run. The release owner should assign the QA reviewer. Isolate fixtures from production analytics and use synthetic records in a disposable test store.

| Owner | Setup and actions | Expected result |
|---|---|---|
| Front-end QA | At 320×568, 390×844 and 844×390 open mobile navigation, choose Fleet, filter single-engine helicopters and open a detail card. Return using browser Back. | The selected link opens the correct model. Page scrolling works. The sticky header remains visible and no control overlaps. Record filter and scroll behavior after Back. |
| Accessibility QA | On desktop and phone, scroll midway, note position and open callback by pointer, then keyboard. Tab in both directions, dismiss with Escape and repeat from mobile menu. | Focus stays in the drawer. Dismissal returns to a visible trigger without moving the underlying page. Record any scroll delta separately for pointer and keyboard. |
| Accessibility QA | With NVDA and Firefox, then VoiceOver and Safari, submit invalid synthetic fields on staging. Collapse optional fields and follow a summary error link. | One summary is announced. Its links reveal and focus the correct fields. No page hash appears. Recovery preserves existing entries. |
| Front-end QA | Stub a delayed 201, 200 replay, malformed 200, 422, 429, 503, timeout and offline state. Double press Enter while waiting. | One in-flight request. Only valid receipts show success. The initial receipt alone records a new lead. Preserve inputs on errors. Delete synthetic records after the test. |
| Design QA | Check 200% text, 400% zoom at 1280 px, forced colors, reduced motion and portrait-to-landscape keyboard transitions. Try 320, 360, 390, 768, 1024, 1440 and 1920 px. | No clipped labels, trapped content, hidden focus, forced animation or offscreen actions. Confirm focus targets are visible above the on-screen keyboard. |
| Release owner | Review the full trip from landing page through callback, any third-party tools and confirmation. Include admin login and recovery separately. | Save acceptance evidence, unresolved defects and retest results by criterion. Never use a component test as complete journey approval. |
