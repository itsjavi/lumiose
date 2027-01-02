# Virtual Grid

> Virtual Grid lets readers browse many items in rows and columns while rendering only nearby rows. Fix the column count or fit as many as the width allows.

## Examples

```tsx check
import { VirtualGrid } from "@lumiose/ui";
import { Button } from "#/components/ui/button.tsx";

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
          <Button style={{ "inline-size": "100%", "block-size": "56px" }}>{cell.item.label}</Button>
        )}
      </VirtualGrid>
    </div>
  );
}
```

### Searchable virtualized grid picker

Use the [themed Command](command.md) with `filter="none"` to search 1,200 entries
in an island. The same layout works in `Combobox.List`.

```tsx check
import { Command } from "#/components/ui/command.tsx";
import { VirtualGrid } from "@lumiose/ui";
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
      <Command.Root filter="none" bind:value={query} onSelect={(v) => chosen.set(v)}>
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
Per-component CSS is optional. Virtual Grid has no theme class or stylesheet.

Select `li[data-row]` to skip the hidden spacer (`[data-spacer]`). In scoped CSS, use
`:deep()` as in `.entries :deep(li[data-row])`. `[data-row]` holds the row index.
Use `block-size: 100%` to fill fixed cells.
After mount, `data-mounted` marks the relatively positioned list. [The virtualizer](virtualizer.md)
sets its total height and places cells absolutely by column (`left` and width) and row
(`translateY` and fixed height if supplied).

In `Combobox.List`, `Autocomplete.List` or `Command.List` the list gets `role="grid"`,
`aria-rowcount` and `aria-colcount`. Rows get `aria-rowindex`. Items get `role="gridcell"`
and `aria-colindex`. For 10,000+ items use `filter="none"` or `mode="none"`.

## Keyboard and focus

Tab follows row order. By default `keepFocused` pins the focused cell's row while scrolling.
Mounted keyed cells keep focus and state. If filtering, deletion or a window change removes
that cell, focus moves to the list without scrolling.

In pickers, focus stays in the input. Arrows move across rows and columns. Page Up and
Page Down move by a page. The active row stays mounted.

## Without JavaScript

The server renders the first `initial` cells. It estimates a 1024×900px viewport (400px high in a picker),
caps the estimate at 256 cells, then rounds up to whole rows of `columns` or `minColumns`.
Increase `initial` for a larger viewport. Picker lists use at most 20rem or the available
space unless you override `max-block-size`.

CSS Grid fits `columns` or uses `minItemWidth` like `auto-fill`, respecting `minColumns`,
`gap` and `columnGap`. The spacer reserves the remaining rows using `size` and gaps,
averaging estimates for responsive grids with a size function. With `measure`, rows stay
in flow until measured. See [Virtualizer](virtualizer.md#server-rendering) for complete HTML.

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
