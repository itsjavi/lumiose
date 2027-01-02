---
id: TASK-703.1
title: 'Render prop infrastructure: merge, types and tag dispatch'
status: In Progress
assignee:
  - '@codex'
created_date: '2027-01-01T13:19:54Z'
updated_date: '2027-01-02T18:45:26Z'
field_updated_at:
  status: '2027-01-02T18:42:35.880Z'
  assignee: '2027-01-02T18:42:35.880Z'
  content: '2027-01-02T18:45:26.213Z'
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
  - at: '2027-01-02T18:42:35Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T18:45:26Z'
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Shared code every part uses (doc-18, "One element needs one set of props" and "Rendering and types"): defaults, then author props, then required wiring; class arrays and style objects merged; handlers chained latest caller first; refs and attachments combined with cleanup; lazy children evaluated once. Tag names go through <Dynamic> with a per-part allowed set and tag-literal typing; content props (innerHTML, textContent, srcdoc, component) never pass through; `render` never reaches the DOM. Record a size baseline first.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A render helper covers the merge rules with unit tests for class, style, handlers, refs, attach, ids and children
- [x] #2 Types accept an allowed tag literal or a function, infer the tag's attributes, and reject JSX element values (types test)
- [ ] #3 Server HTML, hydration and no-JS output are identical to today's when render is unset, and pnpm --filter @lumiose/ui size shows the measured cost
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Capture the UI size baseline, implement typed rendering, safe merging and tests, then measure the integrated cost.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Baseline from the UI size report, Brotli kB of island code excluding Lumiose: Button 0.41, Dialog 2.56, Menu 6.99, Tooltip 3.82.

Added a typed dispatch helper. Dynamic receives compiled tag functions to claim existing markup during hydration. Four merge, typing and server tests passed. A scaffolded app showed default, tag and function headings in Chromium with JavaScript on and off, without diagnostics. Integrated size and hydration checks follow once parts use it.
<!-- SECTION:NOTES:END -->
