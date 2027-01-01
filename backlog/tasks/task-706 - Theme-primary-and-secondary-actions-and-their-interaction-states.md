---
id: TASK-706
title: Theme primary and secondary actions and their interaction states
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:01:11Z'
updated_date: '2027-01-01T18:15:25Z'
field_updated_at:
  status: '2027-01-01T18:15:25.911Z'
  assignee: '2027-01-01T17:39:52.805Z'
  content: '2027-01-01T18:15:25.911Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/button.tsx
  - packages/ui/themed/button.css
  - packages/ui/themed/badge.css
  - packages/ui/themed/items.css
  - backlog/assets/m20-theme-focus.png
  - backlog/assets/m20-theme-installed-light.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-91
  - decision-106
  - decision-110
type: feature
ordinal: 700000
workflow_history:
  - at: '2027-01-01T13:01:14Z'
    status: To Do
  - at: '2027-01-01T17:39:52Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:25Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The palette already has a secondary colour pair. Badge uses it, but Button only offers plain, primary and destructive looks. Filled hover and active backgrounds use fixed mixes. The same custom colour can work for a button and fail for highlighted text in a menu.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Resolve the secondary Button treatment and any changes to typed variants and trigger parts with explicit approval before editing their public API. Preserve the existing plain button when no variant is supplied unless a change is approved.
- [x] #2 In both modes, exercise independently styled primary and secondary actions at rest, on hover, while pressed, on keyboard focus and when disabled. Cover destructive actions and check text on the actual state backgrounds.
- [x] #3 Verify links, toggles, selected controls and menu highlights using the shared colours. Selection and focus remain discernible in forced colours and with colour removed.
- [x] #4 Test existing overrides and a nested theme in copied components and the generated stylesheet. Update the theme and component docs, checked examples and generation checks with the change.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply the approved action and status colours to the themed components and their existing states. Check copied and generated styles, accessibility and old token fallbacks.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
TASK-706 Q1 covers the public variant. Themed type tests, colour-role tests and production browser checks cover buttons, menus, toggles, comboboxes and keyboard indicators. Matched primary rest, hover and press plus secondary in a fresh and a locally edited app in both modes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the approved secondary treatment on buttons and button-like parts. Kept the plain default and defined independent action states with local fallbacks.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T17:35:43Z by @codex

> A secondary action such as “Save draft” should use the existing secondary palette. I recommend <Button variant="secondary">Save draft</Button> and the same option on themed triggers and closes that already use ButtonVariant. Keep a plain Button unchanged when variant is omitted. Approve?

Answered 2027-01-01T17:39:16Z by @codex

> Approved secondary on Button and the themed parts that share ButtonVariant. Keep the existing plain default.
<!-- SECTION:QUESTIONS:END -->
