---
id: TASK-634
title: Add modular Command primitive (inline, popover-triggered, and dialog modes)
status: To Do
assignee: []
created_date: '2026-12-27T03:47:53Z'
updated_date: '2026-12-27T04:18:44Z'
field_updated_at:
  content: '2026-12-27T04:18:44.685Z'
labels: []
milestone: m-17
dependencies:
  - TASK-627
  - TASK-630
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: high
type: feature
ordinal: 626000
workflow_history:
  - at: '2026-12-27T03:47:56Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Developers migrating from shadcn/ui need a filterable command and action list (cmdk-style), not only for Cmd+K modal palettes but also inline on a page or triggered from a button in a popover (like Select and Combobox). Command must share the unified selectable-item styling contract from TASK-627 so items look and behave consistently with Select, Combobox, and Menu without visual fragmentation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Command compound primitive (Root, Trigger, Popup, Input, List, Empty, Group, GroupLabel, Item, LinkItem, Separator, Shortcut, Status) renders inline by default, supports button-triggered top-layer popover mode (Trigger/Popup with bind:open), and composes directly inside Dialog.Popup without a separate Command.Dialog wrapper (decision-91)
- [ ] #2 Supports keyboard navigation (Arrow, Home/End, Enter, Escape), grouping, item keywords and configurable/custom filtering (including filter="none" for async or external search), disabled items, and link/action execution
- [ ] #3 Consumes the shared selectable-item, group-label, separator, and popup styling contract from TASK-627 in default.css so visual states match Select, Combobox, and Menu identically
- [ ] #4 Exported from @lumiose/ui and @lumiose/ui/command, with docs page demonstrating inline, button-triggered popover, and Dialog palette modes (including a userland Cmd+K recipe), /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->
