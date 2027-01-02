---
id: TASK-741
title: 'ScrollArea: Home can stop a few pixels short of the top in Linux Chromium 161'
status: To Do
assignee:
  - '@codex'
created_date: '2027-01-02T12:01:07Z'
updated_date: '2027-01-02T18:42:28Z'
field_updated_at:
  status: '2027-01-02T18:42:28.401Z'
  assignee: '2027-01-02T18:41:21.479Z'
  content: '2027-01-02T18:42:28.401Z'
labels:
  - ui
  - e2e
dependencies: []
priority: low
ordinal: 740000
workflow_history:
  - at: '2027-01-02T12:01:09Z'
    status: To Do
  - at: '2027-01-02T18:41:21Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T18:42:28Z'
    from: In Progress
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
CI run 53289189936 (attempt 1, Playwright 1.66.1, Linux Chromium 161, ui-e2e dev project) failed examples/ui-e2e/e2e/scroll-area.e2e.ts:335, "stickToBottom jumps immediately under prefers-reduced-motion": after focusing the Live log and pressing Home, scrollTop stayed at 3 instead of 0 for the whole 5 s poll. The rerun of the job passed.

Not reproduced locally: the stickToBottom tests passed 45 of 45 alone and 60 of 60 with the browser's CPU loaded, in the Playwright 1.66.1 Noble image with fonts-dejavu-core. The test never failed in CI on Playwright 1.63. ce7569e3 fixed a related flake (Chromium animates PageUp and Home even under reduced motion).

A real user could see the same: Home leaves the log a few pixels from the top. Find what ends Chromium's Home animation early (something the script writes during the scroll, or the animation itself) and fix the cause, not the test's wait (decision-76).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The cause of the early stop is recorded, with a standalone repro if it is a browser bug
- [ ] #2 Home reaches the top of a stick-to-bottom Scroll Area, or the test reflects a documented browser limitation
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Trace real Home key scrolling under Linux Chromium, instrument writes and compare the fixture to a standalone overflow container.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Main already changed the reduced-motion setup in 4b4d0fe2 to a synthetic keydown and an instant scroll. Separately traced real Home presses under reduced motion in Linux Chromium 161.0.8219.4 with DejaVu, on the Live log and a plain overflow:auto div with tabindex=0. Added 0, 10, 20, 45, 75 or 110 ms of synchronous work per scroll event. Instrumented scrollTop writes, scroll, scrollTo and scrollBy. No writes during Home in any trace. All 12 reached zero. In 11 traces scrollend preceded the final scroll event, including at 3px on the plain div, but that does not explain a sustained 3px offset. Home clears both stick flags, an upward scroll clears them again, and update does not write scrollTop. Resize needs sticking enabled to follow. No evidence of the cause of the persistent offset. Left the component and test unchanged.
<!-- SECTION:NOTES:END -->
