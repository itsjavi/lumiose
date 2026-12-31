# Virtual Grid

> A long grid that renders only the rows near the viewport, in islands: a `<ul>` of `<li>` cells placed in rows of as many columns as the width fits (`minItemWidth`, like CSS's `auto-fill`) or of `columns`, by [createVirtualizer](virtualizer.md). Rows have a fixed height, or each is as tall as its tallest measured cell. The server renders the first `initial` cells in flow for your CSS grid to lay out, and the island takes those same keyed cells over. 3.14 kB brotli with the virtualizer.

```ts
import { VirtualGrid } from "@lumiose/ui"; // or "@lumiose/ui/virtualizer"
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

## API

### VirtualGrid

| Prop           | Type                                    | Default |                                                                                                                                       |
| -------------- | --------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `readonly T[]`                          |         | The items.                                                                                                                            |
| `itemKey`      | `(item: T) => string \| number`         |         | The item's identity: a cell stays while its key does.                                                                                 |
| `children`     | `(cell: VirtualItem<T>) => JSX.Element` |         | A cell's content, rendered once per cell; `cell.item` and `cell.index` are getters.                                                   |
| `size`         | `number \| (row: number) => number`     |         | A row's height in px: fixed (each cell gets it), or with `measure` the estimate. A function may read the virtualizer's `itemWidth()`. |
| `measure`      | `boolean`                               | `false` | Measures the cells: each row is as tall as its tallest.                                                                               |
| `minItemWidth` | `number`                                |         | As many columns of at least this many px as the container's width fits.                                                               |
| `minColumns`   | `number`                                | `1`     | The fewest columns with `minItemWidth`, before mount too.                                                                             |
| `columns`      | `number`                                | `1`     | A fixed number of columns, without `minItemWidth`.                                                                                    |
| `gap`          | `number`                                | `0`     | The px between rows.                                                                                                                  |
| `columnGap`    | `number`                                | `gap`   | The px between columns.                                                                                                               |
| `overscan`     | `number`                                | `4`     | Rows rendered past each edge of the viewport.                                                                                         |
| `scroller`     | `() => Element \| null \| undefined`    | window  | The element that scrolls.                                                                                                             |
| `initial`      | `number`                                | `0`     | The cells rendered before mount (in whole rows of `minColumns`): the server's HTML.                                                   |
| `keepFocused`  | `boolean`                               | `true`  | Keeps the row of the focused cell rendered while the grid scrolls away from it.                                                       |
| `itemProps`    | `(item: T, index: number) => li props`  |         | Attributes of each `<li>`. Not `style`, which places the cell.                                                                        |
| `virtualizer`  | `(virtualizer: Virtualizer) => void`    |         | Receives the [virtualizer](virtualizer.md): `scrollToIndex()`, `itemWidth()`, `columns()`.                                            |

Every other `<ul>` prop passes through. A `style` lays out the server's cells before mount (a
CSS grid); once mounted, a `style` object stays under the grid's own position and height.

## Example

1,200 entries in a scroll box. The server renders the first 48 in a CSS grid of the same columns
(the `style`, kept until the grid mounts), and the island places the same cells:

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
          display: "grid",
          "grid-template-columns": "repeat(auto-fill, minmax(76px, 1fr))",
          gap: "8px",
        }}
        items={ENTRIES}
        itemKey={(entry) => entry.id}
        minItemWidth={76}
        gap={8}
        size={56}
        initial={48}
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

The same server layout in CSS, for a grid whose columns change at breakpoints:

```css
.entries:not([data-mounted]) {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  gap: 8px;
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
          <VirtualGrid
            items={filtered()}
            itemKey={(item) => item.id}
            columns={4}
            size={40}
            gap={4}
            initial={16}
          >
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

## Styling

Unstyled. Before mount the cells are in flow: lay them out with a CSS grid, in the grid's `style`
or under `:not([data-mounted])`, with the columns and gaps the grid computes (`repeat(auto-fill,
minmax(<minItemWidth>px, 1fr))` and `gap`), and the cells take the same places once mounted.
Mounted, the `<ul>` gets `data-mounted`, `position: relative` and its total height, and each `<li>`
`position: absolute`, its column as `left`, the column's width, its row as a `translateY`, and with
a fixed `size` the row's height. Give the content `block-size: 100%` to fill a fixed cell. The cells
are the component's elements: reach them from the grid's class with `:deep()`
(`.entries :deep(li)`); `[data-row]` is each cell's row. Inside `Combobox.List`,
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

The server renders the first `initial` cells, which your CSS lays out. With the default
`initial={0}`, the grid starts empty. When the script measures the columns, it sets the
height for all rows, which can move content below the grid. See
[Virtualizer](virtualizer.md#server-rendering) for grids that must be complete in the HTML.

## Browser support

ResizeObserver (for `measure` and the width): every supported browser. Cells are placed left to
right.

## Related

- [Virtualizer](virtualizer.md): the primitive the grid runs on.
- [Virtual List](virtual-list.md) and [Virtual Table](virtual-table.md).
- [Combobox](combobox.md#virtualized-grid-picker-searchable-2d-grid) and [Command](command.md#virtualized-grid-picker): searchable pickers backed by `VirtualGrid`.
