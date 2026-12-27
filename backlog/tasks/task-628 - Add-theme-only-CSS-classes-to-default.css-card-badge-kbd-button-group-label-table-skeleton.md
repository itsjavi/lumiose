---
id: TASK-628
title: >-
  Add theme-only CSS classes to default.css: card, badge, kbd, button-group,
  label, table, skeleton
status: To Do
assignee: []
created_date: '2026-12-27T03:47:09Z'
updated_date: '2026-12-27T04:18:43Z'
field_updated_at:
  content: '2026-12-27T04:18:43.028Z'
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
type: feature
ordinal: 620000
workflow_history:
  - at: '2026-12-27T03:47:11Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Developers coming from shadcn/ui expect ready-to-use styling for common structural HTML elements (cards, badges, keyboard hints, joined button groups, standalone labels, data tables, and loading skeletons), but these carry zero JavaScript behavior and do not warrant headless TSX primitives. Shipping them as opt-in @layer lu.theme classes in default.css closes the styling gap without inflating the primitive API.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 packages/ui/src/themes/default.css provides CSS-only @layer lu.theme classes .lu-card (header, body, footer using existing --lu-card tokens), .lu-badge (monochrome-distinct data-variant options), .lu-kbd and .lu-kbd-group, .lu-button-group (joined borders, focus z-index stacking, RTL-safe), .lu-label, .lu-table (header, rows, alignment, hover/caption, horizontal overflow), and .lu-skeleton (reduced-motion safe)
- [ ] #2 All new classes meet WCAG 2.2 AA in light, dark, forced-colors: active, RTL, and 320px reflow without encoding state by hue alone
- [ ] #3 Every new CSS-only pattern is showcased in the docs (packages/ui/docs/theming.md and live rendered specimens on /ui/theming), llms.txt is regenerated, and docs:check plus axe e2e checks pass
<!-- AC:END -->
