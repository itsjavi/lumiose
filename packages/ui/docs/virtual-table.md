# Virtual Table

> A long table that renders only the rows near its scroller's viewport, in islands: a `<table>` with `aria-rowcount`, your head, and a body whose `<tr aria-rowindex>` rows sit between two spacer rows, by [createVirtualizer](virtualizer.md). The children function renders a row's cells once; a row kept under its key updates in place. The server renders the first `initial` rows and a spacer for the rest.

## Examples

```tsx check
import { VirtualTable } from "@lumiose/ui";

const RELEASES = Array.from({ length: 2000 }, (_, i) => ({
  id: `r${i + 1}`,
  version: `1.${Math.floor(i / 10)}.${i % 10}`,
  downloads: (i * 7919) % 10007,
}));

export function ReleaseTable() {
  let box: HTMLDivElement | undefined;
  return (
    <div
      ref={(el) => (box = el)}
      role="region"
      aria-label="Releases"
      tabindex={0}
      style={{
        "inline-size": "100%",
        "max-block-size": "12rem",
        overflow: "auto",
        border: "1px solid var(--lu-border)",
      }}
    >
      <VirtualTable
        style={{ "inline-size": "100%", "border-collapse": "collapse", "font-size": "0.875rem" }}
        items={RELEASES}
        itemKey={(release) => release.id}
        size={32}
        scroller={() => box}
        initial={15}
        colSpan={2}
        head={
          <thead>
            <tr aria-rowindex={1} style={{ "border-block-end": "1px solid var(--lu-border)" }}>
              <th scope="col" style={{ padding: "0.375rem 0.75rem", "text-align": "start" }}>
                Version
              </th>
              <th scope="col" style={{ padding: "0.375rem 0.75rem", "text-align": "end" }}>
                Downloads
              </th>
            </tr>
          </thead>
        }
        rowProps={() => ({ style: "block-size: 32px" })}
        empty={
          <tr>
            <td colspan={2}>No releases yet.</td>
          </tr>
        }
      >
        {(row) => (
          <>
            <td style={{ padding: "0 0.75rem" }}>{row.item.version}</td>
            <td style={{ padding: "0 0.75rem", "text-align": "end" }}>{row.item.downloads}</td>
          </>
        )}
      </VirtualTable>
    </div>
  );
}
```

## Anatomy

```tsx
<VirtualTable
  items={releases()}
  itemKey={(release) => release.id}
  size={32}
  scroller={() => box}
  head={
    <thead>
      <tr aria-rowindex={1}>
        <th scope="col">Version</th>
      </tr>
    </thead>
  }
>
  {(row) => <td>{row.item.version}</td>}
</VirtualTable>
```

| Part           | Renders                                                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VirtualTable` | `<table aria-rowcount>`, `head`, and a `<tbody>` of `<tr data-row aria-rowindex>` rows between `<tr aria-hidden data-spacer>` rows |

## Headless

```ts
import { VirtualTable } from "@lumiose/ui"; // or "@lumiose/ui/virtualizer"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
[Per-component entries](installation.md#import-the-stylesheets) are optional.

Rows stay in the table's flow. Fixed rows get their height from `size`. If you supply a
`style` through `rowProps`, match that height or use `measure` for rows of different heights.
Collapse the borders (`border-collapse: collapse`) to remove the default 2px of `border-spacing`
between rows.
The spacer rows (`[data-spacer]`) have no padding or border. The rows are the component's `<tr>`s:
reach them from the table's class with `:deep()`, as in `.releases :deep(tr[data-row])`. The cells
you render are yours to style; a sticky `<thead>` works as in any scroller.

## Keyboard and focus

Focus the scroller (`tabindex="0"`) to scroll with the arrow keys, Page Up, Page Down, Home and End.
Focus stays with a keyed row through a sort or refetch while the row remains rendered.
If you delete the focused row, filter it out or scroll it out of the rendered window, focus moves
to the table without scrolling. The table has no `keepFocused` because a row outside the window
cannot sit between the spacers (decision-84).

## Without JavaScript

The server renders the head, the first `initial` rows and a spacer for the rest. By default
it fills an estimated 900px, up to 256 rows. The spacer uses `size` for each remaining row.
With `measure`, the script replaces estimates with the rendered heights. See [Virtualizer](virtualizer.md#server-rendering) for tables that must be complete
in the HTML.

> **Script:** 2.66 kB Brotli for the island component with the virtualizer.

> **Browser support:** ResizeObserver: every supported browser.

## Related

- [Virtualizer](virtualizer.md): the primitive the table runs on.
- [Virtual List](virtual-list.md) and [Virtual Grid](virtual-grid.md).

## API

### VirtualTable

| Prop          | Type                                   | Default   |                                                                                                         |
| ------------- | -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `items`       | `readonly T[]`                         |           | The items.                                                                                              |
| `itemKey`     | `(item: T) => string \| number`        |           | The item's identity: a row stays while its key does.                                                    |
| `children`    | `(row: VirtualItem<T>) => JSX.Element` |           | A row's cells, rendered once per row; `row.item` and `row.index` are getters.                           |
| `size`        | `number \| (row: number) => number`    |           | A row's height in px: fixed, or with `measure` the estimate. Fixed rows get this height.                |
| `measure`     | `boolean`                              | `false`   | Measures the rendered rows: their heights replace `size`.                                               |
| `scroller`    | `() => Element \| null \| undefined`   | window    | The element that scrolls, usually a `role="region"` box around the table.                               |
| `head`        | `JSX.Element`                          |           | What comes before the body: `<caption>`, `<colgroup>`, `<thead>`. Give its rows `aria-rowindex` from 1. |
| `headerRows`  | `number`                               | `1`       | How many rows `head` has: `aria-rowcount` is the items plus these, and the body's indexes follow.       |
| `colSpan`     | `number`                               | `1`       | The columns a spacer row spans.                                                                         |
| `empty`       | `JSX.Element`                          |           | A row shown in the body while there are no items.                                                       |
| `overscan`    | `number`                               | `4`       | Rows rendered past each edge of the viewport.                                                           |
| `initial`     | `number`                               | Automatic | Rows to render before mount. Pass `0` to reserve the height with no items.                              |
| `rowProps`    | `(item: T, index: number) => tr props` |           | Attributes of each row: data attributes, a title.                                                       |
| `virtualizer` | `(virtualizer: Virtualizer) => void`   |           | Receives the [virtualizer](virtualizer.md), for `scrollToIndex()`.                                      |

Every other `<table>` prop passes through: `class`, `aria-label`, `id`.
