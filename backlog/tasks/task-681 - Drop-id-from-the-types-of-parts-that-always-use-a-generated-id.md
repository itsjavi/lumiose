---
id: TASK-681
title: Drop id from the types of parts that always use a generated id
status: Done
assignee: []
created_date: '2026-12-30T23:37:05Z'
updated_date: '2026-12-31T13:02:45Z'
field_updated_at:
  status: '2026-12-31T13:02:45.492Z'
  content: '2026-12-31T13:02:45.492Z'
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
  - at: '2026-12-31T11:46:49Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:48:58Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:02:45Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dialog.Popup spreads the caller's props and then sets its generated id (packages/ui/src/dialog/dialog.tsx:139-147), yet its type accepts `id`, so `<Dialog.Popup id="settings">` with `commandfor="settings"` elsewhere fails silently (doc-13 F20). decision-62 keeps generated ids for popups and panels.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every part that ignores a caller's id omits `id` from its props type
- [x] #2 A type test covers it
- [x] #3 The README's Ids section lists the same parts
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Audit generated ids and caller overrides, narrow only ignored props, and check the README and JSX type coverage against the implementation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Audited generated ids including shared parts and Field, Command and InlineAutocomplete. Added JSX checks for 39 rejected ids and accepted overrides. UI typecheck and docs:check passed. A consumer using the ui-e2e dependencies reported TS2322 only on Dialog.Popup, accepting Dialog.Trigger. 23 focused tests passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every part that ignores a caller's id (the popups of Dialog, Drawer, Popover, Tooltip, PreviewCard and Menu, NavigationMenu.Content, the Tabs/Accordion/Collapsible panels, Combobox Input/List/Popup, Slider thumbs, Progress/Meter tracks, Combobox and Field Root) omits `id` from its props type; JSX type tests check 39 rejected ids and the accepted overrides; README's Ids section lists the same parts. Checked: type tests, @lumiose/ui typecheck, 1,224 UI tests.
<!-- SECTION:FINAL_SUMMARY:END -->
