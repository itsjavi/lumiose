---
id: TASK-709
title: Apply theme motion presets without changing interaction behaviour
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:01:20Z'
updated_date: '2027-01-01T18:15:38Z'
field_updated_at:
  status: '2027-01-01T18:15:38.426Z'
  assignee: '2027-01-01T17:40:00.847Z'
  content: '2027-01-01T18:15:38.426Z'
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
  - backlog/assets/m20-theme-feedback.png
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
  - at: '2027-01-01T17:40:00Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:15:38Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dialog, Drawer and Toast use separate timings and effects. People want a consistent feel without editing keyframes. An animation ending can also affect when an overlay disappears, when focus returns and when a toast is removed.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Map the approved motion choices to transitions on controls, popups and full-screen overlays. Distinguish optional decoration from meaningful progress, loading feedback and direct swipe movement.
- [x] #2 Verify the off setting and system reduced motion override every decorative preset. A busy indicator still communicates that work continues without animation.
- [x] #3 Test rapid close and reopen, Escape, focus return, swipe dismissal and element removal with motion off and at the slowest setting. No interaction waits forever for an animation event.
- [x] #4 Check default and personalized motion with copied and generated CSS. Include updated docs and an example that can replay the change.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply the approved adjustments to the affected component rules with local defaults. Check controls and overlays in both modes and with forced colours and reduced motion.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Chromium and WebKit checks confirmed zero active animations at zero duration. Production website tests exercise Escape, immediate reopen, swipe dismissal, return of focus and removal of a drawer with motion off and at the slowest Expressive speed. Existing production dialog, drawer and toast suites passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Wired the motion presets and speed to component transitions while preserving swipe, progress and reduced-motion behaviour.
<!-- SECTION:FINAL_SUMMARY:END -->
