---
id: TASK-640
title: >-
  Add virtualized Combobox and Command showcases (VirtualList and VirtualGrid
  with search)
status: Done
assignee: []
created_date: '2026-12-27T03:48:46Z'
updated_date: '2026-12-27T14:36:05Z'
field_updated_at:
  content: '2026-12-27T14:36:05.529Z'
  status: '2026-12-27T14:36:05.529Z'
labels: []
milestone: m-17
dependencies:
  - TASK-639
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-84
  - decision-90
  - decision-91
modified_files:
  - packages/ui/docs/combobox.md
  - packages/ui/docs/command.md
  - apps/web/src/ui-demos/index.tsx
  - examples/ui-e2e/src/islands/VirtualPickersIsland.tsx
  - examples/ui-e2e/e2e/virtual-pickers.e2e.ts
priority: medium
type: docs
ordinal: 632000
workflow_history:
  - at: '2026-12-27T03:48:48Z'
    status: To Do
  - at: '2026-12-27T14:36:05Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Showcasing Combobox and Command operating smoothly over thousands of items with both VirtualList and VirtualGrid demonstrates @lumiose/ui performance and accessibility in real-world scenarios and acts as a regression harness for catching bottlenecks in the underlying primitives.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Interactive live examples showcase: (1) a 10,000-item searchable Combobox backed by VirtualList, (2) a searchable Command palette (inline and dialog) backed by VirtualList, and (3) a searchable Combobox or Command picker backed by VirtualGrid (e.g. icons, symbols, or swatches)
- [x] #2 Examples are integrated into @lumiose/ui docs and the /ui site (with llms.txt and live demos regenerated via docs:gen and ui:demos) without layout jump or horizontal overflow at 320px
- [x] #3 Playwright e2e tests verify keyboard navigation, live search filtering, selection, light/dark/forced-colors contrast, RTL, and WCAG 2.2 AA axe compliance across all virtualized showcases
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 1db7c29a (cherry-picked cleanly from 49c4f4ca). Verified pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/web exec vitest run src/content/ui-demos.test.ts (4/4), pnpm --filter @lumiose/cli exec vitest run src/docs/ui.test.ts src/docs/examples.test.ts (10/10), and Playwright examples/ui-e2e --project=build e2e/virtual-pickers.e2e.ts (7/7 passed).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added three interactive live tsx check showcases in @lumiose/ui docs (10,000-item searchable Combobox with VirtualList, 1,000-item searchable inline+dialog Command palette with VirtualList, and 120-item searchable 4-column Command swatch picker with VirtualGrid), regenerated llms-full.txt and /ui live demos (90 total), and verified keyboard nav, live search aria-rowcount, 320px reflow + text spacing, RTL, forced-colors, and WCAG 2.2 AA axe compliance.
<!-- SECTION:FINAL_SUMMARY:END -->
