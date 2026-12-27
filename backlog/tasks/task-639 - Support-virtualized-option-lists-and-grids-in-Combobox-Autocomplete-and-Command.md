---
id: TASK-639
title: >-
  Support virtualized option lists and grids in Combobox, Autocomplete, and
  Command
status: Done
assignee: []
created_date: '2026-12-27T03:48:25Z'
updated_date: '2026-12-27T07:08:20Z'
field_updated_at:
  content: '2026-12-27T07:08:20.743Z'
  status: '2026-12-27T07:08:20.743Z'
labels: []
milestone: m-17
dependencies:
  - TASK-634
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-84
  - decision-91
modified_files:
  - packages/ui/src/virtualizer/option-list-context.ts
  - packages/ui/src/virtualizer/virtualizer.ts
  - packages/ui/src/virtualizer/virtual.tsx
  - packages/ui/src/combobox/combobox.tsx
  - packages/ui/src/combobox/combobox.script.ts
  - packages/ui/src/command/command.tsx
  - packages/ui/src/command/command.script.ts
  - packages/ui/src/themes/default.css
priority: high
type: enhancement
ordinal: 631000
workflow_history:
  - at: '2026-12-27T03:48:27Z'
    status: To Do
  - at: '2026-12-27T07:08:20Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Combobox and Autocomplete currently query live DOM [role=option] nodes for keyboard navigation, highlighting, and label lookup, which breaks when only a virtualized window of a 10,000+ item dataset is mounted via VirtualList or VirtualGrid. Audit and optimize Combobox, Autocomplete, Command, and the virtualizer components so large searchable lists and 2D grids remain accessible, flicker-free, and responsive under rapid typing and scrolling.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Explicit composition (decision-91): placing VirtualList or VirtualGrid inside Combobox.List, Autocomplete.List, or Command.List coordinates logical active index and scrollToIndex via context so Arrow, Home/End, PageUp/PageDown (and 2D grid arrows in VirtualGrid) navigate smoothly across unmounted items with zero extra JS cost for non-virtualized pickers
- [x] #2 The active aria-activedescendant item stays mounted/resolvable during keyboard navigation and scrolling, selected item labels are preserved when scrolled out of view (with optional getItemLabel on Combobox.Root), and aria-setsize/aria-posinset (or grid aria-rowcount/colcount/rowindex/colindex) reflect the full filtered dataset
- [x] #3 Filtering 10,000+ items with filter="none" and rapid keystrokes avoids unnecessary MutationObserver churn, full-DOM rescans, or layout thrash
- [x] #4 Unit tests and Playwright e2e/axe tests verify keyboard navigation, selection, ARIA attributes, and scroll synchronization on virtualized lists and grids
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 4e397d8e (cherry-picked cleanly from 5f8003da) + 9bc74e18 (regenerated llms-full.txt). Verified pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (123/123 files), pnpm typecheck, pnpm lint (0 errors; 4 minor warnings in virtualizer/scripts), and Playwright examples/ui-e2e --project=build e2e/virtual-pickers.e2e.ts (5/5 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added explicit VirtualList/VirtualGrid composition inside Combobox.List, Autocomplete.List, and Command.List via VirtualOptionListContext/VirtualOptionItemContext with zero extra JS cost for non-virtualized pickers, pinned active row mounting for aria-activedescendant, full-dataset ARIA sizing/grid row+col attributes, 2D grid arrows, filter=none fast path avoiding DOM rescans, getItemLabel on Combobox.Root, updated docs and llms-full.txt, unit tests, and Playwright e2e/axe tests.
<!-- SECTION:FINAL_SUMMARY:END -->
