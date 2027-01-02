---
id: TASK-698
title: Add a standalone Listbox with multi-select to @lumiose/ui
status: Done
assignee:
  - '@codex'
created_date: '2026-12-31T14:38:13Z'
updated_date: '2027-01-02T14:09:44Z'
field_updated_at:
  status: '2027-01-02T14:09:44.038Z'
  assignee: '2027-01-02T13:51:29.935Z'
  content: '2027-01-02T14:09:44.038Z'
labels:
  - ui
dependencies: []
references:
  - https://timeless.build/docs/components/listbox/
  - https://base-ui.com/react/components/listbox
  - backlog/assets/task-698-listbox-light.png
  - backlog/assets/task-698-listbox-dark.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-91
  - decision-93
modified_files:
  - apps/web/e2e/a11y.e2e.ts
  - apps/web/e2e/ui.e2e.ts
  - apps/web/src/content/ui-gallery.test.ts
  - apps/web/src/content/ui-gallery.ts
  - apps/web/src/ui-demos/index.tsx
  - apps/web/src/ui-demos/listbox-1.tsx
  - apps/web/src/ui-demos/listbox-2.tsx
  - examples/ui-e2e/e2e/listbox.e2e.ts
  - examples/ui-e2e/src/islands/ListboxSignals.tsx
  - examples/ui-e2e/src/routes/listbox/page.stsx
  - examples/ui-e2e/src/routes/page.stsx
  - packages/ui/docs/README.md
  - packages/ui/docs/catalog.json
  - packages/ui/docs/installation.md
  - packages/ui/docs/listbox.md
  - packages/ui/docs/llms-full.txt
  - packages/ui/docs/llms.txt
  - packages/ui/docs/theming.md
  - packages/ui/package.json
  - packages/ui/registry.json
  - packages/ui/scripts/classes.json
  - packages/ui/scripts/components.ts
  - packages/ui/scripts/size.ts
  - packages/ui/src/elements.d.ts
  - packages/ui/src/index.ts
  - packages/ui/src/listbox/listbox.css
  - packages/ui/src/listbox/listbox.script.ts
  - packages/ui/src/listbox/listbox.test.tsx
  - packages/ui/src/listbox/listbox.tsx
  - packages/ui/src/styles.css
  - packages/ui/src/themes/default.css
  - packages/ui/src/themes/default.rest.css
  - packages/ui/src/themes/theme.test.ts
  - packages/ui/themed/items.css
  - packages/ui/themed/listbox.css
  - packages/ui/themed/listbox.tsx
  - backlog/assets/task-698-listbox-light.png
  - backlog/assets/task-698-listbox-dark.png
type: feature
ordinal: 691000
workflow_history:
  - at: '2026-12-31T14:38:15Z'
    status: To Do
  - at: '2027-01-02T13:51:29Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T14:09:44Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Some forms need all choices visible while people select several values. Combobox supports multiple values in a popup and Select handles a single value. An inline listbox lets people review the choices and their selection together.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Users can select and deselect multiple options with a keyboard or pointer while the list stays visible.
- [x] #2 Focus and selection remain distinguishable in forced colors, disabled options cannot be selected and assistive technology announces selection state.
- [x] #3 Form submission includes each selected value and reset restores the initial selection.
- [x] #4 Package docs, a live gallery example and tests cover keyboard interaction, selection, form behavior and accessibility.
- [x] #5 In single-selection mode, choosing another enabled option replaces the previous selection and submits only the new value.
- [x] #6 In single-selection mode, arrow keys and typeahead move focus without changing the value. Space, Enter or a click selects the item.
- [x] #7 In multiple-selection mode, click, tap, Space and Enter each toggle one item without affecting the other selections.
- [x] #8 In multiple-selection mode, Shift+click and Shift+Arrow select a range of items. Tests cover both gestures and verify that disabled items in the range remain unselected.
- [x] #9 Without JavaScript the listbox looks like its initial JS state and its form submits the initial selection through hidden inputs; the docs say changes need the script and point to Checkbox Group and Radio Group
- [x] #10 In multiple mode, Ctrl/Cmd+A while focus is in the listbox selects every enabled option, and clears them when all are already selected; outside the listbox the browser's select-all is unchanged
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Render labelled options, initial selection and form fields on the server. Upgrade them in place for focus, keyboard, range selection, reset and island bindings. Integrate the shared theme, catalog and gallery, then verify forms, keyboard, accessibility and no-script behavior in a real app.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified focus independent of selection, taps, keyboard and pointer ranges across disabled items, select-all scope, forms before and after script loading, reset, hydration and two-way bindings. Checked axe, forced colors and narrow RTL layout in Chromium. Shortened catalog descriptions to keep the MCP index under 16,000 bytes with its existing fields. Installed both copies with the CLI in a scratch app. Across the two tasks, 26 Chromium checks passed in the dev and production fixtures and 9 passed on the static site. Used existing playground assets for the site because the Rust toolchain lacks the WebAssembly target. The workspace check stopped at a docs typing error. Fixed the example, completed the remaining checks separately and verified both corrected Vitest cases. The docs consistency check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a standalone single or multiple Listbox, its themed copy, documentation and live gallery examples. Server-rendered hidden inputs submit the initial choices until the script takes over.
<!-- SECTION:FINAL_SUMMARY:END -->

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
