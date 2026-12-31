---
id: TASK-665
title: Rename @lumiose/ui's drifted props and states to Base UI's names
status: Done
assignee: []
created_date: '2026-12-30T23:36:26Z'
updated_date: '2026-12-31T13:16:54Z'
field_updated_at:
  status: '2026-12-31T13:16:54.711Z'
  content: '2026-12-31T13:16:54.711Z'
labels:
  - ui
  - api
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-95
  - decision-62
  - decision-92
priority: high
type: enhancement
ordinal: 658000
workflow_history:
  - at: '2026-12-30T23:36:28Z'
    status: To Do
  - at: '2026-12-31T13:07:27Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:09:47Z'
    checked: {ac: [1]}
  - at: '2026-12-31T13:10:01Z'
    checked: {ac: [4]}
  - at: '2026-12-31T13:14:53Z'
    checked: {ac: [2, 3]}
  - at: '2026-12-31T13:16:54Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-95. Editable's `onValueCommit` against `onValueCommitted`, Command's `loop` against `loopFocus` and `closeOnSelect` against `closeOnClick`, Steps' `data-state` beside boolean state attributes, and Editable's `onEditChange` plus the `onEditingChange` alias (doc-13 F7). A breaking 0.x change, so it lands before 1.0.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An inventory of every name that departs from Base UI's conventions is recorded on this task
- [x] #2 The renames land without aliases, with tests, docs and a changelog entry
- [x] #3 Editable has `editing` and `onEditingChange` only
- [x] #4 packages/ui/DESIGN.md states the naming rule
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Audit public component props, callbacks, element events and styling states against Base UI 1.9 and decisions 62 and 95. Record the inventory, update DESIGN.md, rename the affected APIs without aliases, regenerate docs and demos, and verify types, runtime behaviour and browser interactions. Supply the release note in a breaking commit.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Inventory against the published @base-ui/react 1.9.0 declarations (component props, callbacks and DataAttributes), the Lumiose component sources, element scripts, docs and theme, and decisions 62, 91, 92 and 95.

Renames, without aliases

- Editable.Root keeps editing/defaultEditing and onEditingChange (also bind:editing). Remove onEditChange. editchange → editingchange, EditableEditChangeDetail → EditableEditingChangeDetail, onValueCommit → onValueCommitted, valuecommit → valuecommitted. Preview data-placeholder-shown → data-placeholder for the empty value, as on Base UI Select.Value and Combobox.Trigger.
- Command.Root and CommandElement loop → loopFocus, internal loop → data-loop-focus (as on Menu). Command.Item and LinkItem closeOnSelect → closeOnClick, data-close-on-select → data-close-on-click.
- Steps.Item, Trigger, Link, Indicator, Separator and Content drop data-state="complete|current|incomplete". Use only data-complete, data-current or data-incomplete. The root completion flag and aria-current remain.
- Combobox.Root and its element getItemLabel → itemToStringLabel. Both resolve a selected value to its display label when the option is absent. Keep the existing string input and undefined fallback.
- Theme-only lu-table row data-state="selected" → data-selected, the boolean selected state used by Base UI Select and Combobox items. Keep native aria-selected support.

Kept after comparison

- AngleSlider.Marker data-state="under-value|at-value|over-value" describes relative position. Base UI Slider has no Marker part or corresponding flag names. No alias flags exist. Other angle, colour and date picker options are native or specific to those controls.
- Command onSelect and cancelable itemselect have no Base UI command action equivalent. The native select event bubbles from text selection in the input, so it cannot identify item activation. Command keywords and filter modes stay. InlineAutocomplete trigger/query, insertion and item selection have no matching Base UI trigger API. Its itemselect follows onItemSelect.
- Editable activationMode, submitMode, selectOnFocus, autoResize, onValueRevert/valuerevert and data-editing, Steps step/count/index/linear and stepchange/stepcomplete, Marquee motion/loopCount/pause settings and pausedchange/loopcomplete, Clipboard target/timeout and statuschange, FileUpload file constraints and fileschange/fileaccept/filereject, Splitter sizes and panel constraints and sizeschange/collapsedchange, PasswordField visibility and visiblechange, Textarea autoResize, ScrollArea stickToBottom/stickThreshold and atbottomchange/data-at-bottom have no Base UI counterpart.
- Alert live, Breadcrumb, InputGroup align, Pagination active, Spinner label, virtual list/grid/table sizing and rendering, circular Progress parts and the remaining theme-only classes are extensions. No additional equivalent names. Keep Form values, Field validating/data-validating, Avatar data-loaded, Combobox item label/chip removeLabel, NumberField buttons/icons and OTP separator orientation as extensions.
- Checked Accordion, Autocomplete, Button, Checkbox, CheckboxGroup, Collapsible, ContextMenu, Dialog (including alertdialog), Drawer, Fieldset, Input, Menu, Menubar, Meter, NavigationMenu, Popover, PreviewCard, RadioGroup, Select, Separator, Slider, Switch, Tabs, Toast, Toggle, ToggleGroup, Toolbar and Tooltip too. No further equivalent-name drift. Keep decision-62 native props and native input/change/toggle/click events, native and ARIA states, and existing lowercase custom events. Private part markers and script config (e.g. speed, spacing, auto-fill, activation-mode, target, timeout, data-delay, data-limit) have no Base UI DOM contract. No blanket config conversion.

Implementation and checks

- Updated public types, element properties, events, bindings, server markup, scripts, CSS, examples and tests. The UI docs generator changed catalog.json and llms-full.txt. The short index stayed current. Regenerated the website demos. No lumiose-ui skill references needed changing.
- The UI type check passed, including expected errors for all removed props. Vitest passed 1,238 UI tests, 62 web tests and 11 CLI UI docs tests. UI docs:check passed. Lint exited successfully with 52 warnings outside the changed files. Changed-file formatting passed. The example formatter check passed after formatting, then an unrelated Toolbar formatting edit was left out of the branch (already on main).
- Chromium ran eight Playwright specs in dev and production for Command, Editable, Steps, Combobox, virtual pickers and themes. 172 passed, 2 build-only checks skipped in dev and passed in production. Axe also printed items for manual review. No claim of a full accessibility audit.
- In the running app, an empty edit emitted editingchange(true), valuecommitted(""), editingchange(false) and neither old event. Checked the placeholder, Steps flags, Command keyboard and click behaviour and offscreen labels in light and dark, including 390 px, with no console errors or hydration warnings. The website demos displayed City #5000 and the selected invoice. Switching that row back to data-state="selected" removed the selection border as expected.
- Confirmed in memory with planPackageRelease and releaseNotes that the UI breaking-change entry lists the migration. Keep the refactor(ui)! subject from 4f64c599 when squashing. Only the subject appears in the changelog. No release or manual changelog edit.
- The separate ui-e2e fixture type check reports TS18047 and TS2339 on DialogSignals.tsx line 14, outside this change. This checkout predates the typed handler fix on main (TASK-681). Check after integration. No Rust rebuild, full workspace check, Firefox or WebKit run. Leaving the task In Progress for integration.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Renamed to Base UI's names with no aliases (decision-95): Editable onEditChange → onEditingChange, onValueCommit → onValueCommitted, DOM events editchange → editingchange and valuecommit → valuecommitted, EditableEditChangeDetail → EditableEditingChangeDetail, data-placeholder-shown → data-placeholder; Command loop → loopFocus, closeOnSelect → closeOnClick; Combobox getItemLabel → itemToStringLabel (Base UI's label resolver); Steps data-state → the boolean data-complete/data-current/data-incomplete; the lu-table theme's data-state="selected" → data-selected. Kept: AngleSlider marker states (no Base UI equivalent) and Command's itemselect (a native select event also fires on text selection); the full inventory is in the notes. packages/ui/DESIGN.md has the naming rule. Type tests reject the old names. Checked: 1,239 UI tests after rebase, 62 site tests, 172 Chromium e2e, typecheck of the package, the fixture and the site; the release-notes generator lists every rename under breaking changes from the subject.
<!-- SECTION:FINAL_SUMMARY:END -->
