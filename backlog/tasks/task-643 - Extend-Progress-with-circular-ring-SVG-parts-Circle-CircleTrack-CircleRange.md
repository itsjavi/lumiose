---
id: TASK-643
title: >-
  Extend Progress with circular ring SVG parts (Circle, CircleTrack,
  CircleRange)
status: To Do
assignee: []
created_date: '2026-12-29T08:03:21Z'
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
priority: high
type: feature
ordinal: 635000
workflow_history:
  - at: '2026-12-29T08:03:23Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Apps need circular progress indicators for dashboards, cards, and compact upload/status states without duplicating Progress.Root formatting, min/max, or indeterminate logic. Extending @lumiose/ui/progress with SVG ring parts backed by a visually-hidden native <progress> keeps <Progress.Label for> and zero-JS semantics intact while giving theme authors full headless control over stroke-linecap, thickness, indeterminate sweep, and forced-colors.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Add Progress.Circle, Progress.CircleTrack, and Progress.CircleRange to @lumiose/ui/progress, reusing Progress.Root (value, min, max, format, locale, getAriaValueText, --lu-value) with zero JS required
- [ ] #2 Render a visually-hidden native <progress> inside Progress.Circle so Progress.Label for stays valid and automatically prevent Progress.Value inside Progress.Circle from double-announcing
- [ ] #3 Support determinate (--lu-value, --lu-size, --lu-thickness) and indeterminate (value={null}) states in progress.css and .lu-progress-circle in default.css, respecting prefers-reduced-motion, forced-colors: active (stroke: currentColor), RTL, and 320px reflow
- [ ] #4 Update packages/ui/docs/progress.md with circular live demo and API docs, regenerate llms.txt and /ui demos, and add unit, SSR, type, and WCAG 2.2 AA Playwright e2e/axe tests
<!-- AC:END -->
