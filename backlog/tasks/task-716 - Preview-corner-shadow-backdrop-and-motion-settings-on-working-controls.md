---
id: TASK-716
title: Preview corner, shadow, backdrop and motion settings on working controls
status: To Do
assignee: []
created_date: '2027-01-01T13:04:42Z'
labels:
  - web
  - ui
  - theme
milestone: m-20
dependencies:
  - TASK-708
  - TASK-709
  - TASK-712
references:
  - packages/ui/themed/drawer.css
  - packages/ui/themed/dialog.css
  - apps/web/src/components/UiPreview.stsx
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-108
  - decision-110
type: feature
ordinal: 710000
workflow_history:
  - at: '2027-01-01T13:04:44Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A swatch cannot show how a full-screen backdrop feels or whether a popup is easy to follow as it opens. TASK-704 Q3 calls for presets with a few adjustments that people can try without designing a shadow stack or keyframes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Get approval for the preset examples and controls. Cover shadow style and strength, blur radius for full-screen overlays, animation style and speed, independent corner shape and radius, and off settings.
- [ ] #2 Let someone open a real overlay over detailed content, replay a transition and compare a button group, card and popup. The editor remains usable with effects off, unsupported shape enhancements or system reduced motion.
- [ ] #3 Check changes and resets in both modes with keyboard and touch. Provide accessible values for adjustments and ensure each option visibly affects its example when supported.
<!-- AC:END -->
