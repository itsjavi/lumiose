---
id: TASK-652
title: >-
  Run callers' native event handlers alongside the internal ones in Input,
  Switch, Select and Dialog
status: To Do
assignee: []
created_date: '2026-12-30T23:35:52Z'
updated_date: '2026-12-30T23:38:37Z'
field_updated_at:
  content: '2026-12-30T23:38:37.324Z'
labels:
  - ui
  - dx
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 644000
workflow_history:
  - at: '2026-12-30T23:35:54Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Input sets its own `on:input` after spreading the caller's props (packages/ui/src/input/input.tsx:57-67), so a caller's typed `on:input` is silently dropped. doc-14 (finding 7) found the same for Switch `on:change`, Select.Root `on:change` and Dialog.Popup `on:toggle`. Validation or analytics handlers disappear without an error.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A caller's `on:input`, `on:change` and `on:toggle` run together with the internal handlers of Input, Switch, Select and Dialog
- [ ] #2 Every other part that spreads props and then sets an `on:*` handler is checked and fixed the same way
- [ ] #3 Tests cover a caller's handler and the component's callback firing on the same event
- [ ] #4 The order of the two handlers is documented where it matters
<!-- AC:END -->
