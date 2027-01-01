---
id: TASK-732
title: Preserve accessible theme drafts, contrast and spacing
status: Done
assignee: []
created_date: '2027-01-01T19:36:29Z'
updated_date: '2027-01-01T19:53:58Z'
field_updated_at:
  content: '2027-01-01T19:53:58.508Z'
  status: '2027-01-01T19:53:58.508Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-732-compare-light.png
  - backlog/assets/task-732-compare-forced.png
  - backlog/assets/task-732-mobile.png
modified_files:
  - apps/web/e2e/theme-editor.e2e.ts
  - apps/web/src/components/preview-reset.css
  - apps/web/src/components/theme-editor/editor.css
  - apps/web/src/components/theme-editor/editor.ts
  - packages/cli/src/ui/theme-model.test.ts
  - packages/cli/src/ui/theme-model/palette.ts
  - packages/ui/docs/llms-full.txt
  - packages/ui/docs/theming.md
priority: high
ordinal: 731000
workflow_history:
  - at: '2027-01-01T19:36:32Z'
    status: In Progress
  - at: '2027-01-01T19:53:58Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Anchor navigation discards edits, presets bypass validation and the contrast audit misses selected rows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Keep drafts on ordinary anchor navigation, preserve spacing and reject failing preset combinations.
- [x] #2 Audit the ring against secondary and preserve the block focus outline in previews.
- [x] #3 Make Compare, invalid hex, clipboard results and the Advanced disclosure accessible and tested.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Fix the shared model and editor. Check editing, navigation, forced colors and mobile keyboard paths on the site.

Treat versioned fragments as theme links. Validate presets with preserved settings before changing history and show the proposed colour conflicts. Check selected-row focus against the block CSS and exercise keyboard, copy, invalid input and narrow layouts in Playwright.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The editor ignores ordinary fragments, including Back to the same shared theme. It checks presets with the draft’s overrides and spacing before changing history. Monochrome with light Primary pinned to #1555af now reports the proposed pressed pair at 3.63:1 against 4.5:1 and keeps Blue. The shared audit includes focus rings on selected rows, and preview resets preserve workspace button outlines. Compare uses system colours when pressed in forced colours. Copy has a stable label and a live result in the dialog. Invalid colour entries have visible instructions connected to the field.

Verified the development site in Chromium at 390px, including RTL, rejected presets, invalid hex and skip-link Back. No browser errors or hydration warnings. Built the static site at the root and a subpath. Focused Playwright cases passed in Chromium (11), Firefox (11) and WebKit (10). WebKit lacks forced-colours emulation. Checked 320px and 390px reflow and keyboard navigation. The default Firefox build could not open a profile, so the checks used the other installed Playwright Firefox build. All 42 focused model, UI docs and demo tests passed. Website typecheck, focused lint, UI docs generation and docs check passed. Integrated checks and screenshots remain with the parent task owner.

Integrated on main in 5cf00eb0. The black-on-black selected release now reports a 1:1 focus contrast issue. Its outline matches the isolated CSS resolved from the packed UI registry. Checked both Compare panels, forced colors and 390px invalid input feedback. The development and production sites logged no console or hydration errors. The full repository check and docs checks passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Protected drafts and spacing, checked preset and focus contrast, and added accessible colour and clipboard feedback.
<!-- SECTION:FINAL_SUMMARY:END -->
