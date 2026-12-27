---
id: TASK-627
title: >-
  Unify selectable-item, group, and popup styles across @lumiose/ui default
  theme
status: Done
assignee: []
created_date: '2026-12-27T03:47:07Z'
updated_date: '2026-12-27T06:43:35Z'
field_updated_at:
  content: '2026-12-27T06:43:35.983Z'
  status: '2026-12-27T06:43:35.982Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
modified_files:
  - packages/ui/src/themes/default.css
  - packages/ui/DESIGN.md
priority: high
type: enhancement
ordinal: 619000
workflow_history:
  - at: '2026-12-27T03:47:09Z'
    status: To Do
  - at: '2026-12-27T06:43:35Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Menu, Select, Combobox, and Autocomplete currently repeat item height, padding, inverted highlight, disabled dimming, group-label, separator, and checkmark rules in packages/ui/src/themes/default.css. Adding Command and InlineAutocomplete by copying those styles again risks visual fragmentation across pickers and menus. Consolidate the shared selectable-item and popup surface contract internally inside default.css (decision-91: keep the public one-class-per-component API rather than adding public .lu-listbox/.lu-item classes).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Shared item geometry, inverted highlight, disabled text dimming, group labels, separators, checkmarks, and popup frame rules are consolidated internally in packages/ui/src/themes/default.css (grouped selectors / internal tokens) while keeping the public one-class-per-component API
- [x] #2 packages/ui/DESIGN.md documents the shared selectable-item contract that new list-based primitives (Command and InlineAutocomplete) must follow
- [x] #3 Existing light, dark, forced-colors, RTL, and e2e focus/highlight assertions for Menu, Select, Combobox, and Autocomplete remain green with no visual regressions
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 30ab86e1 (cherry-picked from cb5a232e). Verified with pnpm --filter @lumiose/ui test (90/90 files, 674/674 tests), pnpm --filter @lumiose/ui docs:check, pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e (--project=build: menu, select, combobox, combobox-review, autocomplete, forced-colors, theme-lows, color-scheme — 106/107 passed; menu.e2e.ts:682 RTL submenu arrow failed pre-existing because default.css already used content: '' + mask: var(--lu-icon-chevron-right) + scale: -1 1 prior to TASK-627, while the test still asserts literal '‹').
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Consolidated shared selectable-item geometry, inverted highlight, disabled text dimming, group labels, separators, checkmarks, and popup frame rules internally in packages/ui/src/themes/default.css while keeping the public one-class-per-component API and isolating ::picker(select)/::picker-icon/::checkmark pseudo-elements. Documented the shared selectable-item contract in packages/ui/DESIGN.md. Verified via @lumiose/ui tests (674/674), docs:check, typecheck, lint, and Playwright ui-e2e (--project=build, 106/107; menu.e2e.ts:682 is a pre-existing mismatch against the masked chevron icon).
<!-- SECTION:FINAL_SUMMARY:END -->
