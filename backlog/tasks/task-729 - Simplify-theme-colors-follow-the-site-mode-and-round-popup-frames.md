---
id: TASK-729
title: Simplify theme colors, follow the site mode and round popup frames
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T18:38:20Z'
updated_date: '2027-01-01T18:55:11Z'
field_updated_at:
  content: '2027-01-01T18:55:11.370Z'
  status: '2027-01-01T18:55:11.370Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-729-neutral.png
  - backlog/assets/task-729-mobile.png
  - backlog/assets/task-729-search.png
  - backlog/assets/task-729-select.png
  - backlog/assets/task-729-dialog.png
  - backlog/assets/task-729-compare.png
type: enhancement
ordinal: 728000
workflow_history:
  - at: '2027-01-01T18:38:22Z'
    status: In Progress
  - at: '2027-01-01T18:55:11Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The first editor view exposes every override, base changes leave slate surfaces behind and open pickers lose their corners. Use the site theme switch for the live examples, including the dialog.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Base and Primary independently derive both palettes. Neutral comes first, followed by Slate, with Neutral and Blue selected initially. Advanced keeps manual overrides and direct access from contrast warnings.
- [x] #2 The page theme switch controls the examples and dialog. Compare still shows both modes.
- [x] #3 Rounded selects and related popup frames keep clean edges, focus and continuous highlights, including the workspace search.
- [x] #4 Check the changes in the running editor on desktop and mobile, link screenshots and update the guide.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Update the shared palette generator, simplify the editor and synchronize the site mode. Fix picker and command frames at the shared CSS source. Verify the resulting examples and generated theme.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The initial single-color idea was refined to two choices. Base supplies a restrained tint for surfaces, text and borders. Primary controls actions, links and focus. Keep the same link format and read links without a base as their original Slate or Monochrome palette. Limit the muted surface luminance so a change of Base cannot move a borderline Primary.

Square pickers retain the shared edge. Curved pickers leave 4px for their outer corners to clear each other in either placement. Command draws one focus ring on the frame and clips full-width highlights. Compare edits the side selected by the site switch.

Verified the dev site and static production editor in Chromium, including the 390px layout, dark mode before scripts, keyboard focus, a failing contrast pair, reset, undo and the live dialog. All 11 editor tests, 133 component tests and both site toggle tests passed. Checked 4,096 custom color pairs across both modes with no contrast failures or shifts in Primary when Base changed. Installed a custom pair through the CLI into a test app and matched its stylesheet byte for byte with the exported CSS. The full pnpm check, UI docs and theme checks passed. The optional playground Wasm compiler was unavailable and the editor ran independently of it.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The editor starts with Neutral and Blue, offers quieter base colors and keeps per-mode overrides in Advanced. One site switch controls the examples. Themed pickers follow the radius and Command uses one focus frame.
<!-- SECTION:FINAL_SUMMARY:END -->
