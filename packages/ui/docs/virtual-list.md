# Virtual List

> A long list that renders only the rows near the viewport, in islands: a `<ul>` whose rows are `<li>`s placed by [createVirtualizer](virtualizer.md), each keyed by `itemKey` and carrying `aria-posinset` and `aria-setsize`. The children function renders a row's content once; a row kept under its key keeps its DOM and state while its item updates in place. The server renders the first `initial` rows in flow.

## Examples

A thousand people in a scroll box, the first 20 in the server's HTML:

```tsx check
import { VirtualList, type Virtualizer } from "@lumiose/ui";

const PEOPLE = Array.from({ length: 1000 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `Person ${i + 1}`,
}));

export function PeopleList() {
  let box: HTMLDivElement | undefined;
  let list: Virtualizer | undefined;
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "100%" }}>
      <button
        type="button"
        class="lu-button"
        style={{ "justify-self": "start" }}
        onClick={() => list?.scrollToIndex(499, { align: "start" })}
      >
        Go to person 500
      </button>
      <div
        ref={(el) => (box = el)}
        role="region"
        aria-label="People"
        tabindex={0}
        style={{
          "inline-size": "100%",
          "max-block-size": "9.5rem",
          overflow: "auto",
          border: "1px solid var(--lu-border)",
          padding: "0 0.75rem",
        }}
      >
        <VirtualList
          aria-label="People"
          style={{ margin: "0", padding: "0", "list-style": "none" }}
          items={PEOPLE}
          itemKey={(person) => person.id}
          size={36}
          initial={20}
          scroller={() => box}
          virtualizer={(v) => (list = v)}
        >
          {(row) => (
            <span style={{ display: "flex", "align-items": "center", "block-size": "36px" }}>
              {row.index + 1}. {row.item.name}
            </span>
          )}
        </VirtualList>
      </div>
    </div>
  );
}
```

## Anatomy

```tsx
<VirtualList items={people()} itemKey={(person) => person.id} size={40}>
  {(row) => <a href={`/people/${row.item.id}`}>{row.item.name}</a>}
</VirtualList>
```

| Part          | Renders                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------- |
| `VirtualList` | `<ul>`, `total()` tall and `position: relative` once mounted; an `<li data-row aria-posinset aria-setsize>` per row |

## Headless

```ts
import { VirtualList } from "@lumiose/ui"; // or "@lumiose/ui/virtualizer"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
[Per-component entries](installation.md#import-the-stylesheets) are optional.

Unstyled. Before mount the rows are in flow (each `size` tall, the rest of the list's height a
`padding-block-end`), so the server's list already has its full height. Once mounted the `<ul>`
gets `data-mounted`, `position: relative` and its total height, and each `<li>` `position:
absolute`, `inset: 0 0 auto` and a `transform`. Style with `class` on the list, `[data-mounted]`,
and the rows through the list's class: they are the component's elements, so a scoped selector
reaches them with `:deep()`, as in `.people :deep(li)`. The content you render is yours to style.

## Keyboard and focus

Tab follows the rows in DOM order. By default, `keepFocused` keeps the focused row rendered
when you scroll past it. Focus and local state stay with a keyed row while it remains rendered.
If deletion, filtering or a change of window removes the focused row, focus moves to the list
without scrolling. In a picker, focus stays in the input.

Inside
`Combobox.List`, `Autocomplete.List`, or `Command.List`, the list registers itself automatically
for `scrollToIndex`, `PageUp`/`PageDown`/`Home`/`End`, active-item pinning (so
`aria-activedescendant` stays mounted), and `aria-setsize`/`aria-posinset` reflecting the full
filtered dataset (use `filter="none"` / `mode="none"` for 10,000+ items).

## Without JavaScript

The server renders the first `initial` rows in flow. By default it fills an estimated 900px
(400px in a picker), up to 256 rows. It includes `gap` between rows and reserves the remaining
height from `size`. With `measure`, the script uses the rendered heights as soon as it has them.

A virtual picker limits its scrolling list to 20rem or the available space. Override
`max-block-size` on the picker's `List` and set `initial` for a taller viewport. See
[Virtualizer](virtualizer.md#server-rendering) for the takeover and for lists that must be
complete in the HTML.

> **Script:** 2.95 kB Brotli for the island component with the virtualizer.

> **Browser support:** ResizeObserver (for `measure`): every supported browser.

## Related

- [Virtualizer](virtualizer.md): the primitive the list runs on, for other layouts.
- [Virtual Grid](virtual-grid.md) and [Virtual Table](virtual-table.md).
- [Combobox](combobox.md#virtualized-list-10000-items) and [Command](command.md#virtualized-list-palette-inline-and-dialog): searchable pickers backed by `VirtualList`.

## API

### VirtualList

| Prop          | Type                                   | Default   |                                                                                                                |
| ------------- | -------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------- |
| `items`       | `readonly T[]`                         |           | The items.                                                                                                     |
| `itemKey`     | `(item: T) => string \| number`        |           | The item's identity, such as its record's id: a row stays while its key does.                                  |
| `children`    | `(row: VirtualItem<T>) => JSX.Element` |           | A row's content, rendered once per row. `row.item` and `row.index` are getters: read them where they are used. |
| `size`        | `number \| (row: number) => number`    |           | A row's height in px: fixed (the `<li>` gets it), or with `measure` the estimate.                              |
| `measure`     | `boolean`                              | `false`   | Measures the rendered rows (one ResizeObserver): their heights replace `size`.                                 |
| `gap`         | `number`                               | `0`       | The px between rows.                                                                                           |
| `overscan`    | `number`                               | `4`       | Rows rendered past each edge of the viewport.                                                                  |
| `scroller`    | `() => Element \| null \| undefined`   | window    | The element that scrolls.                                                                                      |
| `initial`     | `number`                               | Automatic | Rows to render before mount. Pass `0` to reserve the height with no items.                                     |
| `keepFocused` | `boolean`                              | `true`    | Keeps the row that holds focus rendered while the list scrolls away from it.                                   |
| `itemProps`   | `(item: T, index: number) => li props` |           | Attributes of each `<li>`: data attributes, a title. Not `style`, which places the row.                        |
| `virtualizer` | `(virtualizer: Virtualizer) => void`   |           | Receives the [virtualizer](virtualizer.md), for `scrollToIndex()` and `range()`.                               |

Every other `<ul>` prop passes through: `class`, `aria-label`, `aria-labelledby`, `id`. A `style`
object applies too, with the list's own properties (its padding, position and height) over it.
