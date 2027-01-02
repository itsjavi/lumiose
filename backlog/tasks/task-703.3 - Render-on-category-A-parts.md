---
id: TASK-703.3
title: Render on category A parts
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:19:59Z'
updated_date: '2027-01-02T19:45:20Z'
field_updated_at:
  status: '2027-01-02T19:06:08.035Z'
  assignee: '2027-01-02T18:48:19.941Z'
  content: '2027-01-02T19:45:20.946Z'
labels:
  - ui
  - dx
dependencies:
  - TASK-703.1
  - TASK-703.2
documentation:
  - doc-18
decisions:
  - decision-112
modified_files:
  - packages/ui/src/composition.test.tsx
  - examples/ui-e2e/e2e/composition.e2e.ts
  - packages/ui/src/otp-field/otp-field.script.ts
parent_task_id: TASK-703
type: feature
ordinal: 720000
workflow_history:
  - at: '2027-01-01T13:20:01Z'
    status: To Do
  - at: '2027-01-02T18:48:19Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T18:53:13Z'
    checked: {ac: [2]}
  - at: '2027-01-02T19:06:08Z'
    from: In Progress
    status: Done
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Give every category A part in doc-18's appendix `render` (tag or function): start with titles (Dialog, Drawer, Popover, Toast, Alert, Steps, Accordion.Header keeping aria-level) and Tooltip.Trigger as a link (TASK-544), then content, lists, items, groups, icons and indicators.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each category A part renders its default, a tag and a function result with its ids, ARIA, class and wiring intact, tested on the server, after hydration and without JS
- [x] #2 Tooltip.Trigger render="a" and a router-link function give a link with a tooltip, one focus stop and no nested button
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply the common dispatch to the appendix inventory, preserve native defaults and test tags and callbacks on the server and in islands.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Applied typed tag and function renderers to the appendix inventory, including aliases. Preserved live placement spreads and both refs. Five server composition tests and three element-type tests passed. Linux Chromium dev tested JS-off markup, links, focus across hydration and shared actions. A focus test caught a deferred Dynamic claiming a sibling out of order. Synchronous claiming fixed it. Full inventory verification pending.

Built an isolated island from the appendix. Checked all 117 generic parts in their component contexts with the default tag, a tag literal and a forwarding function. The server emitted all three sets. Linux Chromium found the expected elements with matching classes, ids, role, ARIA and wiring (normalizing generated id numbers) with JavaScript off and after hydration. The matrix exposed lost context inside a computed child and early clipboard mutations. Preserving the insertion owner and hydration markers fixed both.

CI found a pre-hydration edit lost from OTP Field. Traced the slot script replacing the hydration comments, which forced the island to remount. Updating the text node preserves the input and its markers. The pre-hydration test now includes default, literal and function slots and passed on Linux Chromium dev and production, Firefox and WebKit.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added tag and callback forms on all 117 generic parts and aliases, with a single focus stop for tooltip links.
<!-- SECTION:FINAL_SUMMARY:END -->
