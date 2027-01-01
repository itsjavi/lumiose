---
id: TASK-731
title: Restore keyboard access and WebKit control geometry in M20
status: Done
assignee: []
created_date: '2027-01-01T19:36:27Z'
updated_date: '2027-01-01T19:53:57Z'
field_updated_at:
  content: '2027-01-01T19:53:57.906Z'
  status: '2027-01-01T19:53:57.906Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-731-webkit-date.png
modified_files:
  - examples/ui-e2e/e2e/context-menu.e2e.ts
  - examples/ui-e2e/e2e/date-field.e2e.ts
  - examples/ui-e2e/e2e/forced-colors.e2e.ts
  - examples/ui-e2e/e2e/select.e2e.ts
  - examples/ui-e2e/e2e/toggle.e2e.ts
  - packages/ui/docs/catalog.json
  - packages/ui/docs/context-menu.md
  - packages/ui/docs/date-field.md
  - packages/ui/docs/input-group.md
  - packages/ui/docs/input.md
  - packages/ui/docs/llms-full.txt
  - packages/ui/docs/select.md
  - packages/ui/docs/testing.md
  - packages/ui/docs/toggle-group.md
  - packages/ui/src/context-menu/context-menu.script.ts
  - packages/ui/src/testing/choose.ts
  - packages/ui/src/themes/default.css
  - packages/ui/src/themes/theme.test.ts
  - packages/ui/src/toggle-group/toggle-group.script.ts
  - packages/ui/themed/date-field.css
  - packages/ui/themed/input-group.css
  - packages/ui/themed/input.css
  - packages/ui/themed/items.css
  - packages/ui/themed/select.css
priority: high
ordinal: 730000
workflow_history:
  - at: '2027-01-01T19:36:29Z'
    status: In Progress
  - at: '2027-01-01T19:53:57Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Hidden analytics toggles lose their tab stop, partly visible artwork can place a menu off screen, and TASK-601 affects dates and selects in the new blocks.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Keyboard users reach periods after reveal and artwork menus stay in view.
- [x] #2 Date fields show focus and selectedcontent copies cannot distort triggers or duplicate option lookups.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Correct the shared components, generated theme and option queries. Verify focused cases across engines without upgrading Playwright.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
UI changes in d24a405a. ToggleGroup keeps one enabled tab stop while a panel is hidden and rechecks visibility on reveal. ContextMenu clamps the keyboard anchor to the viewport before opening. Native date/time inputs use :focus for the single frame in DateField, Input and Input Group. Picker styles, chooseOption and browser assertions exclude selectedcontent copies. Regenerated the theme and UI docs. Playwright pins and Menu scrolling are unchanged.

Targeted checks passed in 105 Vitest tests, UI and ui-e2e type checks, theme:check and docs:check. Playwright 1.63 ran 52 Chromium cases across dev and build, 26 against macOS WebKit build 2413, and 17 in pinned Linux Firefox and WebKit with one expected classic-select skip. Shift+F10 kept the menu wholly in view and focused its first item with the trigger ending at 721px in a 720px viewport. At 390px in light dev and dark production, WebKit copied five options while the trigger stayed 34px high. Tab showed a 2px outer date ring despite :focus-visible being false, native validation rejected an out-of-range date, and there were no page or console errors or LUM4006 warnings.

Additional macOS Firefox check: the pinned build could not open its profile. Cached Firefox 162.0.1 passed the reveal and offscreen cases. The regular opening case passed after waiting for HTTP readiness. Its classic-select keyboard chooseOption case found exactly one Lemon option but did not change the selection. A plain native select reproduced this on macOS, where ArrowDown opens the picker. The same test passed in pinned Linux Firefox. Integrated website checks and screenshots remain with the orchestrator.

Integrated on main in 33819a80. Chromium, Firefox and WebKit reached the period after switching from Workspace in the gallery and editor. Both Compare groups had exactly one tab stop. In macOS WebKit builds 2359 and 2413, Tab showed a 2px focus ring on both date inputs even though :focus-visible did not match. Both selects stayed 36px tall, including with four and three option copies respectively in build 2413. No console or hydration errors. The full repository check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Restored keyboard access to hidden groups and partly visible artwork menus. Kept date focus and select sizing consistent across engines.
<!-- SECTION:FINAL_SUMMARY:END -->
