---
id: TASK-718
title: Start from the blue preset or randomize a complete theme
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:04:47Z'
updated_date: '2027-01-01T18:16:22Z'
field_updated_at:
  status: '2027-01-01T18:16:22.814Z'
  assignee: '2027-01-01T17:40:42.943Z'
  content: '2027-01-01T18:16:22.814Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-715
  - TASK-716
  - TASK-717
references:
  - packages/ui/themed/tokens.css
  - apps/web/e2e/ui.e2e.ts
  - backlog/assets/m20-theme-contrast.png
  - backlog/assets/m20-theme-comparison.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 712000
workflow_history:
  - at: '2027-01-01T13:04:50Z'
    status: To Do
  - at: '2027-01-01T17:40:42Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:22Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The editor needs a predictable starting point and a quick way to discover unusual combinations. The blue-primary preset should demonstrate all four status colours while leaving the package default intact. A random result should make sense as one design across two modes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Offer the unchanged default and a blue-primary preset with distinct information, success, warning and danger surfaces, text and borders. Check the actual examples in both modes.
- [x] #2 Vary coordinated palettes, type and effect presets. Preserve every manual colour override. Undo after a successful shuffle restores the previous theme and its overrides.
- [x] #3 Apply a preset or a random result only after its generated combinations pass the editor checks in both modes. Use bounded attempts and test reproducible results. With locked pale yellow text on white, keep the current theme and identify the conflicting overrides to reset.
- [x] #4 Verify that a random result stays editable and that undo and reset work independently. The control values and live preview agree in both modes. TASK-723 checks the installed result.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Connect the sidebar and Compare previews to the shared theme model. Check manual conflicts, keyboard editing, undo, sharing, fonts and the CSS and commands shown to users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
All seeds and both presets pass the shared checks. Keyboard tests preserve locked values on a failed shuffle and restore a prior theme with Undo. A reproducible shuffle yielded Compact with Space Grotesk, reopened with 176 passing pairs, installed and built with the same CSS.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented Monochrome, Blue, bounded shuffling, locked overrides, reset, undo and redo.
<!-- SECTION:FINAL_SUMMARY:END -->
