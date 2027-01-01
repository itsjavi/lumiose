---
id: TASK-703.3
title: Render on category A parts
status: To Do
assignee: []
created_date: '2027-01-01T13:19:59Z'
updated_date: '2027-01-01T13:20:13Z'
field_updated_at:
  content: '2027-01-01T13:20:13.761Z'
labels:
  - ui
  - dx
dependencies:
  - TASK-703.1
  - TASK-703.2
documentation:
  - doc-18
decisions:
  - decision-112
parent_task_id: TASK-703
type: feature
ordinal: 720000
workflow_history:
  - at: '2027-01-01T13:20:01Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Give every category A part in doc-18's appendix `render` (tag or function): start with titles (Dialog, Drawer, Popover, Toast, Alert, Steps, Accordion.Header keeping aria-level) and Tooltip.Trigger as a link (TASK-544), then content, lists, items, groups, icons and indicators.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each category A part renders its default, a tag and a function result with its ids, ARIA, class and wiring intact, tested on the server, after hydration and without JS
- [ ] #2 Tooltip.Trigger render="a" and a router-link function give a link with a tooltip, one focus stop and no nested button
<!-- AC:END -->
