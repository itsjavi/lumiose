---
id: TASK-666
title: 'Report LUM4002 only when a client: directive is present'
status: In Progress
assignee: []
created_date: '2026-12-30T23:36:29Z'
updated_date: '2026-12-31T00:45:56Z'
field_updated_at:
  content: '2026-12-31T00:45:56.901Z'
  status: '2026-12-31T00:45:56.901Z'
labels:
  - compiler
  - diagnostics
  - dx
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: medium
type: bug
ordinal: 659000
workflow_history:
  - at: '2026-12-30T23:36:31Z'
    status: To Do
  - at: '2026-12-31T00:45:56Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A wrong callback type on a component without a `client:*` directive, such as `<Select.Root onValueChange={(v: number) => v} />`, reports LUM4002 "An island prop is not serializable". A component's prop type is the union of its island and non-island props, and TypeScript blames the island branch (doc-13 F8). The message sends people and agents the wrong way.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Without a `client:*` directive, a mistyped prop reports the TypeScript error for the component's own props
- [ ] #2 With a directive, LUM4002 still reports unserializable props
- [ ] #3 A test covers both
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Reproduce the four JSX prop cases in the CLI. Try narrowing the JSX union first, then guard diagnostic mapping in the CLI and editor if needed. Verify the cases in a real app, update the error page and run targeted checks.
<!-- SECTION:PLAN:END -->
