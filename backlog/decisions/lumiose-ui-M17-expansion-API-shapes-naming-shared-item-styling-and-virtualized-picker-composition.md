---
id: decision-91
title: >-
  @lumiose/ui M17 expansion: API shapes, naming, shared item styling, and
  virtualized picker composition
date: '2026-12-27T04:18:10Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Lumiose does not use React interop (decision-54), so @lumiose/ui is the primary UI kit for Lumiose apps. After achieving Base UI 1.9 parity (decision-62), M17 expands @lumiose/ui with everyday primitives, a modular Command palette, FileUpload, InlineAutocomplete, Splitter, ScrollArea stick-to-bottom, theme-only CSS classes, and virtualized Combobox/Command support. Settling every public name, compound anatomy, styling boundary, and virtualization composition contract upfront lets implementation proceed without API drift or visual fragmentation.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-27.

1. **Component names:** `InlineAutocomplete` (`@lumiose/ui/inline-autocomplete`, `<lu-inline-autocomplete>`, `.lu-inline-autocomplete`), `PasswordField` (matching `NumberField` and `OTPField`), and `Splitter` (matching WAI-ARIA APG Window Splitter), alongside `Textarea`, `InputGroup`, `Breadcrumb`, `Pagination`, `Alert`, `Spinner`, `Command`, and `FileUpload`.

2. **`InlineAutocomplete` compound API:** Follows `Autocomplete`/`Combobox` compound parts (`Root`, `Input`, `Textarea`, `Popup`, `List`, `Group`, `GroupLabel`, `Item`, `Empty`, `Status`) rather than a React-style `triggers={{ "@": users }}` data prop, so it works both in server HTML with zero hydration and in async islands. `Root` takes `triggers`, `List`/`Group` accept an optional `trigger` attribute for static multi-trigger SSR filtering, and islands use `onTriggerChange`/`onQueryChange` + `filter="none"`. Selecting an item replaces `<trigger><query>` with `item.value` plus a trailing space (`insertSpace?: boolean`, default `true`), with an `onItemSelect` hook that can `preventDefault()` for action triggers.

3. **Modular `Command` composition:** `Command.Root` renders inline by default (`Input`, `List`, `Empty`, `Group`, `GroupLabel`, `Item`, `LinkItem`, `Separator`, `Shortcut`, `Status`). Button-triggered popover mode uses `Command.Trigger` and `Command.Popup` on `Command.Root` (top-layer popover + anchor positioning + `bind:open`). Dialog palette mode composes `<Command.Root>` directly inside `<Dialog.Popup>` with no separate `Command.Dialog` wrapper; global hotkeys (e.g. Cmd+K) remain in userland/docs recipes.

4. **Shared selectable-item styling:** Consolidate shared item geometry, inverted highlight, disabled dimming, group-label, separator, checkmark, and popup frame rules internally in `packages/ui/src/themes/default.css` (grouped selectors / internal tokens), keeping the public one-class-per-component API (`.lu-menu`, `.lu-select`, `.lu-combobox`, `.lu-command`, `.lu-inline-autocomplete`).

5. **Theme-only CSS classes:** `.lu-card`, `.lu-badge`, `.lu-kbd`, `.lu-kbd-group`, `.lu-button-group`, `.lu-label`, `.lu-table`, and `.lu-skeleton` ship as `@layer lu.theme` CSS classes in `default.css` with live specimens in the docs (no empty headless TSX wrappers in M17; thin convenience TSX wrappers across all CSS-only patterns are evaluated separately in TASK-641).

6. **Wave 1 & 2 anatomies** (all follow decision-62 native-first, `bind:*`, lowercase DOM events, and `:empty` `--lu-icon-*` slots per DESIGN.md):
   - `Textarea`: `<Textarea autoResize bind:value={...} />`, integrates directly with `Field.Root` (`Field.Control` stays `<input>`).
   - `InputGroup`: `Root`, `Addon` (`align?: "inline-start" | "inline-end" | "block-start" | "block-end"`), wrapping `Input`, `Textarea`, or `Button`.
   - `PasswordField`: `Root`, `Input`, `Toggle` (`:empty` eye/eye-off `--lu-icon-*` mask).
   - `Breadcrumb`: `Root`, `List`, `Item`, `Link`, `Page`, `Separator`, `Ellipsis`.
   - `Pagination`: `Root`, `List`, `Item`, `Link`, `Previous`, `Next`, `Ellipsis`.
   - `Alert`: `Root` (`live?: "polite" | "assertive" | "off"`), `Title`, `Description`.
   - `Spinner`: `<Spinner label="..." />` (localized default label).
   - `FileUpload`: `Root`, `Dropzone`, `Trigger`, `Input`, `Clear`, `List`, `Item`, `ItemName`, `ItemSize`, `ItemRemove`.
   - `Splitter`: `Root`, `Panel` (`id`, `minSize`, `maxSize`, `collapsible`, `collapsedSize`, `collapsed`, `onCollapsedChange`), `ResizeTrigger`, `CollapseTrigger` (`panel` prop).
   - `ScrollArea` stick-to-bottom: `stickToBottom?: boolean`, `stickThreshold?: number`, `onAtBottomChange` on `ScrollArea.Root`, `data-at-bottom` attribute, plus `ScrollArea.JumpToBottom` (or invoker `command="--scroll-to-bottom"`).

7. **Virtualized picker composition:** Explicit composition — `<VirtualList>` or `<VirtualGrid>` inside `<Combobox.List>` / `<Autocomplete.List>` / `<Command.List>`, coordinated via context (`scrollToIndex`, logical active index, active-item pinning, 2D grid arrows, `aria-setsize`/`aria-posinset` and grid row/col ARIA, plus optional `getItemLabel` on `Combobox.Root`), keeping non-virtualized pickers at zero extra JS cost.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- All M17 tasks (TASK-627 to TASK-640) implement against one explicit, user-approved public API contract.
- Select, Combobox, Autocomplete, Menu, Command, and InlineAutocomplete share one visual item specification in `default.css` and `packages/ui/DESIGN.md`.
- Thin convenience TSX wrappers for CSS-only patterns are tracked separately (TASK-641) for a holistic review across all current and new CSS-only styles.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- React-style data-prop `<InlineAutocomplete triggers={{ "@": users }}>` (rejected: hides popup DOM, forces render props, breaks SSR zero-hydration scripts).
- Separate `Command.Dialog` wrapper (rejected: duplicates Dialog API; composing `<Command.Root>` inside `<Dialog.Popup>` is cleaner).
- Public `.lu-listbox` / `.lu-item` utility classes (rejected: expands public class taxonomy unnecessarily).
- Built-in `virtual` prop on `Combobox.List` / `Command.List` (rejected: duplicates VirtualList/VirtualGrid props and adds bundle weight to non-virtualized pickers).
<!-- SECTION:ALTERNATIVES:END -->

