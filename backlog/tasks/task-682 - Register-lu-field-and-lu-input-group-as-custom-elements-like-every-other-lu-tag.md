---
id: TASK-682
title: >-
  Register lu-field and lu-input-group as custom elements like every other lu-*
  tag
status: Done
assignee: []
created_date: '2026-12-30T23:37:07Z'
updated_date: '2026-12-31T13:02:46Z'
field_updated_at:
  status: '2026-12-31T13:02:46.384Z'
  content: '2026-12-31T13:02:46.384Z'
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
  - at: '2026-12-31T11:49:07Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:51:50Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:02:46Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Field and InputGroup render `lu-*` tags that aren't registered. Their behaviour comes from document listeners and a MutationObserver on the whole document (packages/ui/src/input-group/input-group.script.ts:106-142, packages/ui/src/field/field.script.ts:450), while every other `lu-*` tag is a defined element (doc-13 section 2). decision-94 keeps the elements as an implementation detail, and this makes the tags mean one thing.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 `customElements.get("lu-field")` and `customElements.get("lu-input-group")` return their classes
- [x] #2 Their behaviour no longer needs a document-wide MutationObserver
- [x] #3 Field's form integration, including the requestSubmit and reportValidity wrappers, keeps working
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Compare Field, Form and InputGroup unit and browser tests before and after registration. Scope listeners and observers to connected elements and their ancestor fieldsets, retaining page-level submit handling and server error focus.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Both light-DOM elements register once and disconnect local observers, including ancestor fieldsets. Kept document submit, invalid and reset handling and bubbling edits after island validation. Before and after: 50 unit tests passed each time. Chromium dev and production: 119 passed before, 121 after, one dev-only script-count skip each. Added dynamic registration, nested fieldset and reconnect coverage. Typecheck and docs:check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
`lu-field` and `lu-input-group` are defined light-DOM custom elements; their per-instance setup runs in connected/disconnected callbacks and their observers are scoped to the element instead of the whole document. Field's form integration (requestSubmit/reportValidity wrappers, invalid handling, the reveal event, label re-linking) is unchanged. Checked: 50 Field/Form/InputGroup unit tests and 121 Chromium e2e before and after, 1,224 UI tests.
<!-- SECTION:FINAL_SUMMARY:END -->
