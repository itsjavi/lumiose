---
id: TASK-628
title: >-
  Add theme-only CSS classes to default.css: card, badge, kbd, button-group,
  label, table, skeleton
status: Done
assignee: []
created_date: '2026-12-27T03:47:09Z'
updated_date: '2026-12-27T06:48:05Z'
field_updated_at:
  content: '2026-12-27T06:48:05.814Z'
  status: '2026-12-27T06:48:05.814Z'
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
  - packages/ui/src/themes/theme-classes.test.ts
  - packages/ui/docs/theming.md
  - apps/web/src/components/DocArticle.stsx
  - apps/web/e2e/a11y.e2e.ts
priority: high
type: feature
ordinal: 620000
workflow_history:
  - at: '2026-12-27T03:47:11Z'
    status: To Do
  - at: '2026-12-27T06:48:05Z'
    from: To Do
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Developers coming from shadcn/ui expect ready-to-use styling for common structural HTML elements (cards, badges, keyboard hints, joined button groups, standalone labels, data tables, and loading skeletons), but these carry zero JavaScript behavior and do not warrant headless TSX primitives. Shipping them as opt-in @layer lu.theme classes in default.css closes the styling gap without inflating the primitive API.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 packages/ui/src/themes/default.css provides CSS-only @layer lu.theme classes .lu-card (header, body, footer using existing --lu-card tokens), .lu-badge (monochrome-distinct data-variant options), .lu-kbd and .lu-kbd-group, .lu-button-group (joined borders, focus z-index stacking, RTL-safe), .lu-label, .lu-table (header, rows, alignment, hover/caption, horizontal overflow), and .lu-skeleton (reduced-motion safe)
- [x] #2 All new classes meet WCAG 2.2 AA in light, dark, forced-colors: active, RTL, and 320px reflow without encoding state by hue alone
- [x] #3 Every new CSS-only pattern is showcased in the docs (packages/ui/docs/theming.md and live rendered specimens on /ui/theming), llms.txt is regenerated, and docs:check plus axe e2e checks pass
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 6bf0b4fc (cherry-picked from babe3a96; cleanly resolved a11y.e2e.ts, theming.md, default.css conflicts and regenerated llms.txt/llms-full.txt and ui:demos). Verified with pnpm --filter @lumiose/ui docs:check, pnpm --filter @lumiose/ui test (98/98 files), pnpm typecheck, pnpm lint (0 errors), and apps/web content tests. Author verified /ui/theming in Chromium Playwright + axe (0 violations light/dark, forced-colors, reduced-motion, RTL, 320px reflow).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added theme-only CSS classes (.lu-card, .lu-badge, .lu-kbd, .lu-kbd-group, .lu-button-group, .lu-label, .lu-table, .lu-skeleton) in @layer lu.theme of packages/ui/src/themes/default.css with monochrome-distinct variants, reduced-motion/forced-colors/RTL/320px support, unit tests, and 7 inline live specimens on /ui/theming with updated llms.txt and docs:check passing.
<!-- SECTION:FINAL_SUMMARY:END -->
