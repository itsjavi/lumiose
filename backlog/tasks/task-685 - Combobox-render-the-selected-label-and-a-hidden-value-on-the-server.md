---
id: TASK-685
title: 'Combobox: render the selected label and a hidden value on the server'
status: Done
assignee: []
created_date: '2026-12-30T23:37:15Z'
updated_date: '2026-12-31T19:29:36Z'
field_updated_at:
  content: '2026-12-31T19:29:36.114Z'
  status: '2026-12-31T19:29:36.114Z'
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
  - at: '2026-12-31T19:28:18Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T19:29:36Z'
    from: To Do
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-103 reopens decision-62's limit: without JavaScript the input is empty even with `defaultValue` and the form gets no value, and with JavaScript the label pops in on load (doc-13 F11).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Server HTML shows the selected item's label in the input
- [x] #2 Without JavaScript the form submits the selected value through a hidden named input
- [x] #3 The element removes the hidden input when it upgrades, so the value is never sent twice
- [x] #4 combobox.md's Without JavaScript section matches
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Since TASK-665, Combobox's `getItemLabel` is named `itemToStringLabel` (Base UI's name); the server-rendered label uses it.

Part of TASK-695 (decision-107): the label pop-in on load is a visible swap the new rule forbids.

Implemented the selection handoff from TASK-695 Q1. The input and chips share deferred labels from Item label or text, including later and async markup, with itemToStringLabel for unmounted options. Each selected value has a hidden input in selection order. The script drops the fallback names before registering the form control so Chromium can restore back-navigation state, then removes the controls and takes over submission. An early search stays separate from the selection through island hydration.

Chromium dev and production checked submission with and without JavaScript, an early search, island bindings, reset and back navigation. The no-JS form submitted city=lis&tags=ui even after typing Berlin and docs. No layout shifts or accepted differences on /combobox or /combobox/island in light or dark. Updated the component, installation and accessibility docs, capability matrix and generated files.

390px [light without JS](../assets/task-685-no-js-light.png) · [light upgraded](../assets/task-685-js-light.png) · [dark without JS](../assets/task-685-no-js-dark.png) · [dark upgraded](../assets/task-685-js-dark.png).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Without JavaScript, Combobox renders the selected label in its input, or chips for a multiple selection with the remove buttons' space reserved, and one hidden named input per selected value, so the form submits the selection; the element removes those inputs before taking over submission on upgrade, so values are never sent twice. Text typed before the upgrade stays as the filter query and the selection is unchanged. Checked: 1,321 UI tests, the Combobox/Autocomplete/Form e2e with JavaScript on and off, the parity check (/combobox: 0 layout shift in dev and build). Screenshot: backlog/assets/task-685-no-js-light.png.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T19:14:07Z

> What should Combobox render on the server without JavaScript?

Answered 2026-12-31T19:14:08Z

> User, 2026-12-31 (TASK-695 Q1): the selected label, or chips for multiple with their remove buttons' space reserved, and a hidden named input per selected value, which the element removes on upgrade. Text typed before upgrade stays as the filter query; the selection is unchanged.
<!-- SECTION:QUESTIONS:END -->
