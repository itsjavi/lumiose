---
id: TASK-655
title: 'UI docs: state a WCAG 2.2 AA target with a dated coverage matrix'
status: To Do
assignee: []
created_date: '2026-12-30T23:35:59Z'
updated_date: '2026-12-30T23:38:39Z'
field_updated_at:
  content: '2026-12-30T23:38:39.346Z'
labels:
  - ui
  - a11y
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-98
  - decision-100
priority: high
type: docs
ordinal: 647000
workflow_history:
  - at: '2026-12-30T23:36:02Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The README says every component meets WCAG 2.2 AA, but no screen-reader pass was recorded (TASK-361, AC #2) and both reviews found failures (doc-13 F4, doc-14 finding 12). decision-98 replaces the claim with a target until the evidence exists.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The README and the skill say @lumiose/ui targets WCAG 2.2 AA and is tested with axe and the keyboard in Chromium
- [ ] #2 A dated coverage matrix lists what is tested where: axe rules, keyboard, browsers, screen readers, forced colours, reduced motion
- [ ] #3 Known open failures are linked from the matrix
- [ ] #4 The matrix says that Splitter's single-pointer alternative is the app's to provide
<!-- AC:END -->
