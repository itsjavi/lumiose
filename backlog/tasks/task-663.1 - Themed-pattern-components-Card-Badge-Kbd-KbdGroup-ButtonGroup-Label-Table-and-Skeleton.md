---
id: TASK-663.1
title: >-
  Themed pattern components: Card, Badge, Kbd, KbdGroup, ButtonGroup, Label,
  Table and Skeleton
status: To Do
assignee: []
created_date: '2026-12-30T23:36:21Z'
updated_date: '2026-12-31T11:43:18Z'
field_updated_at:
  content: '2026-12-31T11:43:18.776Z'
labels:
  - ui
  - dx
  - css
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-93
  - decision-106
parent_task_id: TASK-663
priority: medium
type: feature
ordinal: 656000
workflow_history:
  - at: '2026-12-30T23:36:24Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-93: these exist only as theme classes on hand-written HTML, missing from the README, llms.txt and the MCP tool, and Table and Skeleton need their ARIA copied by hand (doc-13 F6). They become themed components in the copy-in layer, not headless primitives.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each pattern has a themed component in the copy-in layer
- [ ] #2 Table renders its labelled, focusable scroll region and requires a label
- [ ] #3 Skeleton renders `aria-hidden` inside a busy status, as theming.md prescribes
- [ ] #4 Badge and the other variant styles take a typed `variant`
- [ ] #5 The README, llms.txt and the MCP index list them
<!-- AC:END -->
