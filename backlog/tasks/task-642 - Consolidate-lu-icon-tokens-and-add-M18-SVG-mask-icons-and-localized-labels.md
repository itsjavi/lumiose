---
id: TASK-642
title: Consolidate --lu-icon-* tokens and add M18 SVG mask icons and localized labels
status: To Do
assignee: []
created_date: '2026-12-29T08:02:47Z'
labels: []
milestone: m-18
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-92
priority: high
type: enhancement
ordinal: 634000
workflow_history:
  - at: '2026-12-29T08:02:49Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
M18 introduces six new 16x16 UI icons and built-in accessible labels across Clipboard, ColorField, DateField, Editable, Marquee, and Steps. Consolidating the existing scattered --lu-icon-* declarations into the single :where(html) icon block in default.css and adding the new icons and locale strings up front prevents merge conflicts and keeps icon weight, forced-colors support, and localization consistent across every M18 primitive.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Consolidate existing --lu-icon-info, --lu-icon-warning, --lu-icon-alert, --lu-icon-eye, and --lu-icon-eye-off declarations into the top :where(html) icon block in packages/ui/src/themes/default.css while keeping non-colour tokens out of :root
- [ ] #2 Add the 6 new 16x16 stroke-1.5 SVG mask tokens (--lu-icon-copy, --lu-icon-calendar, --lu-icon-clock, --lu-icon-pencil, --lu-icon-pause, --lu-icon-play) in packages/ui/src/themes/default.css
- [ ] #3 Add localized default accessible labels across all 10 supported locales in packages/ui/src/locale/labels.ts for Clipboard, Editable, Marquee, DateField, ColorField, and Steps
- [ ] #4 Existing theme-classes, localisation, and docs tests pass without regressions
<!-- AC:END -->
