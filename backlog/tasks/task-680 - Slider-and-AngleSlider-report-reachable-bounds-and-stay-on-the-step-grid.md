---
id: TASK-680
title: 'Slider and AngleSlider: report reachable bounds and stay on the step grid'
status: Done
assignee: []
created_date: '2026-12-30T23:37:03Z'
updated_date: '2026-12-31T13:01:48Z'
field_updated_at:
  status: '2026-12-31T13:01:48.438Z'
  content: '2026-12-31T13:01:48.438Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: bug
ordinal: 673000
workflow_history:
  - at: '2026-12-30T23:37:05Z'
    status: To Do
  - at: '2026-12-31T11:49:30Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T11:52:15Z'
    checked: {ac: [1]}
  - at: '2026-12-31T11:54:36Z'
    checked: {ac: [2, 3, 4]}
  - at: '2026-12-31T13:01:48Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
With non-crossing thumbs, each native range still exposes the full min and max while movement stops at the other thumb (doc-14 finding 14). AngleSlider with `step={11} defaultValue={359}` renders 3, off its step grid, which fails native validation without JavaScript and becomes 0 on upgrade (packages/ui/src/angle-slider/format.ts:43-61, doc-14 finding 11).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each Slider thumb exposes the bounds it can reach in the current collision mode
- [x] #2 AngleSlider values always sit on the step grid, for steps that don't divide 360 and for fractional steps
- [x] #3 Server HTML and the upgraded value agree
- [x] #4 angle-slider.md documents the last reachable value
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Keep native ranges on the full track and expose collision-aware bounds when Slider upgrades. Verify bounds in Chromium’s accessibility tree, including updates and reset. Normalize AngleSlider through discrete step indices and cover non-divisors, negative and fractional values, script-free validation, upgrade and reset. Update docs and verify both builds.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Slider reports keyboard limits on upgrade, including gaps and the space to push remaining thumbs. Native ranges stay full-width because they can cross without scripts. In Chromium’s production accessibility tree, Hours started at 0–17 and 9–24. End then Right stopped at 17 and raised the second minimum to 17. Moving the end to 18 raised the first maximum to 18. Verified reset, push, swap and track geometry. 18 focused tests and 37 Playwright checks passed, one production-only check skipped on dev. No console errors.

AngleSlider now wraps tick indices before converting back to degrees. Absolute angles still reduce to one turn. Keyboard movement uses ticks so the last and first values stay adjacent even for a short final gap. The docs describe the last multiple below 360°. With step 11 and default 359, Chromium accepted 0 before and after upgrade and flagged 3 as a step mismatch. End reached 352, Right wrapped to 0 and reset restored 0. [Native input](../assets/task-680-no-js.png) · [End on the dial](../assets/task-680-end.png). 23 focused tests passed including negatives, fractional steps and reset. 25 AngleSlider Playwright checks passed, one production-only check skipped on dev. All 1,199 UI tests passed, as did UI typecheck and docs:check. Lint reported warnings only. Moved the Slider rounding helper to module scope and checked it with oxlint. No console errors or hydration warnings in the fixture. No Firefox, WebKit or screen reader speech checks.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Slider thumbs expose the bounds they can reach in the current collision mode (Hours example: 0–17 and 9–24, updating after moves and reset) while the track keeps the full range. AngleSlider wraps on the discrete step index, so values always sit on the step grid for non-divisors of 360 and fractional steps: `step={11} defaultValue={359}` gives 0° before and after upgrade, End reaches 352° and Right wraps to 0°; angle-slider.md documents the last reachable value. Checked: 18 Slider and 23 AngleSlider unit tests, 37 Slider and 25 AngleSlider e2e, 1,199 UI tests; screenshots backlog/assets/task-680-*.png. Not checked: Firefox, WebKit, screen readers.
<!-- SECTION:FINAL_SUMMARY:END -->
