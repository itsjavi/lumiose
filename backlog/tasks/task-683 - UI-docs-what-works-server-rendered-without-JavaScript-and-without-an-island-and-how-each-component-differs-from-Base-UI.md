---
id: TASK-683
title: >-
  UI docs: what works server-rendered, without JavaScript and without an island,
  and how each component differs from Base UI
status: To Do
assignee: []
created_date: '2026-12-30T23:37:10Z'
updated_date: '2026-12-30T23:38:57Z'
field_updated_at:
  content: '2026-12-30T23:38:57.322Z'
labels:
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: docs
ordinal: 676000
workflow_history:
  - at: '2026-12-30T23:37:12Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Whether a component is server-rendered, works without JavaScript, works without an island or keeps a signal in sync are four separate questions, answered page by page today: Tabs can't switch without JavaScript, Combobox can't submit, a lone Toggle needs an island. The differences from Base UI (no render prop, no Portal or Positioner, a native single Select) are spread across the pages (doc-14 section 6).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Installation has a matrix of those four capabilities for every component
- [ ] #2 A per-component table lists the differences from Base UI
- [ ] #3 The skill and the MCP index carry the matrix
<!-- AC:END -->
