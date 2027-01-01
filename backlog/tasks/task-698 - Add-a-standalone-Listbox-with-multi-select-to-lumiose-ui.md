---
id: TASK-698
title: Add a standalone Listbox with multi-select to @lumiose/ui
status: To Do
assignee: []
created_date: '2026-12-31T14:38:13Z'
updated_date: '2027-01-01T12:53:42Z'
field_updated_at:
  content: '2027-01-01T12:53:42.492Z'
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
- [ ] #5 In single-selection mode, choosing another enabled option replaces the previous selection and submits only the new value.
- [ ] #6 In single-selection mode, arrow keys and typeahead move focus without changing the value. Space, Enter or a click selects the item.
- [ ] #7 In multiple-selection mode, click, tap, Space and Enter each toggle one item without affecting the other selections.
- [ ] #8 In multiple-selection mode, Shift+click and Shift+Arrow select a range of items. Tests cover both gestures and verify that disabled items in the range remain unselected.
- [ ] #9 Without JavaScript the listbox looks like its initial JS state and its form submits the initial selection through hidden inputs; the docs say changes need the script and point to Checkbox Group and Radio Group
- [ ] #10 In multiple mode, Ctrl/Cmd+A while focus is in the listbox selects every enabled option, and clears them when all are already selected; outside the listbox the browser's select-all is unchanged
<!-- AC:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T14:38:22Z

> Should the always-visible Listbox support both single and multiple selection (suggested), or multiple selection only?

Answered 2026-12-31T14:50:26Z

> Support both single and multiple selection.

### Q2

Asked 2026-12-31T14:50:29Z

> Should Listbox use the Base UI parts Listbox.Root, Label, List, Item, ItemIndicator, Group and GroupLabel, or omit ItemIndicator and let the theme supply the selection mark as in Combobox?

Answered 2026-12-31T14:54:32Z

> Use `Listbox.Root`, `Listbox.Label`, `Listbox.List`, `Listbox.Item`, `Listbox.Group` and `Listbox.GroupLabel`. The theme draws the selection mark as in Combobox. Omit `Listbox.ItemIndicator`.

### Q3

Asked 2026-12-31T14:50:30Z

> Should Listbox.Root follow Combobox with single selection by default, a boolean multiple prop, string values (string[] for multiple), value, defaultValue, onValueChange and bind:value, or also support arbitrary typed item values with a way to serialize them for forms?

Answered 2026-12-31T14:54:33Z

> Follow Combobox. `Listbox.Root` defaults to single selection with a `string` value. The boolean `multiple` prop enables multiple selection with a `string[]` value. Support `value`, `defaultValue`, `onValueChange` and `bind:value` in both modes.

### Q4

Asked 2026-12-31T14:54:35Z

> In single selection, should arrows and typeahead move focus only until Space, Enter or a click selects the item, or should the selection follow focus immediately?

Answered 2026-12-31T14:56:01Z

> Arrow keys and typeahead move focus without changing the selection. Space, Enter or a click selects the item.

### Q5

Asked 2026-12-31T14:54:35Z

> In multiple selection, should click, tap, Space and Enter toggle one item at a time without modifiers? Should the first version also support selecting a contiguous range with Shift+click and Shift+Arrow?

Answered 2026-12-31T14:56:02Z

> Click, tap, Space or Enter toggles one item without clearing the others. Include Shift+click and Shift+Arrow for range selection in the first version.

### Q6

Asked 2027-01-01T12:53:39Z

> What should Listbox do without JavaScript? Suggested: like Combobox. Server HTML shows the list and its initial selection as with JS, hidden inputs submit that selection, changing it needs the script, and the docs point to Checkbox Group and Radio Group for choices that must work without it.

Answered 2027-01-01T12:53:40Z

> Like Combobox: the same look as the initial JS state, the initial selection submitted through hidden inputs, changes need the script, and the docs point to Checkbox Group and Radio Group.

### Q7

Asked 2027-01-01T12:53:41Z

> Which optional ARIA listbox shortcuts should the first version of multiple mode have? Suggested: Ctrl/Cmd+A only.

Answered 2027-01-01T12:53:41Z

> Ctrl/Cmd+A only, and only while focus is in the listbox (elsewhere the browser's select-all stays). It selects every enabled option; pressed again while all are selected, it clears them.
<!-- SECTION:QUESTIONS:END -->
