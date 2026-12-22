---
id: TASK-207
title: 'Agent evals: 3 repeats per frontier model'
status: To Do
assignee: []
created_date: '2026-10-10T22:41:00Z'
updated_date: '2026-12-22T03:57:12Z'
field_updated_at:
  assignee: '2026-12-22T03:54:04.163Z'
  content: '2026-12-22T03:57:12.618Z'
labels:
  - evals
  - positioning
milestone: m-5
dependencies: []
priority: medium
ordinal: 209000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-37 (positioning, approved by the user 2026-10-11; notes in .local/positioning/): the agent numbers go on the landing only after 3 repeats per model, published with method and caveats. Same matrix as the 2026-10-09 run (20 tasks x 6 configurations, medium effort, baseline ablation, Lumiose pinned to one revision). About $25 of subscription quota.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A committed results file with 3 runs per configuration
- [ ] #2 doc-5 and the eval viewer summarise pass rate, first-check pass rate, turns and cost per task, with variance across runs
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:12Z

> May this eval run happen? It costs money, and evals are on hold unless a port shows agents struggling (decision-70). If they resume, this one goes first, because TASK-243 needs its results.
<!-- SECTION:QUESTIONS:END -->
