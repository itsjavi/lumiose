---
id: TASK-690
title: >-
  Server rendering: let a part write an attribute after its later siblings have
  rendered
status: To Do
assignee: []
created_date: '2026-12-31T00:36:23Z'
labels:
  - runtime
  - ssr
  - ui
milestone: m-19
dependencies: []
documentation:
  - doc-16
priority: low
type: feature
ordinal: 683000
workflow_history:
  - at: '2026-12-31T00:36:26Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-679 (Field) found that a server-rendered control cannot list Descriptions rendered after it in `aria-describedby`, and a Label written before its control cannot know an `id` given to that control: compiled templates write an element's attributes before later siblings render (packages/lumiose/src/server/ssr.ts). TASK-651 worked around the Label case by re-rendering earlier label shells by identity, which cannot reach controls already serialized inside compound parts; promise-based deferral changes streaming. A framework mechanism for deferred attributes (resolved once the enclosing component has rendered its children, without changing streaming or hydration markers) would let @lumiose/ui link parts in any order without JavaScript.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A component can write an attribute whose value is read after its synchronous siblings in the same parent have rendered
- [ ] #2 Streaming, Suspense boundaries and island hydration markers are unchanged, with tests
- [ ] #3 Field links Descriptions rendered after its control without JavaScript, closing TASK-679 AC #1
<!-- AC:END -->
