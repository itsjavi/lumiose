---
id: TASK-683
title: >-
  UI docs: what works server-rendered, without JavaScript and without an island,
  and how each component differs from Base UI
status: Done
assignee: []
created_date: '2026-12-30T23:37:10Z'
updated_date: '2026-12-31T13:57:04Z'
field_updated_at:
  status: '2026-12-31T13:57:04.122Z'
  content: '2026-12-31T13:57:04.122Z'
labels:
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-14
  - doc-16
priority: medium
type: docs
ordinal: 676000
workflow_history:
  - at: '2026-12-30T23:37:12Z'
    status: To Do
  - at: '2026-12-31T13:49:50Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:55:39Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:57:04Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Whether a component is server-rendered, works without JavaScript, works without an island or keeps a signal in sync are four separate questions, answered page by page today: Tabs can't switch without JavaScript, Combobox can't submit, a lone Toggle needs an island. The differences from Base UI (no render prop, no Portal or Positioner, a native single Select) are spread across the pages (doc-14 section 6).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Installation has a matrix of those four capabilities for every component
- [x] #2 A per-component table lists the differences from Base UI
- [x] #3 The skill and the MCP index carry the matrix
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Check the 57 component pages against markup, client scripts, binding props and fixtures. Generate Installation tables and MCP capabilities from one component inventory. Link each migration note to its page, update the UI skill, then verify the shipped docs, MCP index and running site.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
scripts/components.ts supplies both Installation tables and the MCP catalog. The short summaries keep the 57-entry index below 16,000 bytes. Tests match supporting phrases in each Without JavaScript section and check all 52 bindings against the exported prop and callback pairs. Verified all 114 links on the running site. With JavaScript off in Chromium, Tabs stayed on the initial panel, Combobox submitted no city and Select submitted team. Three focused web Playwright tests passed on the dev site. UI 1,291 tests, CLI docs, agents and MCP 69 tests, web 62 tests, UI and CLI typechecks, docs:check, theme:check and size report passed. Repo lint reported warnings and no errors. Cleaned up the new sorting warnings and checked the affected files. No cross-browser rerun or version-by-version external comparison. Regenerate after integrating parallel component changes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
installation.md has a matrix for all 57 components (server-rendered, works without JavaScript, works without an island, keeps a signal in sync), and every component has a linked table of its differences from Base UI. One data file (packages/ui/scripts/components.ts) drives both tables and the MCP catalog entries, and the lumiose-ui skill points to the matrix. Tests check each cell against the page's Without JavaScript section and all 52 signal bindings across 38 components; all 114 links resolve. Spot-checked with JavaScript disabled in Chromium (Tabs cannot switch, Combobox submits no selection, Select submits its value).
<!-- SECTION:FINAL_SUMMARY:END -->
