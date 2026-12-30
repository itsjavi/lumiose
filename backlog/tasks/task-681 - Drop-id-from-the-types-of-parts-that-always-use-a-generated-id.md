---
id: TASK-681
title: Drop id from the types of parts that always use a generated id
status: To Do
assignee: []
created_date: '2026-12-30T23:37:05Z'
updated_date: '2026-12-30T23:38:55Z'
field_updated_at:
  content: '2026-12-30T23:38:55.951Z'
labels:
  - ui
  - dx
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-62
priority: low
type: bug
ordinal: 674000
workflow_history:
  - at: '2026-12-30T23:37:07Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dialog.Popup spreads the caller's props and then sets its generated id (packages/ui/src/dialog/dialog.tsx:139-147), yet its type accepts `id`, so `<Dialog.Popup id="settings">` with `commandfor="settings"` elsewhere fails silently (doc-13 F20). decision-62 keeps generated ids for popups and panels.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every part that ignores a caller's id omits `id` from its props type
- [ ] #2 A type test covers it
- [ ] #3 The README's Ids section lists the same parts
<!-- AC:END -->
