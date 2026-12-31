---
id: TASK-699
title: >-
  Combobox: hydration mismatch (LUM4006) when a multiple Combobox with Chips
  starts with no selection in an island
status: Done
assignee: []
created_date: '2026-12-31T20:56:59Z'
updated_date: '2026-12-31T21:43:16Z'
field_updated_at:
  status: '2026-12-31T21:43:16.309Z'
  content: '2026-12-31T21:43:16.309Z'
labels:
  - ui
  - bug
milestone: m-19
dependencies: []
modified_files:
  - apps/web/src/ui-demos/combobox-2.tsx
  - examples/ui-e2e/e2e/combobox-review.e2e.ts
  - examples/ui-e2e/src/islands/ComboboxStatus.tsx
  - packages/ui/docs/combobox.md
  - packages/ui/docs/llms-full.txt
  - packages/ui/src/combobox/combobox.test.tsx
  - packages/ui/src/combobox/combobox.tsx
priority: medium
ordinal: 693000
workflow_history:
  - at: '2026-12-31T20:57:01Z'
    status: To Do
  - at: '2026-12-31T21:33:52Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T21:42:01Z'
    checked: {ac: [1, 2]}
  - at: '2026-12-31T21:43:16Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found while converting the Combobox page (TASK-671 phase B). The async tag picker example (multiple, filter="none", bind:value on an empty signal, <Combobox.Chips />, items from an async search) logged LUM4006 when the island hydrated. Starting with one selected tag avoids the warning, so the docs example now starts with one; the empty initial selection is the bug. Likely related to TASK-685/TASK-695, which made Combobox render its selection on the server.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An island with a multiple Combobox, Combobox.Chips and an empty initial selection hydrates without LUM4006
- [x] #2 A test covers it (an e2e island fixture or a hydration unit test)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Reproduce the empty async picker in an island and check whether hydration keeps the server DOM.
2. Align the initial markup and client handling, then cover selection after a search.
3. Restore the empty docs example and verify the component, fixture and generated demos.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reproduced LUM4006 in the async multiple picker on /combobox/status. The production build silently replaced its input. Mapping an empty selection emitted a pair of hydration comments in the chip list. The element leaves an empty list alone, so those comments survived and the client expected an empty div. Removing only the comments kept the original picker. In 67742db2, Chips renders the same empty div on both sides when nothing is selected. Restored the empty TagPicker example and regenerated the docs and live demos.

The server test checks the empty island markup. The browser test checks the original input survives hydration and the first search creates a chip. Both Combobox specs ran three times in each Linux project (Chromium dev and build, Firefox and WebKit), with 513 passes and three existing dev skips. All 1,328 UI tests passed, as did UI and fixture typechecks, docs checks, demo generation tests and example formatting. The live docs demo at 390px started empty, selected and removed docs, and logged no console errors or hydration warnings in either theme.

[Empty picker in light mode](../assets/task-699-empty-light.png) · [First chip in dark mode](../assets/task-699-chip-dark.png)
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The server rendered an island's empty Combobox.Chips list with the hydration markers of an empty map, which the client does not render: LUM4006 in dev, and production silently replaced the input. With no selection the server now renders the same empty list as the client. A server test checks the empty island list has no markers, an e2e island fixture checks the original input survives hydration and the first search result becomes a chip, and the docs' async TagPicker starts empty again. Checked: both Combobox specs three times in Linux dev, build, Firefox and WebKit (513 passed), 1,328 UI tests, apps/web and CLI tests, lumiose check; the live docs demo in both themes at 390 px.
<!-- SECTION:FINAL_SUMMARY:END -->
