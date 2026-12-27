---
id: TASK-641
title: 'Proposal: thin convenience TSX components for CSS-only @lumiose/ui patterns'
status: To Do
assignee: []
created_date: '2026-12-27T04:18:10Z'
labels:
  - needs-decision
milestone: m-17
dependencies:
  - TASK-628
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-91
priority: low
type: spike
ordinal: 633000
workflow_history:
  - at: '2026-12-27T04:18:13Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
CSS-only patterns in default.css (.lu-card, .lu-badge, .lu-kbd, .lu-button-group, .lu-label, .lu-table, .lu-skeleton, plus any existing CSS-only theme patterns) keep the headless primitive surface lean, but require developers to remember .lu-* class names and semantic ARIA attributes by hand. Review all CSS-only patterns in @lumiose/ui and propose whether to offer thin, unopinionated convenience TSX components (semantic elements with proper ARIA defaults and full native prop/class passthrough) — and if so, whether they belong in @lumiose/ui or a companion layer — for explicit user sign-off.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Inventory covers every CSS-only pattern in @lumiose/ui before and after TASK-628, noting its semantic HTML element, any helpful ARIA defaults, and whether a thin TSX wrapper improves ergonomics
- [ ] #2 Proposal evaluates packaging and cascade trade-offs (headless @lumiose/ui core vs opt-in convenience exports vs theme coupling) with concrete JSX examples
- [ ] #3 Decision and exact public API shape are presented for explicit user approval before any convenience component is implemented
<!-- AC:END -->
