---
id: TASK-643
title: >-
  Extend Progress with circular ring SVG parts (Circle, CircleTrack,
  CircleRange)
status: Done
assignee:
  - '@agent'
created_date: '2026-12-29T08:03:21Z'
updated_date: '2026-12-29T09:03:41Z'
field_updated_at:
  status: '2026-12-29T08:49:08.322Z'
  assignee: '2026-12-29T08:25:11.292Z'
  content: '2026-12-29T09:03:41.247Z'
labels: []
milestone: m-18
dependencies: []
documentation:
  - packages/ui/DESIGN.md
  - doc-9
decisions:
  - decision-62
  - decision-90
  - decision-92
modified_files:
  - packages/ui/src/progress/progress.tsx
  - packages/ui/src/progress/progress.css
  - packages/ui/src/progress/progress.test.tsx
  - packages/ui/src/progress/progress.dom.test.tsx
  - packages/ui/src/progress/progress.types.test.tsx
  - packages/ui/src/index.ts
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/package.json
  - packages/ui/scripts/size.ts
  - packages/ui/docs/progress.md
  - packages/ui/docs/theming.md
  - examples/ui-e2e/src/routes/progress/page.stsx
  - examples/ui-e2e/src/islands/ProgressSignals.tsx
  - examples/ui-e2e/e2e/progress.e2e.ts
priority: high
type: feature
ordinal: 635000
workflow_history:
  - at: '2026-12-29T08:03:23Z'
    status: To Do
  - at: '2026-12-29T08:25:11Z'
    from: To Do
    status: In Progress
  - at: '2026-12-29T08:49:08Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Apps need circular progress indicators for dashboards, cards, and compact upload/status states without duplicating Progress.Root formatting, min/max, or indeterminate logic. Extending @lumiose/ui/progress with SVG ring parts backed by a visually-hidden native <progress> keeps <Progress.Label for> and zero-JS semantics intact while giving theme authors full headless control over stroke-linecap, thickness, indeterminate sweep, and forced-colors.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Add Progress.Circle, Progress.CircleTrack, and Progress.CircleRange to @lumiose/ui/progress, reusing Progress.Root (value, min, max, format, locale, getAriaValueText, --lu-value) with zero JS required
- [x] #2 Render a visually-hidden native <progress> inside Progress.Circle so Progress.Label for stays valid and automatically prevent Progress.Value inside Progress.Circle from double-announcing
- [x] #3 Support determinate (--lu-value, --lu-size, --lu-thickness) and indeterminate (value={null}) states in progress.css and .lu-progress-circle in default.css, respecting prefers-reduced-motion, forced-colors: active (stroke: currentColor), RTL, and 320px reflow
- [x] #4 Update packages/ui/docs/progress.md with circular live demo and API docs, regenerate llms.txt and /ui demos, and add unit, SSR, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Extend packages/ui/src/progress/progress.tsx with SVG Progress.Circle, Progress.CircleTrack, and Progress.CircleRange backed by a visually-hidden native <progress> and automatic double-announcement suppression for nested Progress.Value
2. Add packages/ui/src/progress/progress.css (@layer lu.core), export ./progress.css in package.json and styles.css, and add .lu-progress-circle styles in default.css (light, dark, forced-colors, reduced-motion, RTL, 320px reflow)
3. Update packages/ui/docs/progress.md with circular live demo and API docs, update packages/ui/scripts/size.ts, and regenerate llms.txt and /ui demos
4. Add unit, SSR, type, and WCAG 2.2 AA Playwright e2e/axe tests in examples/ui-e2e
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Landed on main as commit a76fe733 (cherry-picked cleanly from 5e0d0871). Verified progress unit/dom/types + theme-classes tests (22/22 passed on main), plus full @lumiose/ui test (127 files), typecheck, docs:check, ui-demos.test.ts, cli ui.test.ts, lint, and Playwright e2e/progress.e2e.ts (9/9 passed).

Visual verification in /ui/progress (light, dark, 390px, 0 console errors, 0 horizontal overflow): backlog/assets/task-643-progress-light.png, backlog/assets/task-643-progress-dark.png, backlog/assets/task-643-progress-phone.png
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Extended @lumiose/ui/progress with circular SVG ring parts (Progress.Circle, Progress.CircleTrack, Progress.CircleRange) backed by a visually-hidden native <progress> preserving <Progress.Label for>, automatic aria-hidden on nested Progress.Value, zero-JS core stylesheet progress.css, monochrome .lu-progress-circle theme styles (determinate, indeterminate, reduced-motion, forced-colors, RTL), docs/demos, and unit/DOM/type/Playwright WCAG 2.2 AA e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
