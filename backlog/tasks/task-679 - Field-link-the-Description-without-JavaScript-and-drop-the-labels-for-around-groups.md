---
id: TASK-679
title: >-
  Field: link the Description without JavaScript, and drop the label's for
  around groups
status: To Do
assignee: []
created_date: '2026-12-30T23:37:00Z'
updated_date: '2026-12-30T23:38:54Z'
field_updated_at:
  content: '2026-12-30T23:38:54.570Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
priority: medium
type: bug
ordinal: 672000
workflow_history:
  - at: '2026-12-30T23:37:02Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Without JavaScript a Field's control has no `aria-describedby` until field.script.ts runs, and field.md advises putting Descriptions before the control while its Anatomy and examples put them after (doc-13 F16). A Field around a RadioGroup or CheckboxGroup renders a `<label for>` that points at an id that doesn't exist (doc-13 F17).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Server HTML lists each Description in the control's `aria-describedby`, whatever the part order
- [ ] #2 A Field that holds a group renders its label without `for`
- [ ] #3 The Field page's advice and its examples agree
<!-- AC:END -->
