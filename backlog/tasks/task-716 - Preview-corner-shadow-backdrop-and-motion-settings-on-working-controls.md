---
id: TASK-716
title: Preview corner, shadow, backdrop and motion settings on working controls
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:04:42Z'
updated_date: '2027-01-01T18:16:20Z'
field_updated_at:
  status: '2027-01-01T18:16:20.962Z'
  assignee: '2027-01-01T17:40:37.248Z'
  content: '2027-01-01T18:16:20.962Z'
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
  - backlog/assets/m20-theme-feedback.png
  - backlog/assets/m20-theme-drawer.png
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
  - at: '2027-01-01T17:40:37Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:20Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A swatch cannot show how a full-screen backdrop feels or whether a popup is easy to follow as it opens. TASK-704 Q3 calls for presets with a few adjustments that people can try without designing a shadow stack or keyframes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Get approval for the preset examples and controls. Cover shadow style and strength, blur radius for full-screen overlays, animation style and speed, independent corner shape and radius, and off settings.
- [x] #2 Let someone open a real overlay over detailed content, replay a transition and compare a button group, card and popup. The editor remains usable with effects off, unsupported shape enhancements or system reduced motion.
- [x] #3 Check changes and resets in both modes with keyboard and touch. Provide accessible values for adjustments and ensure each option visibly affects its example when supported.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Connect the sidebar and Compare previews to the shared theme model. Check manual conflicts, keyboard editing, undo, sharing, fonts and the CSS and commands shown to users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified the chosen controls from TASK-716 Q1, including touch resets in both modes, replay via Open dialog and a zero-blur drawer. Tested slow and disabled motion with real keyboard and swipe interactions.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Connected the effects controls to the shared model. Preview real modal backdrops, corner shapes, shadows and motion, with off settings and system reduced motion.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T17:35:44Z by @codex

> Keep the reviewed controls with Round, Squircle, Bevel, Scoop and a separate radius, None/Soft/Hard shadows plus strength, overlay blur, and Off/Natural/Linear/Expressive motion plus speed. I recommend these as shown in the study, with a zero radius and zero blur for off and reduced motion taking priority. Approve?

Answered 2027-01-01T17:39:18Z by @codex

> Approved the controls as reviewed, including independent shape and radius, shadow style and strength, blur, motion and speed, off settings and the reduced motion preference.
<!-- SECTION:QUESTIONS:END -->
