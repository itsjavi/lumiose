---
id: TASK-639
title: >-
  Support virtualized option lists and grids in Combobox, Autocomplete, and
  Command
status: To Do
assignee: []
created_date: '2026-12-27T03:48:25Z'
updated_date: '2026-12-27T04:18:46Z'
field_updated_at:
  content: '2026-12-27T04:18:46.284Z'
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
priority: high
type: enhancement
ordinal: 631000
workflow_history:
  - at: '2026-12-27T03:48:27Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Combobox and Autocomplete currently query live DOM [role=option] nodes for keyboard navigation, highlighting, and label lookup, which breaks when only a virtualized window of a 10,000+ item dataset is mounted via VirtualList or VirtualGrid. Audit and optimize Combobox, Autocomplete, Command, and the virtualizer components so large searchable lists and 2D grids remain accessible, flicker-free, and responsive under rapid typing and scrolling.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Explicit composition (decision-91): placing VirtualList or VirtualGrid inside Combobox.List, Autocomplete.List, or Command.List coordinates logical active index and scrollToIndex via context so Arrow, Home/End, PageUp/PageDown (and 2D grid arrows in VirtualGrid) navigate smoothly across unmounted items with zero extra JS cost for non-virtualized pickers
- [ ] #2 The active aria-activedescendant item stays mounted/resolvable during keyboard navigation and scrolling, selected item labels are preserved when scrolled out of view (with optional getItemLabel on Combobox.Root), and aria-setsize/aria-posinset (or grid aria-rowcount/colcount/rowindex/colindex) reflect the full filtered dataset
- [ ] #3 Filtering 10,000+ items with filter="none" and rapid keystrokes avoids unnecessary MutationObserver churn, full-DOM rescans, or layout thrash
- [ ] #4 Unit tests and Playwright e2e/axe tests verify keyboard navigation, selection, ARIA attributes, and scroll synchronization on virtualized lists and grids
<!-- AC:END -->
