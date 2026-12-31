---
id: TASK-684
title: 'UI docs: footers inside dialogs and cards don''t become page landmarks'
status: Done
assignee: []
created_date: '2026-12-30T23:37:12Z'
updated_date: '2026-12-31T13:02:47Z'
field_updated_at:
  status: '2026-12-31T13:02:47.265Z'
  content: '2026-12-31T13:02:47.265Z'
labels:
  - ui
  - a11y
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: low
type: docs
ordinal: 677000
workflow_history:
  - at: '2026-12-30T23:37:15Z'
    status: To Do
  - at: '2026-12-31T11:52:00Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:53:09Z'
    checked: {ac: [1, 2]}
  - at: '2026-12-31T13:02:47Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The docs examples and the theme put `<footer>` inside Dialog, Popover, Drawer and Card, which the accessibility tree exposes as `contentinfo` (doc-13 F18). Next to a site footer that makes a duplicate landmark.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Docs examples and theming.md use an element that isn't a landmark for these footers
- [x] #2 The theme styles that element
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Keep theme footer selectors and use role="none" on action rows. Regenerate the six demos and inspect their accessibility trees, button names and layout on the site.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Used footer role="none" in six examples. It removes the wrapper landmark while preserving native button semantics and all existing footer selectors, including the Card divider. No new class. Regenerated demos and docs. All 12 Chromium checks on the live site (dev and production) found named buttons, flex layout, no contentinfo inside the demos and no console or hydration errors.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Footers inside Dialog, Popover, Drawer and Card examples (docs, theming.md and six website demos) use `<footer role="none">`, which keeps the theme's footer styling and exposes no contentinfo landmark; no new public class names. Checked: 12 live accessibility checks with no contentinfo inside those popups, docs and demo tests; screenshot backlog/assets/task-684-dialog-footer.png.
<!-- SECTION:FINAL_SUMMARY:END -->
