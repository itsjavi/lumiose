---
id: TASK-733
title: Keep M20 gallery blocks local and match copied examples
status: Done
assignee: []
created_date: '2027-01-01T19:36:32Z'
updated_date: '2027-01-01T19:53:59Z'
field_updated_at:
  content: '2027-01-01T19:53:59.114Z'
  status: '2027-01-01T19:53:59.114Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-733-checkout-dark.png
priority: high
ordinal: 732000
workflow_history:
  - at: '2027-01-01T19:36:35Z'
    status: In Progress
  - at: '2027-01-01T19:53:59Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Workspace can submit drafts without scripts. Block sources, fonts, checkout validation and gallery state cues differ across environments.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Without scripts all sources remain reachable and workspace drafts never submit to a server.
- [x] #2 Copied examples include required typography, checkout rejects fractions, and registry metadata includes secondary where supported.
- [x] #3 Gallery selection and copying stay accessible, with recurring coverage for the gallery and editor.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Correct the copy setup and local examples, synchronize registry metadata, and cover accessibility and no-script behavior in app tests.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Gallery and block changes prepared for integration. Chromium opened all eight setup panels without scripts. Enter and Save in Workspace left the draft in place without a navigation request. Verified fractional checkout rejection and no console errors or LUM4006 in development and prerendered builds. Copy kept its dimensions and position during fallback at 320 and 390 px. Both routes passed the light and dark axe checks, which also logged contrast items needing manual review. Six unit tests and the web type check passed. Of 14 targeted Playwright cases, 12 passed after fixing no-script anchor navigation. Both new Workspace-to-Analytics Tab cases reproduced tabindex=-1 on the pressed period and await the separate ToggleGroup fix and integrated suite. Registry metadata updated without changing the release snapshot.

Integrated on main in 25ffd3fe with the shared ToggleGroup fix. The seven focused site suites finished with 149 passes and one expected skip across Chromium, Firefox and WebKit after correcting two WebKit test assumptions. Both period keyboard cases now pass on all three engines. WebKit checks gallery selection and history without forced-color emulation. Focus checks wait for the initially unscripted gallery to select one block. The pointer test excludes hidden elements inside closed disclosures and passed across the site. Both routes passed the extra 320px spacing, keyboard and decorative layer contrast probes. Axe still lists manual contrast checks. In isolated copies using the displayed commands and packed registry CSS, Checkout step and Team dialog headings matched the preview’s Instrument Serif family without fetching remote fonts. The full repository check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Protected local drafts, exposed all sources without scripts, corrected checkout validation and typography setup, and added recurring browser and accessibility coverage.
<!-- SECTION:FINAL_SUMMARY:END -->
