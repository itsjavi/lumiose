---
id: TASK-703.1
title: 'Render prop infrastructure: merge, types and tag dispatch'
status: To Do
assignee: []
created_date: '2027-01-01T13:19:54Z'
labels:
  - ui
  - dx
dependencies: []
documentation:
  - doc-18
decisions:
  - decision-112
parent_task_id: TASK-703
type: feature
ordinal: 718000
workflow_history:
  - at: '2027-01-01T13:19:56Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Shared code every part uses (doc-18, "One element needs one set of props" and "Rendering and types"): defaults, then author props, then required wiring; class arrays and style objects merged; handlers chained latest caller first; refs and attachments combined with cleanup; lazy children evaluated once. Tag names go through <Dynamic> with a per-part allowed set and tag-literal typing; content props (innerHTML, textContent, srcdoc, component) never pass through; `render` never reaches the DOM. Record a size baseline first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A render helper covers the merge rules with unit tests for class, style, handlers, refs, attach, ids and children
- [ ] #2 Types accept an allowed tag literal or a function, infer the tag's attributes, and reject JSX element values (types test)
- [ ] #3 Server HTML, hydration and no-JS output are identical to today's when render is unset, and pnpm --filter @lumiose/ui size shows the measured cost
<!-- AC:END -->
