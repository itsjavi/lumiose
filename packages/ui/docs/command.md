# Command

> A modular, filterable command and action list with keyboard navigation, grouping, keywords, links, and shortcuts. It renders inline by default, supports a button-triggered top-layer popover (`Command.Trigger` and `Command.Popup` with `bind:open`), and composes directly inside [Dialog](dialog.md) for a modal command palette with no separate `Command.Dialog` wrapper.

## Examples

Inline command list with grouped actions, keywords, shortcuts, links, and live selection feedback:

```tsx check
import { Command } from "@lumiose/ui";
import { signal } from "lumiose";

export function QuickCommands() {
  const query = signal("");
  const last = signal("None");
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "22rem" }}>
      <Command.Root class="lu-command" bind:value={query} onSelect={(v) => last.set(v)}>
        <Command.Input placeholder="Type a command…" aria-label="Search commands" />
        <Command.List aria-label="Commands">
          <Command.Group>
            <Command.GroupLabel>Actions</Command.GroupLabel>
            <Command.Item value="new-file" keywords={["create", "blank"]}>
              New file
              <Command.Shortcut>⌘N</Command.Shortcut>
            </Command.Item>
            <Command.Item value="duplicate" keywords={["copy", "clone"]}>
              Duplicate
              <Command.Shortcut>⌘D</Command.Shortcut>
            </Command.Item>
            <Command.Item value="archive" disabled>
              Archive
            </Command.Item>
          </Command.Group>
          <Command.Separator />
          <Command.Group>
            <Command.GroupLabel>Navigate</Command.GroupLabel>
            <Command.LinkItem href="/ui/dialog">Dialog docs</Command.LinkItem>
            <Command.LinkItem href="/ui/combobox">Combobox docs</Command.LinkItem>
          </Command.Group>
        </Command.List>
        <Command.Empty>No matching commands.</Command.Empty>
      </Command.Root>
      <p style={{ margin: 0 }}>Last action: {last()}</p>
    </div>
  );
}
```

### Button-triggered popover mode

Pair `Command.Trigger` and `Command.Popup` on `Command.Root` for a floating command launcher:

```tsx check
import { Command } from "@lumiose/ui";
import { signal } from "lumiose";

export function CommandPopover() {
  const open = signal(false);
  return (
    <Command.Root class="lu-command" bind:open={open}>
      <Command.Trigger class="lu-button">Actions…</Command.Trigger>
      <Command.Popup>
        <Command.Input placeholder="Jump to…" aria-label="Jump to action" />
        <Command.List aria-label="Actions">
          <Command.Item value="rename">Rename</Command.Item>
          <Command.Item value="share">Share</Command.Item>
        </Command.List>
        <Command.Empty>No matches.</Command.Empty>
      </Command.Popup>
    </Command.Root>
  );
}
```

### Dialog palette mode (with `⌘K` / `Ctrl+K`)

Compose `Command.Root` directly inside `Dialog.Popup` and wire global hotkeys in your island:

```tsx check
import { Command, Dialog } from "@lumiose/ui";
import { onCleanup, signal } from "lumiose";

export function CommandPalette() {
  const open = signal(false);
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      open.update((v) => !v);
    }
  };
  if (typeof document !== "undefined") {
    document.addEventListener("keydown", onKeyDown);
    onCleanup(() => document.removeEventListener("keydown", onKeyDown));
  }
  return (
    <Dialog.Root bind:open={open}>
      <Dialog.Trigger class="lu-button">Command palette (⌘K)</Dialog.Trigger>
      <Dialog.Popup class="lu-dialog">
        <Dialog.Title
          style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}
        >
          Command palette
        </Dialog.Title>
        <Command.Root class="lu-command" onSelect={() => open.set(false)}>
          <Command.Input placeholder="Search commands…" aria-label="Search commands" autofocus />
          <Command.List aria-label="Commands">
            <Command.Group>
              <Command.GroupLabel>Pages</Command.GroupLabel>
              <Command.LinkItem href="/ui">UI Gallery</Command.LinkItem>
              <Command.LinkItem href="/ui/theming">Theming</Command.LinkItem>
            </Command.Group>
          </Command.List>
          <Command.Empty>No results found.</Command.Empty>
        </Command.Root>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
```

### Virtualized list palette (inline and dialog)

Compose `VirtualList` inside `Command.List` with `filter="none"` to search thousands of actions
smoothly both inline and inside `Dialog.Popup`:

```tsx check
import { Command, Dialog, VirtualList } from "@lumiose/ui";
import { signal } from "lumiose";

const COMMANDS = Array.from({ length: 1_000 }, (_, i) => ({
  id: `cmd-${i}`,
  label: `Action ${i + 1}`,
}));

export function VirtualCommandPalette() {
  const query = signal("");
  const last = signal("none");
  const open = signal(false);
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? COMMANDS.filter((c) => c.label.toLowerCase().includes(q)) : COMMANDS;
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "22rem" }}>
      <Command.Root
        class="lu-command"
        filter="none"
        bind:value={query}
        onSelect={(v) => last.set(v)}
      >
        <Command.Input placeholder="Search 1,000 actions…" aria-label="Search actions" />
        <Command.List aria-label="Actions">
          <VirtualList items={filtered()} itemKey={(item) => item.id} size={32} initial={12}>
            {(row) => <Command.Item value={row.item.id}>{row.item.label}</Command.Item>}
          </VirtualList>
        </Command.List>
        <Command.Empty>No actions match.</Command.Empty>
      </Command.Root>
      <Dialog.Root bind:open={open}>
        <Dialog.Trigger class="lu-button" style={{ "justify-self": "start" }}>
          Open in dialog
        </Dialog.Trigger>
        <Dialog.Popup class="lu-dialog">
          <Dialog.Title
            style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}
          >
            Search actions
          </Dialog.Title>
          <Command.Root
            class="lu-command"
            filter="none"
            bind:value={query}
            onSelect={(v) => {
              last.set(v);
              open.set(false);
            }}
          >
            <Command.Input
              placeholder="Search 1,000 actions…"
              aria-label="Dialog action search"
              autofocus
            />
            <Command.List aria-label="Dialog actions">
              <VirtualList items={filtered()} itemKey={(item) => item.id} size={32} initial={12}>
                {(row) => <Command.Item value={row.item.id}>{row.item.label}</Command.Item>}
              </VirtualList>
            </Command.List>
            <Command.Empty>No actions match.</Command.Empty>
          </Command.Root>
        </Dialog.Popup>
      </Dialog.Root>
      <p style={{ margin: 0 }}>Last action: {last()}</p>
    </div>
  );
}
```

### Virtualized grid picker

Compose `VirtualGrid` inside `Command.List` with `filter="none"` for a searchable 2D swatch or
token picker with full grid ARIA and arrow-key navigation:

```tsx check
import { Command, VirtualGrid } from "@lumiose/ui";
import { signal } from "lumiose";

const SHADES = Array.from({ length: 120 }, (_, i) => {
  const pct = Math.round((i / 119) * 100);
  return { id: `gray-${pct}-${i}`, label: `G${i + 1}`, tone: `${pct}%` };
});

export function VirtualSwatchGrid() {
  const query = signal("");
  const chosen = signal("none");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q
      ? SHADES.filter((s) => s.label.toLowerCase().includes(q) || s.tone.includes(q))
      : SHADES;
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <Command.Root
        class="lu-command"
        filter="none"
        bind:value={query}
        onSelect={(v) => chosen.set(v)}
      >
        <Command.Input placeholder="Filter swatches…" aria-label="Filter swatches" />
        <Command.List aria-label="Grey swatches">
          <VirtualGrid items={filtered()} itemKey={(item) => item.id} columns={4} size={40} gap={4}>
            {(cell) => (
              <Command.Item value={cell.item.id} label={cell.item.label}>
                {cell.item.label}
              </Command.Item>
            )}
          </VirtualGrid>
        </Command.List>
        <Command.Empty>No swatches match.</Command.Empty>
      </Command.Root>
      <p style={{ margin: 0 }}>Selected swatch: {chosen()}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<Command.Root>
  <Command.Trigger /> {/* optional: popover mode */}
  <Command.Popup>
    {" "}
    {/* optional: popover mode */}
    <Command.Input />
    <Command.List>
      <Command.Group>
        <Command.GroupLabel />
        <Command.Item>
          <Command.Shortcut />
        </Command.Item>
        <Command.LinkItem href="/docs" />
      </Command.Group>
      <Command.Separator />
      <Command.Status />
    </Command.List>
    <Command.Empty />
  </Command.Popup>
</Command.Root>
```

| Part                  | Renders                                                                             |
| --------------------- | ----------------------------------------------------------------------------------- |
| `Root`                | `<lu-command>`: owns filtering, keyboard navigation, and optional popover state     |
| `Trigger`             | `<button popovertarget aria-haspopup="dialog">`: opens `Popup` in popover mode      |
| `Popup`               | `<div popover role="dialog" aria-modal="false">`: anchored floating command surface |
| `Input`               | `<input role="combobox" aria-autocomplete="list">`: filter field that keeps focus   |
| `List`                | `<div role="listbox">` or `<div role="grid">` with `VirtualGrid`                    |
| `Group`, `GroupLabel` | `<div role="group">` labelled by its `<div role="presentation">`; auto-hides empty  |
| `Item`                | `<div role="option" data-value>` or `role="gridcell"` in a grid                     |
| `LinkItem`            | `<a role="option">` or `role="gridcell"` in a grid (`value` defaults to `href`)     |
| `Separator`           | `<div role="presentation">`: decorative divider; collapses next to hidden groups    |
| `Shortcut`            | `<span aria-hidden="true">`: trailing keyboard shortcut hint inside an item         |
| `Empty`, `Status`     | `<div role="status">`: shown when nothing matches, or for async/result messages     |

## Headless

```ts
import { Command } from "@lumiose/ui"; // or "@lumiose/ui/command"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/command.css` entry places popover mode and keeps filtered items hidden.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, add `class="lu-command"` on `Command.Root`. Items, group labels,
separators, disabled dimming, inverted highlight, and the popup frame reuse the shared
selectable-item contract from [Theming](theming.md) alongside `Menu`, `Select`, and `Combobox` (no
leading checkmark gutter). Placed directly inside `.lu-dialog`, the command list drops its outer
border so the dialog supplies the single frame.

**With your own CSS**, style parts through `class` and state attributes: `[data-highlighted]` and
`[aria-disabled="true"]` on items, `[aria-expanded]` on `Trigger`, `:popover-open`, `[data-side]`,
and `[data-align]` on `Popup`, and `[hidden]` on filtered items, groups, separators, and `Empty`.

`@lumiose/ui/command.css` handles layout, popover anchor placement, and keeping `[hidden]` parts
hidden.

## Keyboard and focus

| Key                   | Does                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| Typing                | Filters items by `label`, `value`, and `keywords`, hides empty groups, and highlights the first enabled match.  |
| Arrow Down / Arrow Up | Moves highlight across enabled visible items (wraps when `loopFocus` is `true`).                                |
| Home / End            | Moves highlight to the first or last enabled visible item.                                                      |
| Page Down / Page Up   | With `VirtualList` or `VirtualGrid`, jumps by a page of rows.                                                   |
| Arrow Left / Right    | With `VirtualGrid` (when input is empty, caret is at the edge, or `Alt` is held), moves between columns.        |
| Enter                 | Activates the highlighted item or link (clicks it and runs `onSelect`).                                         |
| Escape                | Popover mode: closes popup and returns focus to `Trigger`. Inline/Dialog: clears non-empty query, else bubbles. |
| Tab                   | Leaves the list without stopping on links. Closes the popup in popover mode.                                    |

`Command.Trigger` opens a dialog. Inside it, or in inline mode, `Command.Input` controls the
list. Its `aria-haspopup` matches the list role, `listbox` by default or `grid` with
[Virtual Grid](virtual-grid.md). Focus stays in the input while `aria-activedescendant` tracks
the highlighted option or grid cell. Leaving the inline input clears the highlight.

## Without JavaScript

In popover mode, `Command.Trigger` opens `Command.Popup` through native `popovertarget` and
`popover="auto"`. Tab reaches each enabled `Command.LinkItem`. Enter or a click follows its link.
Disabling the link or its `Command.Root` removes the `href`, so neither can navigate.
Filtering, arrow navigation, custom `filter` predicates and `onSelect` need JavaScript.
An inline [Virtual Grid](virtual-grid.md) or [Virtual List](virtual-list.md) shows the first
window in a scrolling list capped at 20rem. It reserves the estimated height of the remaining
rows. Set `initial` to change how many items the server renders.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-command).

> **Browser support:** Inline and dialog modes work in every modern browser. Popover mode uses the Popover API and CSS
> anchor positioning where available, with `@lumiose/ui`'s placement script fallback elsewhere.

## Related

- [Combobox](combobox.md): single- and multi-value selection backed by form state.
- [Dialog](dialog.md): modal container for composing a command palette.
- [Input Group](input-group.md): wrap `Command.Input` with icons or shortcut hints in one frame.
- [Menu](menu.md): non-searchable action menus and submenus.

## API

### Command.Root

| Prop                                | Type                                         | Default      |                                                                                                                      |
| ----------------------------------- | -------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `value`                             | `string`                                     |              | Controlled search query text. Pair with `onValueChange`.                                                             |
| `defaultValue`                      | `string`                                     |              | Initial search query text when `value` is omitted.                                                                   |
| `onValueChange`                     | `(value: string) => void`                    |              | Called as the query changes (typing, clearing with Escape).                                                          |
| `bind:value`                        | `Signal<string>`                             |              | Stands in for `value` and `onValueChange`.                                                                           |
| `open`, `onOpenChange`, `bind:open` | `boolean`, `(open: boolean) => void`         |              | Control and observe popover open state in `Trigger` + `Popup` mode.                                                  |
| `filter`                            | `"contains" \| "startsWith" \| "none" \| fn` | `"contains"` | Built-in accent-insensitive matching, `"none"` for external search, or custom `(item, query) => boolean` in islands. |
| `loopFocus`                         | `boolean`                                    | `true`       | Wraps Arrow navigation from the last item back to the first and vice versa.                                          |
| `disabled`                          | `boolean`                                    | `false`      | Disables filtering, selection, and opening the popover.                                                              |
| `onSelect`                          | `(value: string) => void`                    |              | Called when any enabled `Item` or `LinkItem` is activated, with its `value`.                                         |

### Command.Popup

Takes `PlacementProps` (`side`, `align`, `sideOffset`, `alignOffset`). Defaults to `side="bottom"` and `align="start"`. Without an explicit `aria-label` or `aria-labelledby`, it is labelled by `Command.Trigger`.

### Command.Item and Command.LinkItem

| Prop           | Type                      | Default |                                                                                              |
| -------------- | ------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `value`        | `string`                  |         | Required on `Item`; optional on `LinkItem` (defaults to `href`). Passed to `onSelect`.       |
| `label`        | `string`                  |         | Text matched when filtering, if different from the visible text (`Shortcut` is ignored).     |
| `keywords`     | `readonly string[]`       |         | Additional search terms matched alongside `label` and `value`.                               |
| `disabled`     | `boolean`                 | `false` | Sets `aria-disabled="true"`; arrows skip it and clicks/Enter do not activate it.             |
| `closeOnClick` | `boolean`                 | `true`  | Closes `Command.Popup` on activation in popover mode; modified link clicks always stay open. |
| `onSelect`     | `(value: string) => void` |         | Called when this item is activated via Enter or click, with its `value`.                     |

Calling `event.preventDefault()` on an `itemselect` event prevents closing the popover.
