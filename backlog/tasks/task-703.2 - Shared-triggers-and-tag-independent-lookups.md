---
id: TASK-703.2
title: Shared triggers and tag-independent lookups
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:19:56Z'
updated_date: '2027-01-02T19:19:38Z'
field_updated_at:
  status: '2027-01-02T19:06:06.218Z'
  assignee: '2027-01-02T18:45:29.919Z'
  content: '2027-01-02T19:19:38.536Z'
labels:
  - ui
  - dx
dependencies: []
documentation:
  - doc-18
decisions:
  - decision-112
modified_files:
  - packages/ui/src/placement/place.ts
  - packages/ui/themed/input-group.css
parent_task_id: TASK-703
type: feature
ordinal: 719000
workflow_history:
  - at: '2027-01-01T13:19:59Z'
    status: To Do
  - at: '2027-01-02T18:45:29Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T19:06:06Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Fixes decision-112 needs before parts change elements (doc-18, "Sharing a trigger" and the appendix's lookup column): Tooltip and Menu combine anchor-name into one comma-separated value and anchorOf handles lists; Tooltip and hover Popover stop sharing delay attributes; scripts and theme CSS that select a part by tag (the slider's div lookup and the others the appendix lists) select by data-* or role instead.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A Menu.Trigger, a Dialog.Trigger and a Toggle that are also a Tooltip.Trigger each place both popups correctly, with e2e tests including strict CSP
- [x] #2 No script or default-theme selector depends on the tag of a category A or B part
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Combine anchor names, separate hover delays and replace tag-dependent selectors. Verify shared triggers in the integrated fixture.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Combined anchor names for string and object styles, taught placement to match individual names, separated tooltip timing and click attributes and migrated affected selectors and theme rules. Updated selector assertions and reviewed the theme hash. Linux Chromium found the new slider grid and moved its thumb with ArrowRight. Shared trigger end-to-end checks follow the render integration.

Checked the selector migration against the inventory, including input-group buttons, step controls, clipboard status and menu links. The shared Menu, Dialog and Toggle examples passed placement and interaction checks in Linux Chromium, Firefox and WebKit with inline and stylesheet anchors. Also built a production app with strict CSP, verified the nonce policy response and ran the three checks against that app in Linux Chromium.

A server regression test exposed a tooltip passing an undefined type into its action, which could submit a surrounding form. Omit the default key entirely for a custom renderer. Both focused server cases and all eight shared-trigger cases passed in Linux Chromium, Firefox and WebKit. Regenerated the Composition guide and checked UI docs and types.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Allow a tooltip and one action to share an element, anchor names and accessible descriptions. Locate flexible parts by role or part attributes.
<!-- SECTION:FINAL_SUMMARY:END -->
