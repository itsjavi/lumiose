---
id: TASK-715
title: Explain low contrast where the colour is edited
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:04:39Z'
updated_date: '2027-01-01T18:16:20Z'
field_updated_at:
  status: '2027-01-01T18:16:20.095Z'
  assignee: '2027-01-01T17:40:34.374Z'
  content: '2027-01-01T18:16:20.095Z'
labels:
  - web
  - ui
  - accessibility
milestone: m-20
dependencies:
  - TASK-713
references:
  - packages/site-kit/src/tokens.test.ts
  - packages/ui/docs/theming.md
  - apps/web/e2e/a11y.e2e.ts
  - https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
  - https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
  - backlog/assets/m20-theme-contrast.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 709000
workflow_history:
  - at: '2027-01-01T13:04:41Z'
    status: To Do
  - at: '2027-01-01T17:40:34Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:20Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A palette can look fine on the page and fail on a dark hovered action, a tinted warning or a focused input. People need to know which choice to change without losing their work or being told that a limited colour check proves full accessibility.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Check both modes against the actual background or adjacent colour in each agreed state. Include muted and action text, alert descriptions, popups, selection, links, input edges, state indicators and focus rings.
- [x] #2 Apply the UI design rules of 4.5:1 for text and 3:1 for meaningful non-text cues. Compute before rounding, composite translucent values where the underlying colour is known and identify cases that cannot be assessed. Exclude decorative lines from control checks.
- [x] #3 Show a subtle hint identifying the failing pair, mode, state, measured ratio and target. Make it available by keyboard and screen reader without relying on colour, interrupting a drag or taking focus. Keep manual choices editable, shareable and installable.
- [x] #4 Test exact thresholds and near misses, an error in the inactive mode and a failure visible only on hover. The hint clears when fixed. Reuse the same checks for presets and randomization.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Connect the sidebar and Compare previews to the shared theme model. Check manual conflicts, keyboard editing, undo, sharing, fonts and the CSS and commands shown to users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The editor checks 176 pairs across the two modes. Tests include unrounded boundary cases, an inactive-mode hover failure, keyboard recovery, successful correction and a shuffle blocked by conflicting overrides. The report names exclusions for non-opaque surfaces. Automated accessibility scans covered all previews. No manual screen reader pass.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added inline contrast hints, a keyboard-accessible report and a jump to the offending field. Manual choices remain exportable.
<!-- SECTION:FINAL_SUMMARY:END -->
