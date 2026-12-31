---
id: TASK-698
title: Add a standalone Listbox with multi-select to @lumiose/ui
status: To Do
assignee: []
created_date: '2026-12-31T14:38:13Z'
updated_date: '2026-12-31T14:38:22Z'
field_updated_at:
  content: '2026-12-31T14:38:22.890Z'
labels:
  - ui
dependencies: []
references:
  - https://timeless.build/docs/components/listbox/
  - https://base-ui.com/react/components/listbox
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-91
  - decision-93
type: feature
ordinal: 691000
workflow_history:
  - at: '2026-12-31T14:38:15Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Some forms need all choices visible while people select several values. Combobox supports multiple values in a popup and Select handles a single value. An inline listbox lets people review the choices and their selection together.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Users can select and deselect multiple options with a keyboard or pointer while the list stays visible.
- [ ] #2 Focus and selection remain distinguishable in forced colors, disabled options cannot be selected and assistive technology announces selection state.
- [ ] #3 Form submission includes each selected value and reset restores the initial selection.
- [ ] #4 Package docs, a live gallery example and tests cover keyboard interaction, selection, form behavior and accessibility.
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T14:38:22Z

> Should the always-visible Listbox support both single and multiple selection (suggested), or multiple selection only?
<!-- SECTION:QUESTIONS:END -->
