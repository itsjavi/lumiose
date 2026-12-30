---
id: TASK-678
title: >-
  Steps: progress semantics on the server, triggers hidden until upgrade, focus
  kept on Prev and Next
status: To Do
assignee: []
created_date: '2026-12-30T23:36:58Z'
updated_date: '2026-12-30T23:38:53Z'
field_updated_at:
  content: '2026-12-30T23:38:53.897Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
With scripts blocked, the progress-only Steps lacks the current-step marker and the hidden completion text that the script adds later (packages/ui/src/steps/steps.script.ts:329-364 against steps.tsx:345-358). Trigger, PrevTrigger and NextTrigger render and do nothing without JavaScript, unlike Clipboard's and ColorField's, which stay hidden until `:defined`. Prev and Next become `disabled` while focused, which drops focus to the body in some engines (doc-13 F12, doc-14 finding 15).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Server HTML carries the current and completed semantics in every anatomy
- [ ] #2 Steps' triggers stay hidden until the element is defined, and the page says so
- [ ] #3 Reaching the first or last step keeps focus on a meaningful element
- [ ] #4 Tests cover the no-JS and keyboard paths
<!-- AC:END -->
