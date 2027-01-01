---
id: TASK-730
title: >-
  Match popup borders to triggers and let themes vary border contrast and shadow
  size
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T18:58:09Z'
updated_date: '2027-01-01T19:15:27Z'
field_updated_at:
  content: '2027-01-01T19:15:27.612Z'
  status: '2027-01-01T19:15:27.612Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-730-borders.png
  - backlog/assets/task-730-menu-dark.png
  - backlog/assets/task-730-mobile.png
  - backlog/assets/task-730-table.png
  - backlog/assets/task-730-swatches.png
  - backlog/assets/task-730-shadows.png
  - backlog/assets/task-730-forced-days.png
  - backlog/assets/task-730-forced-approved.png
type: enhancement
ordinal: 729000
workflow_history:
  - at: '2027-01-01T18:58:12Z'
    status: In Progress
  - at: '2027-01-01T19:15:27Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Popup text was also setting the frame color. Generated themes need more variety and changing shadow opacity alone cannot resize the shadow.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Outlined triggers and popup frames use the same accessible edge in the bundled theme and copied components without losing focus or feedback cues.
- [x] #2 Advanced offers border choices in both modes and respects pinned colors. Soft and hard shadows can grow or shrink independently of opacity.
- [x] #3 Old links retain their settings. New choices survive sharing, installation, shuffling and undo.
- [x] #4 Verify the live examples, save screenshots and update the theming guide.
- [x] #5 Resolve the Release table seam and keep custom picker glyphs legible on every fill.
- [x] #6 Review all eight blocks and four detail scenes independently with both requested models. Verify fixes for keyboard and forced-color feedback, missed contrast pairs, sample validation and mobile access to source.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Use the existing control edge, divider and shadow tokens. Add small preset and size controls to the shared model and editor. Test on real popups, on cards and through CSS export.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Independent reviews on the same baseline (77c20404) covered the editor and blocks in Chromium. Opus 5.5 high confirmed the grey swatch failure and flagged date keyboard focus for inspection. Astra 6.3 xhigh reproduced the table inset and popup edge mismatch, invisible focus on Get theme, unreadable pressed toggles in forced colors, missing accent and selection checks, stale email validation and a hidden source link at narrow widths.

Use the shared control edge for outlined triggers and popup frames, with explicit feedback edges taking precedence. Advanced offers Subtle, Default, Bold and Primary and keeps pinned per-mode edges. Shadow size scales each offset, blur and spread at fixed opacity. The original size is 100%. Default values stay out of the v1 payload so original links still round-trip. No new public CSS properties.

In Chromium the selected cell border had indented the header by 1.5px. The scroll area also clipped the table with a larger radius. Checked the corrected frame at 5× for Round, Squircle, Bevel and Scoop. Keyboard inspection showed a ring on the release date and on its native calendar button. The custom plus now measures 5.32:1 against #808080. Forced-color screenshots show the pressed 14 days and Approved labels. The mobile code sample wraps and View source stays available. A corrected email clears its error in both previews.

Verified development and static builds. 253 UI and 31 website Playwright cases passed, including a focused workspace pass after the clipping correction. The updated editor and blocks passed 50 axe scans in Chromium. Verified the new accent text and row selection checks, 180 pairs in every one of 2,048 generated themes, and CSS from a real editor link installed with the CLI. Reinstall refused a local edit. pnpm check passed with soft size warnings, as did UI docs:check and the final web typecheck. No manual screen reader, Firefox or WebKit pass.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Matched popup and trigger edges, added four border presets and a separate shadow size control, and resolved the table and accessibility findings in the editor and reusable blocks.
<!-- SECTION:FINAL_SUMMARY:END -->
