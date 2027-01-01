---
id: TASK-709
title: Apply theme motion presets without changing interaction behaviour
status: To Do
assignee: []
created_date: '2027-01-01T13:01:20Z'
updated_date: '2027-01-01T13:05:09Z'
field_updated_at:
  content: '2027-01-01T13:05:09.404Z'
labels:
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-705
references:
  - packages/ui/themed/dialog.css
  - packages/ui/themed/drawer.css
  - packages/ui/themed/toast.css
  - packages/ui/themed/skeleton.css
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-106
  - decision-107
  - decision-110
type: feature
ordinal: 703000
workflow_history:
  - at: '2027-01-01T13:01:23Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dialog, Drawer and Toast use separate timings and effects. People want a consistent feel without editing keyframes. An animation ending can also affect when an overlay disappears, when focus returns and when a toast is removed.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Map the approved motion choices to transitions on controls, popups and full-screen overlays. Distinguish optional decoration from meaningful progress, loading feedback and direct swipe movement.
- [ ] #2 Verify the off setting and system reduced motion override every decorative preset. A busy indicator still communicates that work continues without animation.
- [ ] #3 Test rapid close and reopen, Escape, focus return, swipe dismissal and element removal with motion off and at the slowest setting. No interaction waits forever for an animation event.
- [ ] #4 Check default and personalized motion with copied and generated CSS. Include updated docs and an example that can replay the change.
<!-- AC:END -->
