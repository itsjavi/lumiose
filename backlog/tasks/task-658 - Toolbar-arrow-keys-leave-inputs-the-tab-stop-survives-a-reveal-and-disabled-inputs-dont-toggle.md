---
id: TASK-658
title: >-
  Toolbar: arrow keys leave inputs, the tab stop survives a reveal, and disabled
  inputs don't toggle
status: In Progress
assignee: []
created_date: '2026-12-30T23:36:07Z'
updated_date: '2026-12-31T00:45:01Z'
field_updated_at:
  content: '2026-12-31T00:45:01.637Z'
  status: '2026-12-31T00:45:01.637Z'
labels:
  - ui
  - a11y
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 650000
workflow_history:
  - at: '2026-12-30T23:36:09Z'
    status: To Do
  - at: '2026-12-31T00:45:01Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Email and similar inputs return null for `selectionStart`, and packages/ui/src/toolbar/toolbar.script.ts:24,81-104 then keeps both arrow keys in them, so the toolbar's other commands can't be reached with the arrows. A toolbar revealed inside a hidden tab has two tab stops, because visibility is checked only on connect. A disabled Toolbar.Input checkbox still toggles, because `readonly` can't disable a checkbox (doc-14 findings 3 and 10).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Left and Right leave an email, number or other input without a caret API, in both directions
- [ ] #2 A toolbar revealed after load has exactly one tab stop
- [ ] #3 A disabled Toolbar.Input checkbox or radio doesn't change on click or Space, and its FormData doesn't change
- [ ] #4 Tests cover entering the toolbar from both directions and the reveal
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Handle arrow navigation when selection boundaries are unavailable and preserve a command for Tab re-entry. Keep one tab stop across ancestor visibility changes. Prevent disabled checkbox and radio activation, verify focus and form values in DOM and Chromium tests, and update Toolbar docs.
<!-- SECTION:PLAN:END -->
