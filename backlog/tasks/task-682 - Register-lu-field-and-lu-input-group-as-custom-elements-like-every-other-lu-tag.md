---
id: TASK-682
title: >-
  Register lu-field and lu-input-group as custom elements like every other lu-*
  tag
status: To Do
assignee: []
created_date: '2026-12-30T23:37:07Z'
updated_date: '2026-12-30T23:38:56Z'
field_updated_at:
  content: '2026-12-30T23:38:56.654Z'
labels:
  - ui
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-94
priority: low
type: task
ordinal: 675000
workflow_history:
  - at: '2026-12-30T23:37:10Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Field and InputGroup render `lu-*` tags that aren't registered. Their behaviour comes from document listeners and a MutationObserver on the whole document (packages/ui/src/input-group/input-group.script.ts:106-142, packages/ui/src/field/field.script.ts:450), while every other `lu-*` tag is a defined element (doc-13 section 2). decision-94 keeps the elements as an implementation detail, and this makes the tags mean one thing.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `customElements.get("lu-field")` and `customElements.get("lu-input-group")` return their classes
- [ ] #2 Their behaviour no longer needs a document-wide MutationObserver
- [ ] #3 Field's form integration, including the requestSubmit and reportValidity wrappers, keeps working
<!-- AC:END -->
