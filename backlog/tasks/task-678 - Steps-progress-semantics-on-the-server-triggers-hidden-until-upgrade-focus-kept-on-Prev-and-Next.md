---
id: TASK-678
title: >-
  Steps: progress semantics on the server, triggers hidden until upgrade, focus
  kept on Prev and Next
status: Done
assignee: []
created_date: '2026-12-30T23:36:58Z'
updated_date: '2026-12-31T13:01:47Z'
field_updated_at:
  status: '2026-12-31T13:01:47.446Z'
  content: '2026-12-31T13:01:47.446Z'
labels:
  - ui
  - a11y
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: medium
type: bug
ordinal: 671000
workflow_history:
  - at: '2026-12-30T23:37:00Z'
    status: To Do
  - at: '2026-12-31T11:46:34Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:49:14Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T13:01:47Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
With scripts blocked, the progress-only Steps lacks the current-step marker and the hidden completion text that the script adds later (packages/ui/src/steps/steps.script.ts:329-364 against steps.tsx:345-358). Trigger, PrevTrigger and NextTrigger render and do nothing without JavaScript, unlike Clipboard's and ColorField's, which stay hidden until `:defined`. Prev and Next become `disabled` while focused, which drops focus to the body in some engines (doc-13 F12, doc-14 finding 15).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Server HTML carries the current and completed semantics in every anatomy
- [x] #2 Steps' triggers stay hidden until the element is defined, and the page says so
- [x] #3 Reaching the first or last step keeps focus on a meaningful element
- [x] #4 Tests cover the no-JS and keyboard paths
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Render current and completed states in each anatomy, hide unenhanced buttons, and keep boundary navigation focused. Cover server markup, keyboard use and script-free pages in the UI fixture, update docs and verify both builds.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Each item renders the localized status and current marker unless a Trigger or Link owns them. Hidden buttons leave the active panel and native links usable. Boundary buttons use aria-disabled with capture-phase click cancellation to keep keyboard focus and block caller actions. Explicit disabled stays native. Verified 11 unit/DOM tests and Chromium dev and production (25 passed, one production-only check skipped on dev), including axe, no scripts, keyboard and island sync. No console errors or hydration warnings in the demo. [Without scripts](../assets/task-678-no-js.png) · [Keyboard focus at completion](../assets/task-678-focus.png). Firefox, WebKit and screen reader speech were not checked.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Server HTML carries the current-step and completed semantics for the progress-only, interactive and link anatomies, matching what the script produces, without duplicate announcements. Trigger, PrevTrigger and NextTrigger stay hidden until lu-steps is defined; active panels and native links still work without JavaScript (steps.md says so). Prev and Next keep focus at the first and last step with aria-disabled and capture-phase click cancellation; explicitly disabled buttons stay native. The Field reveal event still moves Steps to an invalid control. Checked: 11 Steps unit tests, 25 Steps e2e incl. no-JS and keyboard, 1,199 UI tests; screenshots backlog/assets/task-678-*.png.
<!-- SECTION:FINAL_SUMMARY:END -->
