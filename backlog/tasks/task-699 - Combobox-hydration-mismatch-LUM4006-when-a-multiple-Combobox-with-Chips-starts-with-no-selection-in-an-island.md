---
id: TASK-699
title: >-
  Combobox: hydration mismatch (LUM4006) when a multiple Combobox with Chips
  starts with no selection in an island
status: To Do
assignee: []
created_date: '2026-12-31T20:56:59Z'
labels:
  - ui
  - bug
milestone: m-19
dependencies: []
priority: medium
ordinal: 693000
workflow_history:
  - at: '2026-12-31T20:57:01Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while converting the Combobox page (TASK-671 phase B). The async tag picker example (multiple, filter="none", bind:value on an empty signal, <Combobox.Chips />, items from an async search) logged LUM4006 when the island hydrated. Starting with one selected tag avoids the warning, so the docs example now starts with one; the empty initial selection is the bug. Likely related to TASK-685/TASK-695, which made Combobox render its selection on the server.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An island with a multiple Combobox, Combobox.Chips and an empty initial selection hydrates without LUM4006
- [ ] #2 A test covers it (an e2e island fixture or a hydration unit test)
<!-- AC:END -->
