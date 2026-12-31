---
id: TASK-659
title: 'Command: disabled links don''t navigate before the script loads'
status: Done
assignee: []
created_date: '2026-12-30T23:36:09Z'
updated_date: '2026-12-31T00:54:49Z'
field_updated_at:
  status: '2026-12-31T00:54:49.410Z'
  content: '2026-12-31T00:54:49.410Z'
labels:
  - ui
  - bug
milestone: m-19
dependencies: []
references:
  - backlog/assets/task-659-command-tab.png
documentation:
  - doc-14
  - doc-16
priority: medium
type: bug
ordinal: 651000
workflow_history:
  - at: '2026-12-30T23:36:11Z'
    status: To Do
  - at: '2026-12-31T00:45:32Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:47:55Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T00:54:49Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A disabled Command.LinkItem keeps its `href` and only gets `tabindex="-1"` (packages/ui/src/command/command.tsx:483-499), so before the script loads a click navigates, and disabling the Root doesn't help. Enabled links are skipped by Tab until then (doc-14 finding 6).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A disabled LinkItem, or any item in a disabled Root, renders without a navigable href before upgrade
- [x] #2 Enabled items are reachable with Tab before the script loads
- [x] #3 The Command page's Without JavaScript section matches
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Render native tab stops and omit disabled destinations, including disabled roots. 2. Apply composite focus on upgrade and verify island updates. 3. Cover server markup, DOM and browser behavior with and without scripts, then update and regenerate the docs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The reactive href binding keeps the current destination while either disabled prop suppresses navigation. Upgrade removes links from the tab order, including newly mounted links. SSR and DOM checks passed, as did 20 Chromium dev/build cases. With scripts blocked, clicks on both disabled variants kept the URL unchanged and Tab reached both enabled links. Verified island re-enabling with no hydration errors. Updated Command and accessibility docs and checked generated files.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main (0a4956c0 after rebase): a disabled Command.LinkItem, or any item in a disabled Root, renders without href (reactive bindings restore it when enabled in an island); before upgrade, enabled items carry no tabindex=-1, so Tab reaches them, and the element applies its focus model when it connects. command.md's Without JavaScript and Keyboard sections match. Checked: 1,162 UI tests, Command e2e with and without JavaScript (147 Playwright tests passed across the picker fixtures), docs:check.
<!-- SECTION:FINAL_SUMMARY:END -->
