---
id: TASK-703
title: 'Composable parts: the render prop (decision-112)'
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T12:54:06Z'
updated_date: '2027-01-02T19:45:24Z'
field_updated_at:
  status: '2027-01-02T19:14:07.383Z'
  assignee: '2027-01-02T18:42:32.029Z'
  content: '2027-01-02T19:45:24.551Z'
labels:
  - ui
  - dx
  - a11y
dependencies: []
references:
  - https://base-ui.com/react/handbook/composition
documentation:
  - doc-18
decisions:
  - decision-112
modified_files:
  - packages/ui/src/render.tsx
  - packages/ui/src/native.tsx
  - packages/ui/docs/composition.md
priority: medium
type: feature
ordinal: 697000
workflow_history:
  - at: '2027-01-01T12:54:09Z'
    status: To Do
  - at: '2027-01-02T18:42:32Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T19:14:07Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Build decision-112 (supersedes decision-109) from doc-18's map: category A parts take `render="tag"` or `render={(props) => JSX.Element}`, category B button and link parts take the function form and `nativeButton={false}`, category C parts stay fixed. Props only, no state argument; one action plus a tooltip on a shared trigger. The subtasks split the work; doc-18's appendix lists every part with its category, element and script lookups.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every category A and B part in doc-18's appendix takes render as decision-112 describes, and no category C part does
- [x] #2 Subtasks 703.1 to 703.5 are Done
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Implement decision-112 through the five ordered subtasks and verify the inventory, browser behaviour and themed registry.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2027-01-01: on hold. The user finds title parts too small a scope: Base UI takes render on most parts. A research pass (Base UI's render prop and a part-by-part map of @lumiose/ui) will propose the wider scope, and decision-109 gets amended once the user approves it. Don't build from the current criteria.

2027-01-01: scope widened by the user (decision-112 supersedes decision-109). The earlier title-only criteria are replaced; the note above about holding is resolved.

Implemented the five parts of decision-112. Compared the generated catalog with doc-18: all 117 generic and 55 native button or link parts expose render, with no fixed headless part added. Verified the full inventory in an isolated Linux Chromium island, including JS-off markup and hydration. The Playwright composition, clipboard and pagination suites passed 94 tests with two existing skips across Chromium dev and production, Firefox and WebKit. Final Brotli kB after the themed copies: Button 1.50 (+1.09), Dialog 3.97 (+1.41), Menu 8.43 (+1.44), Tooltip 4.82 (+1.00). The complete island bundle is 87.55 (+0.68), all server-page scripts 81.81 (+0.89), core CSS 5.13 (-0.03), default theme 16.64 (+0.04).

After the OTP and Number Field CI fixes the measured total is 87.55 kB Brotli for all islands (+0.68) and 81.86 kB for all server-page scripts (+0.94). The Button, Dialog, Menu, Tooltip, core CSS and theme figures remain unchanged from the previous report.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Shipped typed part renderers, non-native button activation and one action with a tooltip. Themed examples, registry checks, docs and browser coverage accompany the API.
<!-- SECTION:FINAL_SUMMARY:END -->
