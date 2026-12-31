---
id: TASK-685
title: 'Combobox: render the selected label and a hidden value on the server'
status: To Do
assignee: []
created_date: '2026-12-30T23:37:15Z'
updated_date: '2026-12-31T13:30:44Z'
field_updated_at:
  content: '2026-12-31T13:30:44.686Z'
labels:
  - ui
  - forms
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-103
  - decision-62
  - decision-107
priority: low
type: enhancement
ordinal: 678000
workflow_history:
  - at: '2026-12-30T23:37:17Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-103 reopens decision-62's limit: without JavaScript the input is empty even with `defaultValue` and the form gets no value, and with JavaScript the label pops in on load (doc-13 F11).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Server HTML shows the selected item's label in the input
- [ ] #2 Without JavaScript the form submits the selected value through a hidden named input
- [ ] #3 The element removes the hidden input when it upgrades, so the value is never sent twice
- [ ] #4 combobox.md's Without JavaScript section matches
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Since TASK-665, Combobox's `getItemLabel` is named `itemToStringLabel` (Base UI's name); the server-rendered label uses it.

Part of TASK-695 (decision-107): the label pop-in on load is a visible swap the new rule forbids.
<!-- SECTION:NOTES:END -->
