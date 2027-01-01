---
id: TASK-703.4
title: Render and nativeButton on category B parts
status: To Do
assignee: []
created_date: '2027-01-01T13:20:01Z'
updated_date: '2027-01-01T13:20:14Z'
field_updated_at:
  content: '2027-01-01T13:20:14.558Z'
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
ordinal: 721000
workflow_history:
  - at: '2027-01-01T13:20:04Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Give every category B part in doc-18's appendix a function `render` that must return the native <button> or <a> with every prop forwarded. Button parts also take `nativeButton={false}`: the function may return another element and the part's script supplies role="button", tabindex, Enter (keydown) and Space (keyup) activation and aria-disabled handling. Document that such a trigger needs JavaScript (commandfor only works on a real button).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Each B part works with a design-system Button or router Link that forwards props, including commandfor, form and disabled behaviour
- [ ] #2 With nativeButton={false}, a div or link trigger has the button role, keyboard activation and disabled handling once its script runs, with e2e tests in Chromium, Firefox and WebKit
<!-- AC:END -->
