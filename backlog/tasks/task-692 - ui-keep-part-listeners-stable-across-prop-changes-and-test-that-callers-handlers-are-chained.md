---
id: TASK-692
title: >-
  ui: keep part listeners stable across prop changes, and test that callers'
  handlers are chained
status: Done
assignee: []
created_date: '2026-12-31T00:36:30Z'
updated_date: '2026-12-31T19:54:10Z'
field_updated_at:
  content: '2026-12-31T19:54:10.853Z'
  status: '2026-12-31T19:54:10.853Z'
labels:
  - ui
  - dx
  - test
milestone: m-19
dependencies: []
priority: low
type: enhancement
ordinal: 685000
workflow_history:
  - at: '2026-12-31T00:36:32Z'
    status: To Do
  - at: '2026-12-31T19:51:49Z'
    checked: {ac: [1, 2]}
  - at: '2026-12-31T19:54:10Z'
    from: To Do
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-652 composes callers' handlers with the parts' own through `chained()` in packages/ui/src/batched.ts. Two follow-ups from it: the spread re-reads every getter when any prop changes, so the combined listeners are removed and added again on each change (already true with `batched()`); and nothing stops a new part from setting an `on:x` after spreading caller props without `chained()`, which reintroduces the dropped-handler bug.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A part's combined listener is replaced only when the caller's handler or the part's own changes, with a test counting listener changes
- [x] #2 A static test fails when a part sets an `on:*` handler after spreading caller props without `chained()`
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2b8c80b7, a3b6282e: 68 on:x sites in 46 parts across 38 components now use 67 stable listeners (both Popover.Popup branches share one). Toggle no longer installs its own pressedchange listener since the TASK-652 review. Each part creates chained() outside JSX and reads the current destructured caller at dispatch with untrack. Confirmed bracket access for all 67 getters in both client and server output. The Input DOM regression failed before the fix on a label change. It now counts zero additions and removals across label changes and replacement and removal of the caller. The TSX visitor checks each on:x after a spread for a local const made with chained(). No file exemptions. Menu.Root, ContextMenu.Popup and NavigationMenu.Root put the handlers on hosts without spreads. The visitor caught a deliberately broken Input copy at on:input and ignores comment and string decoys.

Verification: @lumiose/ui passed 1,340 tests in 167 files including 19 caller-handler DOM tests and the two static tests. Typecheck, formatting, docs:gen (no changes), docs:check and lint (existing warnings only) passed. Chromium ui-e2e dev and build: caller-handlers, input-group, select, dialog, tabs, toggle (including ToggleGroup), toast, popover and popover-hover-modal passed 300, skipped 6 build-only tests in dev, failed 0. Three presses of the hydrated Toggle in each mode showed no click listener additions or removals, console errors or LUM warnings. No full workspace check or other browsers run.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every UI part that composes a caller's on: handler now destructures it with a quoted key and builds one combined listener that reads the latest caller handler at dispatch, so prop updates no longer swap native listeners. 68 listener sites across 46 parts in 38 components. A TSX AST test (no allowlist) fails when a part spreads props after its own listener or reads on: handlers from rest. Checked: UI typecheck, 1,340 UI tests, apps/web and CLI tests, lumiose check and example formatting; the agent ran 300 Chromium e2e tests.
<!-- SECTION:FINAL_SUMMARY:END -->
