---
id: TASK-732
title: Preserve accessible theme drafts, contrast and spacing
status: In Progress
assignee: []
created_date: '2027-01-01T19:36:29Z'
updated_date: '2027-01-01T19:43:43Z'
field_updated_at:
  content: '2027-01-01T19:43:43.689Z'
labels: []
milestone: m-20
dependencies: []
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Anchor navigation discards edits, presets bypass validation and the contrast audit misses selected rows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Keep drafts on ordinary anchor navigation, preserve spacing and reject failing preset combinations.
- [ ] #2 Audit the ring against secondary and preserve the block focus outline in previews.
- [ ] #3 Make Compare, invalid hex, clipboard results and the Advanced disclosure accessible and tested.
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
<!-- SECTION:NOTES:END -->
