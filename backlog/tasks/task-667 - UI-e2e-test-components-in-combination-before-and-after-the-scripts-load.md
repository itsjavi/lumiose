---
id: TASK-667
title: 'UI e2e: test components in combination, before and after the scripts load'
status: Done
assignee: []
created_date: '2026-12-30T23:36:31Z'
updated_date: '2026-12-31T13:15:49Z'
field_updated_at:
  status: '2026-12-31T13:15:49.719Z'
  content: '2026-12-31T13:15:49.719Z'
labels:
  - ui
  - test
  - a11y
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: task
ordinal: 660000
workflow_history:
  - at: '2026-12-30T23:36:33Z'
    status: To Do
  - at: '2026-12-31T13:08:03Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:14:35Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:15:49Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The fixture routes pass axe, but the reviews found failures only when components are combined: a Field with a caller's id, a required field in an inactive tab, an email input in a Toolbar, links inside a Marquee, a disabled Command link before upgrade, grid pickers (doc-14 section 6). examples/ui-e2e has no routes for those.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 examples/ui-e2e has composition routes for each combination above
- [x] #2 Each route runs its keyboard path before and after upgrade, and after an island update
- [x] #3 Each route asserts names, focus and FormData, not only axe
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Audit the existing regression routes against doc-14 and reuse coverage.
2. Exercise each keyboard path in server HTML, after upgrade and after a signal updates the composition. Check names, focus, roles and successful form controls.
3. Run Chromium against dev and production, isolate any component failures and record evidence for handoff.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reused /form/ids, /form/reveal, /toolbar/inputs, /command/island, /marquee/island and /virtual-pickers. Added /toolbar/orders for the Menu and Popover that control Tabs. The existing /command and /marquee specs still cover disabled links, click-pause and focused links outside islands. The picker-aria suite still checks axe best practices. No change was needed to /caller-handlers.

Chromium passed all 33 composition cases in each project. Eleven keyboard paths cover server HTML with JavaScript disabled, upgraded controls and a signal change. They check names, focus and FormData, including both grid pickers and four hidden-panel forms. Without scripts invalid controls block submission, details can be opened manually and Tabs and Steps remain inactive. With scripts all four reveal and focus the first invalid field, including after closing it again.

Final results across seven Playwright specs after correcting test selectors and waiting for the dialog toggle binding: dev 98 passed and two production-only checks skipped, build 100 passed. No fixmes. Formatting and targeted lint passed. The example type check reports TS18047 and TS2339 in unchanged DialogSignals.tsx at line 14. Vite logged ResizeObserver notifications on /virtual-pickers with no failed keyboard or ARIA assertions. Left In Progress for integration.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
examples/ui-e2e covers seven combinations, each exercised with scripts blocked, after upgrade and inside an island after an update, asserting accessible names, focus and FormData besides roles and state: a Field with a caller id in a Dialog (/form/ids), required fields in Tabs, Accordion, Collapsible and Steps (/form/reveal), a Toolbar with an email input and a disabled checkbox (/toolbar/inputs, now an island), a disabled Command link in a Dialog (/command/island), Marquee links and click-pause (/marquee/island), virtual Combobox and Command grids (/virtual-pickers), and a Toolbar with Menu, Popover and controlled Tabs (/toolbar/orders, new). Six routes extended, one added; eleven keyboard paths in all three states; no test.fixme needed. Checked: Chromium dev 98 passed / 2 skipped and build 100 passed (66 composition cases); after the rebase onto main, toolbar, command and field-reveal specs 50 passed. Noted: ResizeObserver loop warnings on /virtual-pickers in dev (TASK-687).
<!-- SECTION:FINAL_SUMMARY:END -->
