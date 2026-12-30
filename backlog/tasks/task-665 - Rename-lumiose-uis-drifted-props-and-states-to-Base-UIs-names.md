---
id: TASK-665
title: Rename @lumiose/ui's drifted props and states to Base UI's names
status: To Do
assignee: []
created_date: '2026-12-30T23:36:26Z'
updated_date: '2026-12-30T23:38:45Z'
field_updated_at:
  content: '2026-12-30T23:38:45.554Z'
labels:
  - ui
  - api
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-95
  - decision-62
  - decision-92
priority: high
type: enhancement
ordinal: 658000
workflow_history:
  - at: '2026-12-30T23:36:28Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-95. Editable's `onValueCommit` against `onValueCommitted`, Command's `loop` against `loopFocus` and `closeOnSelect` against `closeOnClick`, Steps' `data-state` beside boolean state attributes, and Editable's `onEditChange` plus the `onEditingChange` alias (doc-13 F7). A breaking 0.x change, so it lands before 1.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An inventory of every name that departs from Base UI's conventions is recorded on this task
- [ ] #2 The renames land without aliases, with tests, docs and a changelog entry
- [ ] #3 Editable has `editing` and `onEditingChange` only
- [ ] #4 packages/ui/DESIGN.md states the naming rule
<!-- AC:END -->
