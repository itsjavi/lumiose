---
id: TASK-713
title: Edit the palette and interaction colours in both modes
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:02:12Z'
updated_date: '2027-01-01T18:16:19Z'
field_updated_at:
  status: '2027-01-01T18:16:19.159Z'
  assignee: '2027-01-01T17:40:31.559Z'
  content: '2027-01-01T18:16:19.159Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-706
  - TASK-707
  - TASK-712
references:
  - apps/web/src/content/ui-theme.ts
  - apps/web/src/components/ThemePalette.stsx
  - packages/ui/themed/tokens.css
  - packages/ui/docs/theming.md
  - backlog/assets/m20-theme-feedback.png
  - backlog/assets/m20-theme-comparison.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-87
  - decision-91
  - decision-102
  - decision-110
type: feature
ordinal: 707000
workflow_history:
  - at: '2027-01-01T13:02:15Z'
    status: To Do
  - at: '2027-01-01T17:40:31Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:19Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
An author should be able to start with a small change, then tune the exact colour that makes a pressed button or a warning panel difficult to read. Today the site reads a single palette block, including radius, with a parser that assumes simple values. Editing colours must not expose internal layout or icon properties.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every agreed colour role has a corresponding live example, including surfaces, text, muted colours, inputs, focus, selection, primary and secondary actions and all four message types. The controls support precise values and keyboard use.
- [x] #2 Generate light and dark palettes with readable text, hover and pressed colours from base choices. When blue changes to green, a hand-edited navy hover in dark mode survives. Resetting that override restores the generated value without changing other overrides.
- [x] #3 Compare normal, hovered, pressed, selected, focused, disabled and invalid states where applicable in real controls. Show feedback text, surface and edge together.
- [x] #4 Test palette coverage against the shipped theme, including derived values. Reject invalid input without losing the last usable preview. Keep the existing theming swatches correct and cover the editor flow in site tests.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Connect the sidebar and Compare previews to the shared theme model. Check manual conflicts, keyboard editing, undo, sharing, fonts and the CSS and commands shown to users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The model and editor tests cover all shipped roles, eight seeds, extreme input colours, per-mode hover overrides through a palette change and link, invalid hex recovery, and reset. Confirmed state colours with working controls in two packed apps.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented paired light and dark palettes with independent, resettable colour overrides and working action and feedback examples.
<!-- SECTION:FINAL_SUMMARY:END -->
