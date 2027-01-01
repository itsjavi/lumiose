---
id: TASK-706
title: Theme primary and secondary actions and their interaction states
status: To Do
assignee: []
created_date: '2027-01-01T13:01:11Z'
updated_date: '2027-01-01T13:05:08Z'
field_updated_at:
  content: '2027-01-01T13:05:08.729Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The palette already has a secondary colour pair. Badge uses it, but Button only offers plain, primary and destructive looks. Filled hover and active backgrounds use fixed mixes. The same custom colour can work for a button and fail for highlighted text in a menu.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Resolve the secondary Button treatment and any changes to typed variants and trigger parts with explicit approval before editing their public API. Preserve the existing plain button when no variant is supplied unless a change is approved.
- [ ] #2 In both modes, exercise independently styled primary and secondary actions at rest, on hover, while pressed, on keyboard focus and when disabled. Cover destructive actions and check text on the actual state backgrounds.
- [ ] #3 Verify links, toggles, selected controls and menu highlights using the shared colours. Selection and focus remain discernible in forced colours and with colour removed.
- [ ] #4 Test existing overrides and a nested theme in copied components and the generated stylesheet. Update the theme and component docs, checked examples and generation checks with the change.
<!-- AC:END -->
