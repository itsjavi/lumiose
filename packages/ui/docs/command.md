# Command

> Command lets people search actions and links and run them from the keyboard. Show the list inline, in a popover or in a modal command palette.

## Examples

```sh
npx lumiose ui add command
```

```tsx check
import { Command } from "#/components/ui/command.tsx";
import { signal } from "lumiose";

export function QuickCommands() {
  const query = signal("");
  const last = signal("None");
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "22rem" }}>
      <Command.Root bind:value={query} onSelect={(v) => last.set(v)}>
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

### Open commands from a button

Pair `Command.Trigger` and `Command.Popup` for a floating list. `bind:open` tracks the popup.

```tsx check
import { Command } from "#/components/ui/command.tsx";
import { signal } from "lumiose";

export function CommandPopover() {
  const open = signal(false);
  return (
    <Command.Root bind:open={open}>
      <Command.Trigger>Actions…</Command.Trigger>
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

### Toggle a palette with ⌘K or Ctrl+K

Add [Dialog](dialog.md) with `npx lumiose ui add dialog`. Put `Command.Root` directly
inside `Dialog.Popup` and register the shortcut in an island. There is no `Command.Dialog`.

```tsx check
import { Command } from "#/components/ui/command.tsx";
import { Dialog } from "#/components/ui/dialog.tsx";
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
      <Dialog.Trigger>Command palette (⌘K)</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title
          style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}
        >
          Command palette
        </Dialog.Title>
        <Command.Root onSelect={() => open.set(false)}>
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

Set `filter="none"` to search all 1,000 actions before `VirtualList` renders the visible rows.
The inline list and dialog share a query.

```tsx check
import { Command } from "#/components/ui/command.tsx";
import { Dialog } from "#/components/ui/dialog.tsx";
import { VirtualList } from "@lumiose/ui";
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
      <Command.Root filter="none" bind:value={query} onSelect={(v) => last.set(v)}>
        <Command.Input placeholder="Search 1,000 actions…" aria-label="Search actions" />
        <Command.List aria-label="Actions">
          <VirtualList items={filtered()} itemKey={(item) => item.id} size={32} initial={12}>
            {(row) => <Command.Item value={row.item.id}>{row.item.label}</Command.Item>}
          </VirtualList>
        </Command.List>
        <Command.Empty>No actions match.</Command.Empty>
      </Command.Root>
      <Dialog.Root bind:open={open}>
        <Dialog.Trigger style={{ "justify-self": "start" }}>Open in dialog</Dialog.Trigger>
        <Dialog.Popup>
          <Dialog.Title
            style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}
          >
            Search actions
          </Dialog.Title>
          <Command.Root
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

Filter the swatches before passing them to `VirtualGrid`. Arrow keys move between cells.

```tsx check
import { Command } from "#/components/ui/command.tsx";
import { VirtualGrid } from "@lumiose/ui";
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
      <Command.Root filter="none" bind:value={query} onSelect={(v) => chosen.set(v)}>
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
The optional `@lumiose/ui/command.css` entry positions the popup and keeps filtered items hidden.

Style `class`, `[data-highlighted]` and `[aria-disabled="true"]` on items, `[aria-expanded]`
on the trigger and `:popover-open`, `[data-side]` and `[data-align]` on the popup.
Adjust `--lu-side-offset` and `--lu-align-offset`. Filtered items, groups, separators
and `Empty` use `[hidden]`.

The [theme](themed-components.md#import-uicss) uses `lu-command` on `Root` and `lu-button`
on `Trigger` (`variant="primary"`, `"secondary"` or `"destructive"`). [Shared item styles](themed-components.md#the-components)
in `items.css` frame the popup, style group labels and separators, dim disabled items
and invert the highlight without reserving checkmark space. Focusing the search input draws
one ring around the input and results. Directly inside `.lu-dialog`,
the inline list drops its border so the dialog supplies the frame.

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

The trigger opens a non-modal dialog. In every mode focus stays in the input while
`aria-activedescendant` tracks the highlighted option or grid cell. Leaving the inline
input clears the highlight.

## Without JavaScript

`popovertarget` and `popover="auto"` open the popup. Tab reaches each enabled link.
Enter or a click follows them. Disabling a link or its `Root` removes `href`.
The [command element](how-it-works.md#lu-command) adds filtering, arrow keys and selection.
Custom `filter` functions and `onSelect` need an island.

Inline [Virtual Grid](virtual-grid.md) and [Virtual List](virtual-list.md) render the
first `initial` items in a scrolling list capped at 20rem. Remaining rows reserve
their estimated height.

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
| `bind:value`                        | `Signal<string>`                             |              | Combines `value` and `onValueChange`.                                                                                |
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

See [How it works](how-it-works.md#lu-command) for cancelling dismissal on selection.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `LinkItem` | — | A function that forwards props to the native link. |
| `render` | `Popup`, `List`, `Item`, `Group`, `GroupLabel`, `Empty`, `Status`, `Separator`, `Shortcut` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
