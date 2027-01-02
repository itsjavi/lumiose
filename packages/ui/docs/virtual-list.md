# Virtual List

> Virtual List lets readers scroll through a long list while rendering only nearby rows. In an island, each keyed row keeps its state while it stays mounted.

## Examples

```tsx check
import { VirtualList, type Virtualizer } from "@lumiose/ui";
import { Button } from "#/components/ui/button.tsx";

const PEOPLE = Array.from({ length: 1000 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `Person ${i + 1}`,
}));

export function PeopleList() {
  let box: HTMLDivElement | undefined;
  let list: Virtualizer | undefined;
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "100%" }}>
      <Button
        style={{ "justify-self": "start" }}
        onClick={() => list?.scrollToIndex(499, { align: "start" })}
      >
        Go to person 500
      </Button>
      <div
        ref={(el) => (box = el)}
        role="region"
        aria-label="People"
        tabindex={0}
        style={{
          "max-block-size": "9.5rem",
          overflow: "auto",
          border: "1px solid var(--lu-border, currentColor)",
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

The server renders 20 of the 1,000 people. In an island the button scrolls to the 500th.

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
Per-component CSS is optional. Virtual List has no theme class or stylesheet.

Style your content directly. In scoped CSS, reach generated rows with `:deep()`, as in
`.people :deep(li[data-row])` for `class="people"`. On mount the list gets `data-mounted`, relative positioning
and its total height. [The virtualizer](virtualizer.md) places each row with
`position: absolute`, `inset: 0 0 auto` and a transform.

## Keyboard and focus

Tab follows DOM order. By default `keepFocused` keeps the focused row mounted as you
scroll away. Keyed rows update in place. If filtering, deletion or a window change removes
the focused row, focus moves to the list without scrolling.

Inside `Combobox.List`, `Autocomplete.List` or `Command.List`, focus stays in the input.
Registration is automatic for `scrollToIndex`, Page Up, Page Down, Home and End.
The active row stays mounted for `aria-activedescendant`. `aria-setsize` and `aria-posinset`
describe the full filtered set. For 10,000+ items use `filter="none"` or `mode="none"`.

## Without JavaScript

The server renders the first `initial` rows in flow. By default they cover an estimated 900px
(400px in pickers), capped at 256 rows. Each takes `size` pixels with `gap` between rows.
`padding-block-end` reserves the rest. With `measure`, rendered heights replace estimates on mount.

Pickers limit `List` to 20rem or the available space. Override `max-block-size` and set `initial`
for taller lists. See [Virtualizer](virtualizer.md#server-rendering) for hydration and complete HTML.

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
