---
id: TASK-687
title: Check where focus goes when a focused row leaves a virtual list
status: To Do
assignee: []
created_date: '2026-12-30T23:37:20Z'
updated_date: '2026-12-30T23:39:00Z'
field_updated_at:
  content: '2026-12-30T23:39:00.013Z'
labels:
  - ui
  - a11y
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: low
type: spike
ordinal: 680000
workflow_history:
  - at: '2026-12-30T23:37:22Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The virtual components keep focus pinned while scrolling, but removing or filtering out the focused row may drop focus to the body, and VirtualTable documents no `keepFocused` (packages/ui/src/virtualizer/virtual.tsx:353-412, 522-547). Suspected by doc-14, not reproduced.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Removing, filtering and fast scrolling past a focused row are tested
- [ ] #2 Focus lands on a defined element in each case, as the virtual pages document
<!-- AC:END -->
