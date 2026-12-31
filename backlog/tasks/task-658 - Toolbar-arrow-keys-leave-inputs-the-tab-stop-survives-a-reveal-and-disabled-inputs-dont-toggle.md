---
id: TASK-658
title: >-
  Toolbar: arrow keys leave inputs, the tab stop survives a reveal, and disabled
  inputs don't toggle
status: Done
assignee: []
created_date: '2026-12-30T23:36:07Z'
updated_date: '2026-12-31T00:53:28Z'
field_updated_at:
  status: '2026-12-31T00:53:28.852Z'
  content: '2026-12-31T00:53:28.852Z'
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
  - at: '2026-12-31T00:52:23Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:53:28Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Email and similar inputs return null for `selectionStart`, and packages/ui/src/toolbar/toolbar.script.ts:24,81-104 then keeps both arrow keys in them, so the toolbar's other commands can't be reached with the arrows. A toolbar revealed inside a hidden tab has two tab stops, because visibility is checked only on connect. A disabled Toolbar.Input checkbox still toggles, because `readonly` can't disable a checkbox (doc-14 findings 3 and 10).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Left and Right leave an email, number or other input without a caret API, in both directions
- [x] #2 A toolbar revealed after load has exactly one tab stop
- [x] #3 A disabled Toolbar.Input checkbox or radio doesn't change on click or Space, and its FormData doesn't change
- [x] #4 Tests cover entering the toolbar from both directions and the reveal
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Handle arrow navigation when selection boundaries are unavailable and preserve a command for Tab re-entry. Keep one tab stop across ancestor visibility changes. Prevent disabled checkbox and radio activation, verify focus and form values in DOM and Chromium tests, and update Toolbar docs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented in ab9e4714 with browser coverage in 9619f7d4. AC 1 requires direct navigation in both directions. Restoring the command on Tab alone would still leave commands beyond the editor unreachable when looping is off. In a row, plain Left and Right therefore leave email, number and other text fields with unreadable selection boundaries immediately. Shift selection, Home and End and number stepping remain native. Leaving such a field restores the last command for Tab re-entry. No type switching or public API changes.

The toolbar sets one stop while hidden and rechecks visibility on resize and focus. Disabled checkbox and radio inputs start natively disabled. Once the click and Space guards are installed, focusable inputs regain focusability and checked values submit normally. With focusableWhenDisabled false they remain natively disabled and omitted throughout. Updated the keyboard and form notes, removed the Toolbar accessibility gap and regenerated the package docs.

Verified 17 Toolbar tests, the full UI suite (1163 passed), CLI UI docs and web demo tests (15 passed), package and fixture type checks, lint (unrelated warnings), formatting and docs:check. Chromium Toolbar and ToggleGroup specs on development and production builds passed 60 with 2 dev skips. In the live fixture label clicks and Space left disabled form values alone, enabled Copy toggled, each toolbar had one stop after revealing Drafts and New → Recipient → After → New → Recipient → Send produced no browser errors or hydration warnings. No Firefox, WebKit or screen reader check. [Light](../assets/task-658-light.png) and [dark at 390px](../assets/task-658-dark.png).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: toolbar.script.ts lets Left/Right leave email and number inputs (no readable caret) in both directions; text and search inputs still move the caret until an edge, Shift+arrows select. Tab back into the toolbar returns to the last command, not an editor. A ResizeObserver and tabindex set even while hidden keep exactly one tab stop when a toolbar is revealed inside a panel. Disabled Toolbar.Input checkboxes and radios are natively disabled before the script and, once it runs, stay focusable while click and Space are cancelled, so FormData is unchanged; toolbar.md documents the input types (use focusableWhenDisabled={false} for range, file and color). Checked: 17 focused tests, 1,163 UI tests, 60 Playwright tests (new route /toolbar/inputs), docs:check; screenshots backlog/assets/task-658-light.png and task-658-dark.png. Not checked: Firefox, WebKit, screen readers.
<!-- SECTION:FINAL_SUMMARY:END -->
