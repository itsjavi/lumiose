---
id: TASK-703.2
title: Shared triggers and tag-independent lookups
status: To Do
assignee: []
created_date: '2027-01-01T13:19:56Z'
labels:
  - ui
  - dx
dependencies: []
documentation:
  - doc-18
decisions:
  - decision-112
parent_task_id: TASK-703
type: feature
ordinal: 719000
workflow_history:
  - at: '2027-01-01T13:19:59Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Fixes decision-112 needs before parts change elements (doc-18, "Sharing a trigger" and the appendix's lookup column): Tooltip and Menu combine anchor-name into one comma-separated value and anchorOf handles lists; Tooltip and hover Popover stop sharing delay attributes; scripts and theme CSS that select a part by tag (the slider's div lookup and the others the appendix lists) select by data-* or role instead.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A Menu.Trigger, a Dialog.Trigger and a Toggle that are also a Tooltip.Trigger each place both popups correctly, with e2e tests including strict CSP
- [ ] #2 No script or default-theme selector depends on the tag of a category A or B part
<!-- AC:END -->
