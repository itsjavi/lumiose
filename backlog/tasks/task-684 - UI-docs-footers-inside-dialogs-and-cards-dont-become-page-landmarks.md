---
id: TASK-684
title: 'UI docs: footers inside dialogs and cards don''t become page landmarks'
status: To Do
assignee: []
created_date: '2026-12-30T23:37:12Z'
updated_date: '2026-12-30T23:38:57Z'
field_updated_at:
  content: '2026-12-30T23:38:57.980Z'
labels:
  - ui
  - a11y
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: low
type: docs
ordinal: 677000
workflow_history:
  - at: '2026-12-30T23:37:15Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The docs examples and the theme put `<footer>` inside Dialog, Popover, Drawer and Card, which the accessibility tree exposes as `contentinfo` (doc-13 F18). Next to a site footer that makes a duplicate landmark.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Docs examples and theming.md use an element that isn't a landmark for these footers
- [ ] #2 The theme styles that element
<!-- AC:END -->
