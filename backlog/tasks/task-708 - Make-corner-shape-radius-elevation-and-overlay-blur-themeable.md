---
id: TASK-708
title: Make corner shape, radius, elevation and overlay blur themeable
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:01:17Z'
updated_date: '2027-01-01T18:15:37Z'
field_updated_at:
  status: '2027-01-01T18:15:37.609Z'
  assignee: '2027-01-01T17:39:58.196Z'
  content: '2027-01-01T18:15:37.609Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/tokens.css
  - packages/ui/themed/card.css
  - packages/ui/themed/items.css
  - packages/ui/themed/dialog.css
  - packages/ui/themed/drawer.css
  - backlog/assets/m20-theme-focus.png
  - backlog/assets/m20-theme-drawer.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-91
  - decision-106
  - decision-108
  - decision-110
type: feature
ordinal: 702000
workflow_history:
  - at: '2027-01-01T13:01:20Z'
    status: To Do
  - at: '2027-01-01T17:39:58Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:37Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The existing radius defaults to zero. A popup, its active row and an attached picker use different offsets from it. Dialog and Drawer darken the backdrop with a fixed fill. Some shadows draw a validation mark or a selected tab, so turning off decorative shadows must preserve those cues.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Exercise the approved shape and radius choices separately on grouped controls, cards and attached and floating popups. Check zero and large radii, focus outlines, clipped content, RTL and controls with an intrinsic shape.
- [x] #2 Apply the chosen elevation to agreed surfaces. With shadows off, invalid fields, selected tabs and focus indicators remain visible.
- [x] #3 Use a real modal dialog and drawer over detailed content to verify adjustable full-screen backdrop blur, including zero. The foreground stays sharp and ordinary popovers do not blur the page.
- [x] #4 Verify a usable fallback without enhanced corner or blur support. Cover both schemes, forced colours and old custom tokens in the bundled theme and copies. Regenerate and document the theme and test representative examples.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply the approved adjustments to the affected component rules with local defaults. Check controls and overlays in both modes and with forced colours and reduced motion.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checked zero and large radii, capped tight controls to protect text, retained square joins on attached pickers and kept decorative shadows independent of state cues. Browser checks cover closed controls, drawers, dialogs, composite focus and rounded fallback. See the theme effects tests for older tokens.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Implemented independent radius, corner shape, shadows and modal backdrop blur. Intrinsic circles and attached edges keep their geometry.
<!-- SECTION:FINAL_SUMMARY:END -->
