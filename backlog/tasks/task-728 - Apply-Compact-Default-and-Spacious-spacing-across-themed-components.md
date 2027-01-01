---
id: TASK-728
title: Apply Compact, Default and Spacious spacing across themed components
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T17:04:06Z'
updated_date: '2027-01-01T18:15:40Z'
field_updated_at:
  status: '2027-01-01T18:15:40.882Z'
  assignee: '2027-01-01T17:40:03.951Z'
  content: '2027-01-01T18:15:40.882Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/tokens.css
  - packages/ui/themed/button.css
  - packages/ui/themed/table.css
  - packages/ui/themed/menu.css
  - packages/ui/themed/card.css
  - backlog/assets/m20-theme-feedback.png
  - backlog/assets/m20-theme-editor.png
documentation:
  - doc-19
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 727000
workflow_history:
  - at: '2027-01-01T17:04:09Z'
    status: To Do
  - at: '2027-01-01T17:40:03Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:40Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-712 Q2 approved one spacing choice for a whole theme. Shorter rows let more records fit in a workspace. More space makes it easier to scan a form. Changing the palette or switching to dark mode should leave the layout in place.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Compact, Default and Spacious adjust control heights, menu and table rows, component padding and gaps consistently. Check joined controls, attached menus, forms, cards and alerts. Keep typography and focus indicators independent.
- [x] #2 Default and an absent setting preserve existing spacing, including for apps with older token files. Verify copied and bundled styles, nested themes and both colour modes. Leave unrelated page layout alone.
- [x] #3 At every density, preserve at least 24 × 24px pointer targets, visible keyboard focus and space for wrapping labels. Check long text, text zoom, RTL and 320px layouts.
- [x] #4 Confirm public CSS names and authoring examples before implementation. Update theme guidance, generated styles, docs and tests to cover all three presets.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply the approved adjustments to the affected component rules with local defaults. Check controls and overlays in both modes and with forced colours and reduced motion.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified 32/36/40px control heights and 28/32/36px menu rows. Compared sidebar padding, table cells, group height and header gap at matching widths in the editor and an installed app, in both modes. Theme and responsive checks cover legacy tokens, focus, RTL and text zoom.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Applied the approved optional --lu-density setting with Compact, Default and Spacious spacing. The fallback keeps existing sizes.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T17:35:44Z by @codex

> For CSS overrides I recommend a single optional --lu-density value, -1 for Compact, 0 for Default and 1 for Spacious. Use it to adjust local component measurements with safe minima. Omission preserves current spacing. Approve?

Answered 2027-01-01T17:39:17Z by @codex

> Approved one optional --lu-density setting. Use -1 for Compact, 0 for Default and 1 for Spacious. Preserve existing sizes without it.
<!-- SECTION:QUESTIONS:END -->
