---
id: TASK-661
title: 'Combobox family ARIA: textarea semantics, popup types and grid rows'
status: To Do
assignee: []
created_date: '2026-12-30T23:36:14Z'
updated_date: '2026-12-30T23:38:43Z'
field_updated_at:
  content: '2026-12-30T23:38:43.054Z'
labels:
  - ui
  - a11y
  - bug
milestone: m-19
dependencies: []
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
InlineAutocomplete.Textarea puts `role="combobox"` on a textarea (packages/ui/src/inline-autocomplete/inline-autocomplete.tsx:281-290), which ARIA in HTML doesn't allow and which loses multi-line semantics. Command's input controls a grid without `aria-haspopup`, the Combobox trigger hardcodes listbox while Command.Trigger opens a dialog, and the virtualized Combobox grid renders `<li role="row">` (doc-13 F19, doc-14 finding 9).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 InlineAutocomplete.Textarea keeps textbox semantics and still exposes its suggestions
- [ ] #2 `aria-haspopup` and the popup's role follow each component's configuration
- [ ] #3 The virtual grid's rows use elements that allow their role
- [ ] #4 axe's best-practice rules pass on the affected fixtures
<!-- AC:END -->
