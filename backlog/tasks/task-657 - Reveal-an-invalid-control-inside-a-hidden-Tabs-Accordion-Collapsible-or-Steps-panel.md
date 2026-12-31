---
id: TASK-657
title: >-
  Reveal an invalid control inside a hidden Tabs, Accordion, Collapsible or
  Steps panel
status: Done
assignee: []
created_date: '2026-12-30T23:36:04Z'
updated_date: '2026-12-31T00:56:17Z'
field_updated_at:
  status: '2026-12-31T00:56:17.071Z'
  content: '2026-12-31T00:56:17.071Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 649000
workflow_history:
  - at: '2026-12-30T23:36:07Z'
    status: To Do
  - at: '2026-12-31T00:49:39Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:54:15Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:56:17Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A required field in an inactive tab blocks submission: the browser rejects the form, Field's script tries to focus the hidden control, and the error shows in a hidden panel, so Save looks broken (doc-14 finding 2, reproduced). Without the tab script there is no way to reveal it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Submitting a form with an invalid control in a hidden panel selects or opens that panel and focuses the control
- [x] #2 This works for Tabs, Accordion, Collapsible and Steps
- [x] #3 The error text is visible and linked after the reveal
- [x] #4 The pages describe the behaviour and its no-JS limit
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Ask the first invalid control's containing panels to reveal it from the outside in, using existing selection and native toggle paths. Cover all four panels, nested order, first-invalid focus, inline error linkage and silent checks with DOM and browser tests. Document the no-script limit and regenerate package docs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Field dispatches the private lu-field-reveal event before focusing a submit or server error. The lu- prefix distinguishes it from public events. Ancestors register open callbacks, including native details through the shared panel listener. Field orders them by containment so inner panels measure and report changes after outer panels open. Only the event type is shared, avoiding a new script request on panel-only pages. Tabs uses its usual selection and respects disabled tabs. Steps can advance through linear mode, like Next, to avoid stranding a required control. Native toggles and change events update bindings. No values are disabled or discarded. Without JavaScript a hidden required control can block submission, documented on all five pages. Chromium dev and build checked all four bindings, focus, error text and linkage, silent checks, nested first-error order and the no-script limit. The final reveal spec passed all 12 cases. Wider panel and Field runs passed 150, skipped four dev-only script-count checks. UI package passed 1166 tests, documentation passed 17, type checks, docs generation and lint passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: before focusing the first invalid control, field.script.ts dispatches a private bubbling `lu-field-reveal` event; Tabs selects the tab holding it, Accordion and Collapsible open their panel, Steps moves to its step (also past linear steps), outermost first for nested panels, through each component's normal events so bindings follow. Disabled tabs keep their restriction. Field, Tabs, Accordion, Collapsible and Steps pages describe the reveal and that nothing can reveal a hidden panel without JavaScript. Removed the Tabs bullet from accessibility.md. Checked: DOM tests per container, field-reveal e2e incl. JavaScript off (12), panel and Field e2e (103 passed after rebase), 1,190 UI tests. Screenshot: backlog/assets/task-657-panels.png.
<!-- SECTION:FINAL_SUMMARY:END -->
