---
id: TASK-703.5
title: Render in themed copies, docs and gallery
status: To Do
assignee: []
created_date: '2027-01-01T13:20:04Z'
updated_date: '2027-01-01T13:20:15Z'
field_updated_at:
  content: '2027-01-01T13:20:15.360Z'
labels:
  - ui
  - dx
dependencies:
  - TASK-703.3
  - TASK-703.4
documentation:
  - doc-18
decisions:
  - decision-112
parent_task_id: TASK-703
type: feature
ordinal: 722000
workflow_history:
  - at: '2027-01-01T13:20:06Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Themed copy-in components forward render and nativeButton to their headless parts and keep their classes; each component page documents render in its API table; a Composition page in packages/ui/docs explains the forms, the merge rules, islands (functions stay inside the island; tag names cross) and styling state without a state argument; the /ui gallery shows a heading level change, a tooltip on a link and a router-link trigger.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Themed wrappers pass render and nativeButton through, with tests
- [ ] #2 Component pages, the Composition page and llms output are regenerated and docs:check passes
- [ ] #3 Gallery examples for a heading level, a tooltip on a link and a router-link trigger work with and without JavaScript where decision-112 says they should
<!-- AC:END -->
