---
id: TASK-677
title: 'Splitter: a single-pointer resize recipe and handles named after their panels'
status: Done
assignee: []
created_date: '2026-12-30T23:36:55Z'
updated_date: '2026-12-31T13:02:50Z'
field_updated_at:
  status: '2026-12-31T13:02:50.206Z'
  content: '2026-12-31T13:02:50.206Z'
labels:
  - ui
  - a11y
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
decisions:
  - decision-100
priority: low
type: docs
ordinal: 670000
workflow_history:
  - at: '2026-12-30T23:36:58Z'
    status: To Do
  - at: '2026-12-31T11:53:18Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:55:51Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:02:50Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-100. Splitter resizes to an arbitrary size only by dragging (WCAG 2.5.7), and every handle is named "Resize" (packages/ui/src/splitter/splitter.tsx:357-379), doc-14 finding 5.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The Splitter page shows buttons or a size menu that set `sizes`, and says when an app needs one
- [x] #2 Each ResizeTrigger's default name says which panel it resizes
- [x] #3 The coverage matrix says the alternative is the app's to provide
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Use the preceding panel targeted by aria-controls for localized default names and keep explicit trigger names. Add a controlled tap-to-resize demo and check the coverage matrix, SSR names, browser names and interaction.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Added a live bind:sizes recipe with one-point changes and bounds, linked from the app-provided WCAG 2.5.7 alternative in the matrix. Handles name the preceding panel via its label, native label references or a numbered fallback. Trigger overrides win. Checked all ten locales, 15 Splitter unit tests, 21 Chromium passes and one intentional dev-only skip. The live recipe passed dev and production checks for clicks, keyboard, bounds, RTL, forced colors and 320/390 px reflow. UI suite: 1193 passed. Docs and demo contract: 15 passed. UI typecheck and docs:check passed. Lint had 52 warnings, none on new lines.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
splitter.md has a recipe of buttons that set the controlled `sizes` and says when an app needs a single-pointer alternative (WCAG 2.5.7, decision-100). Each ResizeTrigger's default name says which panel it resizes, from the panel's accessible name, localized through the label table and `lang` (unnamed panels get a numbered fallback); a caller's aria-label still wins. accessibility.md's Splitter entry stays accurate. Checked: Splitter unit tests, 21 Splitter e2e, the live recipe; screenshots backlog/assets/task-677-splitter-recipe-*.png.
<!-- SECTION:FINAL_SUMMARY:END -->
