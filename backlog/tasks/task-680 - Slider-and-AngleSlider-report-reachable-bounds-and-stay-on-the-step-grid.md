---
id: TASK-680
title: 'Slider and AngleSlider: report reachable bounds and stay on the step grid'
status: To Do
assignee: []
created_date: '2026-12-30T23:37:03Z'
updated_date: '2026-12-30T23:38:55Z'
field_updated_at:
  content: '2026-12-30T23:38:55.230Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: bug
ordinal: 673000
workflow_history:
  - at: '2026-12-30T23:37:05Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
With non-crossing thumbs, each native range still exposes the full min and max while movement stops at the other thumb (doc-14 finding 14). AngleSlider with `step={11} defaultValue={359}` renders 3, off its step grid, which fails native validation without JavaScript and becomes 0 on upgrade (packages/ui/src/angle-slider/format.ts:43-61, doc-14 finding 11).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each Slider thumb exposes the bounds it can reach in the current collision mode
- [ ] #2 AngleSlider values always sit on the step grid, for steps that don't divide 360 and for fractional steps
- [ ] #3 Server HTML and the upgraded value agree
- [ ] #4 angle-slider.md documents the last reachable value
<!-- AC:END -->
