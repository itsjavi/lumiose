---
id: TASK-660
title: 'Editable.Preview: a role, a name and an editing cue'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:12Z'
updated_date: '2026-12-30T23:38:42Z'
field_updated_at:
  content: '2026-12-30T23:38:42.422Z'
labels:
  - ui
  - a11y
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: high
type: bug
ordinal: 652000
workflow_history:
  - at: '2026-12-30T23:36:14Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Editable.Preview renders `<span data-preview tabindex="0">` (packages/ui/src/editable/editable.tsx:384): a focusable element with role generic, no link to the label (the label's `for` points at the hidden input), and nothing that says it can be edited, beside an Edit button that does the same (doc-13 F5, checked in the accessibility tree).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Screen readers get a role, the label's name and the fact that it is editable for the preview, or the preview leaves the tab order and EditTrigger carries the name
- [ ] #2 At rest there is one tab stop per action
- [ ] #3 axe and an accessibility-tree test cover it
- [ ] #4 The Editable page's Keyboard and focus section matches
<!-- AC:END -->
