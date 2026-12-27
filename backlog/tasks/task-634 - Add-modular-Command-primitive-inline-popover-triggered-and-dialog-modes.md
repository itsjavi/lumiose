---
id: TASK-634
title: Add modular Command primitive (inline, popover-triggered, and dialog modes)
status: Done
assignee: []
created_date: '2026-12-27T03:47:53Z'
updated_date: '2026-12-27T07:01:33Z'
field_updated_at:
  content: '2026-12-27T07:01:33.422Z'
  status: '2026-12-27T07:01:33.422Z'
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
modified_files:
  - packages/ui/src/command/command.tsx
  - packages/ui/src/command/command.script.ts
  - packages/ui/src/command/command.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/styles.css
  - packages/ui/src/index.ts
  - packages/ui/package.json
  - packages/ui/docs/command.md
  - apps/web/src/content/ui-gallery.ts
priority: high
type: feature
ordinal: 626000
workflow_history:
  - at: '2026-12-27T03:47:56Z'
    status: To Do
  - at: '2026-12-27T07:01:33Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Developers migrating from shadcn/ui need a filterable command and action list (cmdk-style), not only for Cmd+K modal palettes but also inline on a page or triggered from a button in a popover (like Select and Combobox). Command must share the unified selectable-item styling contract from TASK-627 so items look and behave consistently with Select, Combobox, and Menu without visual fragmentation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Command compound primitive (Root, Trigger, Popup, Input, List, Empty, Group, GroupLabel, Item, LinkItem, Separator, Shortcut, Status) renders inline by default, supports button-triggered top-layer popover mode (Trigger/Popup with bind:open), and composes directly inside Dialog.Popup without a separate Command.Dialog wrapper (decision-91)
- [x] #2 Supports keyboard navigation (Arrow, Home/End, Enter, Escape), grouping, item keywords and configurable/custom filtering (including filter="none" for async or external search), disabled items, and link/action execution
- [x] #3 Consumes the shared selectable-item, group-label, separator, and popup styling contract from TASK-627 in default.css so visual states match Select, Combobox, and Menu identically
- [x] #4 Exported from @lumiose/ui and @lumiose/ui/command, with docs page demonstrating inline, button-triggered popover, and Dialog palette modes (including a userland Cmd+K recipe), /ui gallery live demo, llms.txt, unit tests, and WCAG 2.2 AA e2e/axe tests
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit fcc84bc9 (cherry-picked from 4e5d7e57; cleanly resolved README.md, theming.md, size.ts, index.ts, styles.css, and default.css shared-selector + Command-section conflicts, fixed publishConfig.exports indent nit in package.json, and regenerated llms.txt/llms-full.txt and ui:demos). Verified zero conflict markers, pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (122/122 files), pnpm typecheck, pnpm lint (0 errors), and Playwright examples/ui-e2e --project=build e2e/command.e2e.ts (8/8 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added modular Command primitive (Root, Trigger, Popup, Input, List, Empty, Group, GroupLabel, Item, LinkItem, Separator, Shortcut, Status) supporting inline default, button-triggered top-layer popover (bind:open), and direct composition inside Dialog.Popup with no Command.Dialog wrapper. Supports keyboard navigation, grouping, keywords, configurable/custom filtering (incl. filter=none), disabled items, TASK-627 shared selectable-item styling, exports, docs (with userland Cmd+K recipe), /ui gallery demos, llms.txt, unit tests, and WCAG 2.2 AA Playwright e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
