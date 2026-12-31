---
id: TASK-679
title: >-
  Field: link the Description without JavaScript, and drop the label's for
  around groups
status: In Progress
assignee: []
created_date: '2026-12-30T23:37:00Z'
updated_date: '2026-12-31T00:36:27Z'
field_updated_at:
  status: '2026-12-31T00:28:18.687Z'
  content: '2026-12-31T00:36:27.545Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies:
  - TASK-690
documentation:
  - doc-13
  - doc-16
priority: medium
type: bug
ordinal: 672000
workflow_history:
  - at: '2026-12-30T23:37:02Z'
    status: To Do
  - at: '2026-12-31T00:28:18Z'
    from: To Do
    status: In Progress
    checked: {ac: [2]}
  - at: '2026-12-31T00:29:58Z'
    checked: {ac: [3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Without JavaScript a Field's control has no `aria-describedby` until field.script.ts runs, and field.md advises putting Descriptions before the control while its Anatomy and examples put them after (doc-13 F16). A Field around a RadioGroup or CheckboxGroup renders a `<label for>` that points at an id that doesn't exist (doc-13 F17).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Server HTML lists each Description in the control's `aria-describedby`, whatever the part order
- [x] #2 A Field that holds a group renders its label without `for`
- [x] #3 The Field page's advice and its examples agree
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Verify group label targets and evaluate server deferral for descriptions across native and compound controls. If later descriptions cannot be resolved consistently without affecting streaming, align Field examples and styling with the supported order and document that limit.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
TASK-651 registered groups without a single control. Direct labels before or after a group omit for, and the group continues to use aria-labelledby when its label precedes it. Verified by server and browser unit tests and the Field groups Chromium spec. A wrapper that serialized the label before the group needs the script to remove its stale for.

AC 1 remains open. The synchronous label approach can refresh an intact sibling element. It cannot reach an input that a compound control or wrapper already serialized into its own HTML. A promised hole makes an otherwise synchronous Suspense boundary flush its fallback, and editing arbitrary serialized HTML would bypass the normal attribute path. The server still links only earlier descriptions. The script links later ones. The page now shows the supported order in Anatomy, the email example, Styling and the no-JavaScript guidance. Regenerated the package references and the live Field demo.

Verified the live docs example in Chromium with JavaScript disabled at 1280 and 390 pixels in light and dark respectively. The textbox had the accessible description “We never share it.”, clicking Email focused it and submitting it empty triggered native valueMissing. All 14 CLI docs, example and website demo tests passed. The package docs check passed.

AC #1 waits on TASK-690 (deferred server attributes). The docs put Descriptions before the control and say later ones need JavaScript; AC #2 and #3 are met on main (f5218f30, 6c0009e9).
<!-- SECTION:NOTES:END -->
