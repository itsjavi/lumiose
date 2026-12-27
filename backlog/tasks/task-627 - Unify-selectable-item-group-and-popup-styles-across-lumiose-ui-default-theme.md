---
id: TASK-627
title: >-
  Unify selectable-item, group, and popup styles across @lumiose/ui default
  theme
status: To Do
assignee: []
created_date: '2026-12-27T03:47:07Z'
updated_date: '2026-12-27T04:18:42Z'
field_updated_at:
  content: '2026-12-27T04:18:42.479Z'
labels: []
milestone: m-17
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: enhancement
ordinal: 619000
workflow_history:
  - at: '2026-12-27T03:47:09Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Menu, Select, Combobox, and Autocomplete currently repeat item height, padding, inverted highlight, disabled dimming, group-label, separator, and checkmark rules in packages/ui/src/themes/default.css. Adding Command and InlineAutocomplete by copying those styles again risks visual fragmentation across pickers and menus. Consolidate the shared selectable-item and popup surface contract internally inside default.css (decision-91: keep the public one-class-per-component API rather than adding public .lu-listbox/.lu-item classes).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Shared item geometry, inverted highlight, disabled text dimming, group labels, separators, checkmarks, and popup frame rules are consolidated internally in packages/ui/src/themes/default.css (grouped selectors / internal tokens) while keeping the public one-class-per-component API
- [ ] #2 packages/ui/DESIGN.md documents the shared selectable-item contract that new list-based primitives (Command and InlineAutocomplete) must follow
- [ ] #3 Existing light, dark, forced-colors, RTL, and e2e focus/highlight assertions for Menu, Select, Combobox, and Autocomplete remain green with no visual regressions
<!-- AC:END -->
