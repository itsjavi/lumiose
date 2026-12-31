# Virtual Grid

> A long grid that renders only the rows near the viewport, in islands: a `<ul>` of `<li>` cells placed in rows of as many columns as the width fits (`minItemWidth`, like CSS's `auto-fill`) or of `columns`, by [createVirtualizer](virtualizer.md). Rows have a fixed height, or each is as tall as its tallest measured cell. The server lays out the first cells in a CSS grid and reserves the estimated height of all rows.

## Examples

The server renders the first window of 1,200 entries in a scroll box.

```tsx check
import { VirtualGrid } from "@lumiose/ui";

const ENTRIES = Array.from({ length: 1200 }, (_, i) => ({ id: `e${i + 1}`, label: `#${i + 1}` }));

export function EntryGrid() {
  let box: HTMLDivElement | undefined;
  return (
    <div
      ref={(el) => (box = el)}
      role="region"
      aria-label="Entries"
      tabindex={0}
      style={{ "inline-size": "100%", "max-block-size": "12rem", overflow: "auto" }}
    >
      <VirtualGrid
        aria-label="Entries"
        style={{
          margin: "0",
          padding: "0",
          "list-style": "none",
        }}
        items={ENTRIES}
        itemKey={(entry) => entry.id}
        minItemWidth={76}
        gap={8}
        size={56}
        scroller={() => box}
      >
        {(cell) => (
          <button
            type="button"
            class="lu-button"
            style={{ "inline-size": "100%", "block-size": "56px" }}
          >
            {cell.item.label}
          </button>
        )}
      </VirtualGrid>
    </div>
  );
}
```

### Searchable virtualized grid picker

Place `VirtualGrid` inside `Command.List` (or `Combobox.List`) with `filter="none"` to get a
searchable 2D picker with `role="grid"`, `role="row"`, `role="gridcell"`, active-row pinning, and
2D arrow-key navigation across thousands of cells:

```tsx check
import { Command, VirtualGrid } from "@lumiose/ui";
import { signal } from "lumiose";

const CELLS = Array.from({ length: 1200 }, (_, i) => ({
  id: `cell-${i + 1}`,
  label: `#${i + 1}`,
}));

export function SearchableVirtualGrid() {
  const query = signal("");
  const chosen = signal("none");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? CELLS.filter((cell) => cell.label.toLowerCase().includes(q)) : CELLS;
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "max-inline-size": "20rem" }}>
      <Command.Root
        class="lu-command"
        filter="none"
        bind:value={query}
        onSelect={(v) => chosen.set(v)}
      >
        <Command.Input placeholder="Filter 1,200 cells…" aria-label="Filter cells" />
        <Command.List aria-label="Grid cells">
          <VirtualGrid items={filtered()} itemKey={(item) => item.id} columns={4} size={40} gap={4}>
            {(cell) => (
              <Command.Item value={cell.item.id} label={cell.item.label}>
                {cell.item.label}
              </Command.Item>
            )}
          </VirtualGrid>
        </Command.List>
        <Command.Empty>No cells match.</Command.Empty>
      </Command.Root>
      <p style={{ margin: 0 }}>Selected: {chosen()}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<VirtualGrid items={cards()} itemKey={(card) => card.id} minItemWidth={192} gap={16} size={160}>
  {(cell) => <Card card={cell.item} />}
</VirtualGrid>
```

| Part                     | Renders                                                                                                    |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Standalone `VirtualGrid` | `<ul>`, `total()` tall once mounted; an `<li data-row aria-posinset aria-setsize>` per cell, a column wide |
| Inside a picker          | A presentational `<ul>` and `<li data-row>` around each `<div role="row">` of grid cells                   |

## Headless

```ts
import { VirtualGrid } from "@lumiose/ui"; // or "@lumiose/ui/virtualizer"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
[Per-component entries](installation.md#import-the-stylesheets) are optional.

Before mount the grid uses CSS to lay out the cells with `columns` or `minItemWidth`,
`minColumns`, `gap` and `columnGap`. The responsive grid reserves the remaining height with
an `aria-hidden` spacer (`[data-spacer]`). Use `li[data-row]` to style only the cells.
Mounted, the `<ul>` gets `data-mounted`, `position: relative` and its total height, and each `<li>`
`position: absolute`, its column as `left`, the column's width, its row as a `translateY`, and with
a fixed `size` the row's height. Give the content `block-size: 100%` to fill a fixed cell. The cells
are the component's elements: reach them from the grid's class with `:deep()`
(`.entries :deep(li[data-row])`); `[data-row]` is each cell's row. Inside `Combobox.List`,
`Autocomplete.List`, or `Command.List`, the picker list takes `role="grid"` with `aria-rowcount` and
`aria-colcount`. The grid renders `<div role="row">` wrappers with `aria-rowindex`, sets
`role="gridcell"` and `aria-colindex` on items, pins the active row, and supports 2D arrow and
`PageUp`/`PageDown` navigation (use `filter="none"` / `mode="none"` for 10,000+ items).

## Keyboard and focus

In a picker, focus stays in the input. Arrow keys move the highlight between grid cells.

In a standalone grid, Tab follows the cells in row order. By default, `keepFocused` keeps the
focused cell's row rendered when you scroll past it. Focus and local state stay with a keyed
cell while it remains rendered. If deletion, filtering or a change of window removes the focused
cell, focus moves to the grid's list element without scrolling.

## Without JavaScript

The server renders the first `initial` cells. By default it estimates a 1024px-wide,
900px-tall viewport (400px tall in a picker), capped at 256 cells before rounding up to
whole rows of `columns` or `minColumns`. Set `initial` to cover a larger viewport.

CSS fits the columns to the actual width. The grid reserves the remaining height from the
item count, `size` and gaps. With responsive columns and a size function it uses the average
row estimate for the spacer. With `measure`, rows stay in flow until the script measures them.
In a picker, the scrolling `List` is capped at 20rem or the available space. Override its
`max-block-size` to change the viewport.

See [Virtualizer](virtualizer.md#server-rendering) for grids that must be complete in the HTML.

> **Script:** 3.81 kB Brotli for the island component with the virtualizer.

> **Browser support:** ResizeObserver (for `measure` and the width): every supported browser. Cells are placed left to
> right.

## Related

- [Virtualizer](virtualizer.md): the primitive the grid runs on.
- [Virtual List](virtual-list.md) and [Virtual Table](virtual-table.md).
- [Combobox](combobox.md#virtualized-grid-picker-searchable-2d-grid) and [Command](command.md#virtualized-grid-picker): searchable pickers backed by `VirtualGrid`.

## API

### VirtualGrid

| Prop           | Type                                    | Default   |                                                                                                                                       |
| -------------- | --------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `readonly T[]`                          |           | The items.                                                                                                                            |
| `itemKey`      | `(item: T) => string \| number`         |           | The item's identity: a cell stays while its key does.                                                                                 |
| `children`     | `(cell: VirtualItem<T>) => JSX.Element` |           | A cell's content, rendered once per cell; `cell.item` and `cell.index` are getters.                                                   |
| `size`         | `number \| (row: number) => number`     |           | A row's height in px: fixed (each cell gets it), or with `measure` the estimate. A function may read the virtualizer's `itemWidth()`. |
| `measure`      | `boolean`                               | `false`   | Measures the cells: each row is as tall as its tallest.                                                                               |
| `minItemWidth` | `number`                                |           | As many columns of at least this many px as the container's width fits.                                                               |
| `minColumns`   | `number`                                | `1`       | The fewest columns with `minItemWidth`, before mount too.                                                                             |
| `columns`      | `number`                                | `1`       | A fixed number of columns, without `minItemWidth`.                                                                                    |
| `gap`          | `number`                                | `0`       | The px between rows.                                                                                                                  |
| `columnGap`    | `number`                                | `gap`     | The px between columns.                                                                                                               |
| `overscan`     | `number`                                | `4`       | Rows rendered past each edge of the viewport.                                                                                         |
| `scroller`     | `() => Element \| null \| undefined`    | window    | The element that scrolls.                                                                                                             |
| `initial`      | `number`                                | Automatic | Cells to render before mount. Pass `0` to reserve the height with no items.                                                           |
| `keepFocused`  | `boolean`                               | `true`    | Keeps the row of the focused cell rendered while the grid scrolls away from it.                                                       |
| `itemProps`    | `(item: T, index: number) => li props`  |           | Attributes of each `<li>`. Not `style`, which places the cell.                                                                        |
| `virtualizer`  | `(virtualizer: Virtualizer) => void`    |           | Receives the [virtualizer](virtualizer.md): `scrollToIndex()`, `itemWidth()`, `columns()`.                                            |

Every other `<ul>` prop passes through. The grid applies its layout over your `style` object.
