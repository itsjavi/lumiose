---
id: TASK-703
title: 'Composable parts: the render prop (decision-112)'
status: In Progress
assignee:
  - '@codex'
created_date: '2027-01-01T12:54:06Z'
updated_date: '2027-01-02T18:42:32Z'
field_updated_at:
  content: '2027-01-02T18:42:32.029Z'
  status: '2027-01-02T18:42:32.029Z'
  assignee: '2027-01-02T18:42:32.029Z'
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
priority: medium
type: feature
ordinal: 697000
workflow_history:
  - at: '2027-01-01T12:54:09Z'
    status: To Do
  - at: '2027-01-02T18:42:32Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Build decision-112 (supersedes decision-109) from doc-18's map: category A parts take `render="tag"` or `render={(props) => JSX.Element}`, category B button and link parts take the function form and `nativeButton={false}`, category C parts stay fixed. Props only, no state argument; one action plus a tooltip on a shared trigger. The subtasks split the work; doc-18's appendix lists every part with its category, element and script lookups.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every category A and B part in doc-18's appendix takes render as decision-112 describes, and no category C part does
- [ ] #2 Subtasks 703.1 to 703.5 are Done
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Implement decision-112 through the five ordered subtasks and verify the inventory, browser behaviour and themed registry.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2027-01-01: on hold. The user finds title parts too small a scope: Base UI takes render on most parts. A research pass (Base UI's render prop and a part-by-part map of @lumiose/ui) will propose the wider scope, and decision-109 gets amended once the user approves it. Don't build from the current criteria.

2027-01-01: scope widened by the user (decision-112 supersedes decision-109). The earlier title-only criteria are replaced; the note above about holding is resolved.
<!-- SECTION:NOTES:END -->
