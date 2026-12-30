---
id: TASK-659
title: 'Command: disabled links don''t navigate before the script loads'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:09Z'
updated_date: '2026-12-30T23:38:41Z'
field_updated_at:
  content: '2026-12-30T23:38:41.772Z'
labels:
  - ui
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: bug
ordinal: 651000
workflow_history:
  - at: '2026-12-30T23:36:11Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A disabled Command.LinkItem keeps its `href` and only gets `tabindex="-1"` (packages/ui/src/command/command.tsx:483-499), so before the script loads a click navigates, and disabling the Root doesn't help. Enabled links are skipped by Tab until then (doc-14 finding 6).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A disabled LinkItem, or any item in a disabled Root, renders without a navigable href before upgrade
- [ ] #2 Enabled items are reachable with Tab before the script loads
- [ ] #3 The Command page's Without JavaScript section matches
<!-- AC:END -->
