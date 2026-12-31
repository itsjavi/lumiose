---
id: TASK-661
title: 'Combobox family ARIA: textarea semantics, popup types and grid rows'
status: Done
assignee: []
created_date: '2026-12-30T23:36:14Z'
updated_date: '2026-12-31T00:54:51Z'
field_updated_at:
  status: '2026-12-31T00:54:51.078Z'
  content: '2026-12-31T00:54:51.078Z'
labels:
  - ui
  - a11y
  - bug
milestone: m-19
dependencies: []
references:
  - backlog/assets/task-661-textbox.png
  - backlog/assets/task-661-grid.png
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: medium
type: bug
ordinal: 653000
workflow_history:
  - at: '2026-12-30T23:36:16Z'
    status: To Do
  - at: '2026-12-31T00:48:10Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:54:05Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:54:51Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
InlineAutocomplete.Textarea puts `role="combobox"` on a textarea (packages/ui/src/inline-autocomplete/inline-autocomplete.tsx:281-290), which ARIA in HTML doesn't allow and which loses multi-line semantics. Command's input controls a grid without `aria-haspopup`, the Combobox trigger hardcodes listbox while Command.Trigger opens a dialog, and the virtualized Combobox grid renders `<li role="row">` (doc-13 F19, doc-14 finding 9).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 InlineAutocomplete.Textarea keeps textbox semantics and still exposes its suggestions
- [x] #2 `aria-haspopup` and the popup's role follow each component's configuration
- [x] #3 The virtual grid's rows use elements that allow their role
- [x] #4 axe's best-practice rules pass on the affected fixtures
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Keep textarea semantics and suggestion relationships throughout editing. 2. Derive popup types and valid grid markup from picker registration. 3. Cover server markup, DOM, keyboard use and axe rules in the fixtures, inspect the accessibility tree and update the docs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Chromium exposed Message as a multiline textbox with list autocomplete, a controlled listbox and an active descendant pointing to Grace Hopper after Arrow Down. No speech output was tested. The input and trigger share the registered list role, while the Command launcher controls its dialog. Picker rows now use divs within presentational list items, retaining the typed ul, measurement and CSS hooks in initial and mounted grids. Standalone VirtualGrid has no row roles. Checked generated docs, UI and fixture types, lint (warnings outside the change), 1,162 UI tests and 147 Chromium dev/build cases including ten default axe scans across five fixtures. Three production-only cases skipped dev. Vite logged ResizeObserver loop warnings on the virtual picker fixture. No hydration mismatch was reported.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: InlineAutocomplete.Textarea keeps its native multiline textbox role and exposes suggestions with aria-autocomplete, aria-controls and aria-activedescendant; aria-haspopup and the popup role follow each component's configuration (listbox, grid, or dialog for Command.Trigger); grid rows are div elements (presentational ul/li wrappers kept for measurement hooks). Removed both bullets from accessibility.md's Known gaps. Checked: ten axe scans with best-practice rules across five fixtures, DOM tests per mode, the combobox/autocomplete/command/inline-autocomplete/virtual-pickers e2e specs. Not checked: screen-reader speech. Noted: ResizeObserver loop warnings on the virtual picker fixture in dev.
<!-- SECTION:FINAL_SUMMARY:END -->
