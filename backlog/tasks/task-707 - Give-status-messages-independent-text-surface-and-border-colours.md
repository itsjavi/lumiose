---
id: TASK-707
title: Give status messages independent text, surface and border colours
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:01:14Z'
updated_date: '2027-01-01T18:15:36Z'
field_updated_at:
  status: '2027-01-01T18:15:36.801Z'
  assignee: '2027-01-01T17:39:55.556Z'
  content: '2027-01-01T18:15:36.801Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/alert.css
  - packages/ui/themed/alert.tsx
  - packages/ui/themed/toast.css
  - packages/ui/themed/field.css
  - packages/ui/docs/alert.md
  - backlog/assets/m20-theme-feedback.png
  - backlog/assets/m20-theme-installed-dark.png
documentation:
  - packages/ui/DESIGN.md
  - doc-19
decisions:
  - decision-90
  - decision-106
  - decision-110
type: feature
ordinal: 701000
workflow_history:
  - at: '2027-01-01T13:01:17Z'
    status: To Do
  - at: '2027-01-01T17:39:55Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:36Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An alert saying a payment failed and a button that deletes an account serve different purposes. Alert already distinguishes info, success, warning and destructive with marks and edges. The variants share much of their palette. Toast uses an error type and form validation also depends on the destructive colour.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Map information, success, warning and danger to the existing component vocabulary. Obtain approval before adding or renaming any public variant, prop or token.
- [x] #2 In both modes, each status can change surface, foreground and edge independently. Check titles, descriptions, icons and links against their actual backgrounds, including a pale error panel beside a solid destructive action.
- [x] #3 Cover Alert and the agreed Toast and validation treatments. Preserve live announcement settings, invalid and focus cues, shape or icon distinctions and forced-colour behaviour.
- [x] #4 Exercise all four statuses with the default and a personalized theme in copied and bundled CSS, including an older token file. Regenerate the theme and update affected docs, examples and tests.
- [x] #5 Give each Alert an even outline on all four sides in the default and custom themes, in LTR and RTL. Remove the leading bar from success, warning, destructive and assertive alerts without a variant. Keep the icons, dashed warning outline and 2px destructive outline. Remove the bar from the docs example too.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply the approved action and status colours to the themed components and their existing states. Check copied and generated styles, accessibility and old token fallbacks.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The alert browser suite and theme checks cover both directions and legacy token fallbacks. Verified the four rendered statuses in each scheme against two packed apps. Preserved the existing live semantics, icons and focus indicators.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Mapped info, success, warning and danger colours to the existing alert, toast and validation vocabulary. Alerts have even outlines, with a dashed warning and 2px destructive frame.
<!-- SECTION:FINAL_SUMMARY:END -->
