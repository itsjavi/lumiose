---
id: TASK-692
title: >-
  ui: keep part listeners stable across prop changes, and test that callers'
  handlers are chained
status: To Do
assignee: []
created_date: '2026-12-31T00:36:30Z'
labels:
  - ui
  - dx
  - test
milestone: m-19
dependencies: []
priority: low
type: enhancement
ordinal: 685000
workflow_history:
  - at: '2026-12-31T00:36:32Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-652 composes callers' handlers with the parts' own through `chained()` in packages/ui/src/batched.ts. Two follow-ups from it: the spread re-reads every getter when any prop changes, so the combined listeners are removed and added again on each change (already true with `batched()`); and nothing stops a new part from setting an `on:x` after spreading caller props without `chained()`, which reintroduces the dropped-handler bug.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A part's combined listener is replaced only when the caller's handler or the part's own changes, with a test counting listener changes
- [ ] #2 A static test fails when a part sets an `on:*` handler after spreading caller props without `chained()`
<!-- AC:END -->
