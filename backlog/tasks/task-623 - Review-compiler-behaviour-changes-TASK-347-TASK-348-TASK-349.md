---
id: TASK-623
title: Review compiler behaviour changes (TASK-347, TASK-348, TASK-349)
status: To Do
assignee: []
created_date: '2026-12-26T00:54:27Z'
updated_date: '2026-12-26T00:55:14Z'
field_updated_at:
  content: '2026-12-26T00:55:14.082Z'
labels: []
dependencies: []
priority: low
ordinal: 615000
workflow_history:
  - at: '2026-12-26T00:54:29Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Restored from archived doc-10 (P11). Three compiler fixes changed what code means and were listed for owner review: (1) destructuring props in a component body is reactive (no LUM2001); (2) a spread with no content of its own renders props.children and never writes children as an attribute; (3) useId(), ref(), signal(), createContext() and getAbortSignal() no longer count as reactive reads for LUM2001.
<!-- SECTION:DESCRIPTION:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-26T00:55:14Z

> Keep all three compiler behaviour changes from TASK-347, TASK-348 and TASK-349 (reactive body props destructuring, spread rendering props.children, and excluding signal/ref/useId/createContext/getAbortSignal from LUM2001)?
<!-- SECTION:QUESTIONS:END -->
