---
id: TASK-738
title: Expose the docs navigation and keep dark gallery buttons readable in WebKit
status: Done
assignee: []
created_date: '2027-01-01T20:21:17Z'
updated_date: '2027-01-01T20:26:35Z'
field_updated_at:
  status: '2027-01-01T20:26:35.122Z'
  content: '2027-01-01T20:26:35.122Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-738-grid-dark.png
  - backlog/assets/task-738-mobile.png
ordinal: 737000
workflow_history:
  - at: '2027-01-01T20:21:19Z'
    status: In Progress
  - at: '2027-01-01T20:26:35Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Two P2 accessibility findings in the cross-browser checks of the M20 gallery and Anatomy. The desktop navigation rendered under a closed disclosure is missing from WebKit role queries despite being reachable by Tab. Native buttons in the Form, Virtual Grid and Virtual List previews use white text on a light grey surface in dark mode (1.81 to 1).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Keep one navigation landmark on desktop and a working disclosure on mobile, including without JavaScript.
- [x] #2 Check dark gallery button contrast and the previously failing WebKit routes without weakening their assertions.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The mobile disclosure controls the adjacent navigation, leaving the desktop landmark outside closed details. There is one set of links. The script-free disclosure and resize test passed in Chromium, Firefox and WebKit. The previously failing WebKit gallery navigation and component layout tests now pass across 57 pages. Checked the development keyboard path to All components. Paired foreground and surface tokens for plain buttons only in Form and virtual demos. The dark gallery axe check passed on Linux WebKit. Its previous networkidle wait stalled even with no outstanding requests, document complete and the gallery ready. The gallery now waits for the mounted filter and fonts, with the same WCAG assertions. No retries added. pnpm check passed before this last test-only wait change, then checked the affected test, formatting and lint. Axe flagged the Context Menu example label and other manual checks as incomplete, separate from the contrast failures.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The desktop docs navigation is exposed to WebKit role queries, mobile menus still work without scripts, and dark gallery buttons have readable foreground and background colours.
<!-- SECTION:FINAL_SUMMARY:END -->
