---
id: TASK-642
title: Consolidate --lu-icon-* tokens and add M18 SVG mask icons and localized labels
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:02:47Z'
updated_date: '2026-12-29T08:37:14Z'
field_updated_at:
  status: '2026-12-29T08:37:14.829Z'
  assignee: '2026-12-29T08:25:08.674Z'
  content: '2026-12-29T08:37:14.830Z'
labels: []
milestone: m-18
dependencies: []
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-62
  - decision-90
  - decision-92
modified_files:
  - packages/ui/src/themes/default.css
  - packages/ui/src/locale/labels.ts
  - packages/ui/src/locale/labels.test.ts
  - packages/ui/src/themes/theme-classes.test.ts
priority: high
type: enhancement
ordinal: 634000
workflow_history:
  - at: '2026-12-29T08:02:49Z'
    status: To Do
  - at: '2026-12-29T08:25:08Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T08:37:14Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
M18 introduces six new 16x16 UI icons and built-in accessible labels across Clipboard, ColorField, DateField, Editable, Marquee, and Steps. Consolidating the existing scattered --lu-icon-* declarations into the single :where(html) icon block in default.css and adding the new icons and locale strings up front prevents merge conflicts and keeps icon weight, forced-colors support, and localization consistent across every M18 primitive.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Consolidate existing --lu-icon-info, --lu-icon-warning, --lu-icon-alert, --lu-icon-eye, and --lu-icon-eye-off declarations into the top :where(html) icon block in packages/ui/src/themes/default.css while keeping non-colour tokens out of :root
- [x] #2 Add the 6 new 16x16 stroke-1.5 SVG mask tokens (--lu-icon-copy, --lu-icon-calendar, --lu-icon-clock, --lu-icon-pencil, --lu-icon-pause, --lu-icon-play) in packages/ui/src/themes/default.css
- [x] #3 Add localized default accessible labels across all 10 supported locales in packages/ui/src/locale/labels.ts for Clipboard, Editable, Marquee, DateField, ColorField, and Steps
- [x] #4 Existing theme-classes, localisation, and docs tests pass without regressions
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Consolidate existing --lu-icon-info/warning/alert/eye/eye-off tokens into the top :where(html) icon block in packages/ui/src/themes/default.css
2. Add the 6 new 16x16 stroke-1.5 SVG mask tokens (--lu-icon-copy, --lu-icon-calendar, --lu-icon-clock, --lu-icon-pencil, --lu-icon-pause, --lu-icon-play)
3. Add localized default label helpers across all 10 locales in packages/ui/src/locale/labels.ts for Clipboard, Editable, Marquee, DateField, ColorField, and Steps
4. Add/update unit tests and verify theme, locale, typecheck, lint, and docs:check
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit 563d0bff (cherry-picked from 49a13c63). Verified labels.test.ts and theme-classes.test.ts (32/32 passed on main), plus full @lumiose/ui test (126/126 files, 953 tests), typecheck, docs:check, oxfmt, and oxlint in subagent worktree.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Consolidated all 20 --lu-icon-* SVG mask tokens into the top :where(html) block of default.css (adding copy, calendar, clock, pencil, pause, and play), added 6 localized default label helpers across all 10 locales in packages/ui/src/locale/labels.ts, and added unit tests verifying icon placement/format and BCP 47 locale resolution.
<!-- SECTION:FINAL_SUMMARY:END -->
