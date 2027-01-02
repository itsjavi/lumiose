# Combobox

> Combobox lets people search a list and choose one or more options. The input shows the label and the form submits the value.

## Examples

```sh
npx lumiose ui add combobox
```

Add the button with `npx lumiose ui add button`.

```tsx check
import { Combobox } from "#/components/ui/combobox.tsx";
import { Button } from "#/components/ui/button.tsx";

export function CityField() {
  return (
    <form method="post">
      <Combobox.Root name="city" defaultValue="lis" required>
        <Combobox.Label>City</Combobox.Label>
        <Combobox.Input placeholder="Search cities" />
        <Combobox.Clear aria-label="Clear city" />
        <Combobox.Trigger aria-label="Show cities" />
        <Combobox.Popup>
          <Combobox.List>
            <Combobox.Item value="ber">Berlin</Combobox.Item>
            <Combobox.Item value="lis">Lisbon</Combobox.Item>
            <Combobox.Item value="mad">Madrid</Combobox.Item>
          </Combobox.List>
          <Combobox.Empty>No city matches.</Combobox.Empty>
        </Combobox.Popup>
      </Combobox.Root>
      <Button type="submit">Save</Button>
    </form>
  );
}
```

### Choose several tags from async results

With `filter="none"`, new results reflect the selection and open the popup as you type.
Chosen values keep their labels when results change. In an island, `bind:value={tags}`
combines `value={tags()}` and `onValueChange={(next) => tags.set(next)}`.

```tsx check
import { Combobox } from "#/components/ui/combobox.tsx";
import { signal } from "lumiose";

const TAGS = ["accessibility", "bug", "docs", "performance", "security", "ui"];

/** Stands in for a request to your API: the tags that contain `text`, a moment later. */
function searchTags(text: string): Promise<string[]> {
  const query = text.trim().toLowerCase();
  const found = query ? TAGS.filter((tag) => tag.includes(query)) : [];
  return new Promise((resolve) => setTimeout(() => resolve(found), 200));
}

export function TagPicker() {
  const tags = signal<string[]>([]);
  const results = signal<string[]>([]);
  const searching = signal(false);
  const search = async (text: string) => {
    searching.set(true);
    results.set(await searchTags(text));
    searching.set(false);
  };
  return (
    <Combobox.Root multiple name="tags" filter="none" bind:value={tags}>
      <Combobox.Label>Tags</Combobox.Label>
      <Combobox.Chips />
      <Combobox.Input
        placeholder="Search tags"
        onInput={(event) => search((event.currentTarget as HTMLInputElement).value)}
      />
      <Combobox.Popup>
        <Combobox.List>
          {results().map((tag) => (
            <Combobox.Item value={tag}>{tag}</Combobox.Item>
          ))}
        </Combobox.List>
        <Combobox.Status>{searching() ? "Searching…" : ""}</Combobox.Status>
      </Combobox.Popup>
    </Combobox.Root>
  );
}
```

### Virtualized list (10,000 items)

Use `filter="none"` to search the whole list. `itemToStringLabel` keeps the selected
label visible when its row scrolls out of view.

```tsx check
import { Combobox } from "#/components/ui/combobox.tsx";
import { VirtualList } from "@lumiose/ui";
import { signal } from "lumiose";

const CITIES = Array.from({ length: 10_000 }, (_, i) => ({
  value: `city-${i}`,
  label: `City #${i + 1}`,
}));
const CITY_LABELS = new Map(CITIES.map((city) => [city.value, city.label]));

export function VirtualCityPicker() {
  const value = signal("city-4999");
  const query = signal("");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? CITIES.filter((c) => c.label.toLowerCase().includes(q)) : CITIES;
  };
  return (
    <div style={{ display: "grid", gap: "0.5rem", "max-inline-size": "18rem" }}>
      <Combobox.Root
        bind:value={value}
        filter="none"
        itemToStringLabel={(id) => CITY_LABELS.get(id)}
      >
        <Combobox.Label>City (10,000 items)</Combobox.Label>
        <Combobox.Input
          placeholder="Search cities…"
          on:input={(event: Event) => query.set((event.target as HTMLInputElement).value)}
        />
        <Combobox.Trigger aria-label="Toggle cities" />
        <Combobox.List>
          <VirtualList items={filtered()} itemKey={(item) => item.value} size={32} initial={12}>
            {(row) => <Combobox.Item value={row.item.value}>{row.item.label}</Combobox.Item>}
          </VirtualList>
        </Combobox.List>
      </Combobox.Root>
      <p style={{ margin: 0 }}>
        Selected: {value() ? (CITY_LABELS.get(value()) ?? value()) : "none"}
      </p>
    </div>
  );
}
```

### Virtualized grid picker (searchable 2D grid)

Use `VirtualGrid` for multiple columns. Arrow keys move between rows and columns.
Page Up and Page Down move by a page of rows.

```tsx check
import { Combobox } from "#/components/ui/combobox.tsx";
import { VirtualGrid } from "@lumiose/ui";
import { signal } from "lumiose";

const TOKENS = Array.from({ length: 240 }, (_, i) => ({
  value: `tok-${i + 1}`,
  label: `T${String(i + 1).padStart(3, "0")}`,
}));
const TOKEN_LABELS = new Map(TOKENS.map((token) => [token.value, token.label]));

export function VirtualTokenGridPicker() {
  const value = signal("tok-42");
  const query = signal("");
  const filtered = () => {
    const q = query().trim().toLowerCase();
    return q ? TOKENS.filter((t) => t.label.toLowerCase().includes(q)) : TOKENS;
  };
  return (
    <div style={{ display: "grid", gap: "0.5rem", "max-inline-size": "18rem" }}>
      <Combobox.Root
        bind:value={value}
        filter="none"
        itemToStringLabel={(id) => TOKEN_LABELS.get(id)}
      >
        <Combobox.Label>Token (virtualized grid)</Combobox.Label>
        <Combobox.Input
          placeholder="Search 240 tokens…"
          on:input={(event: Event) => query.set((event.target as HTMLInputElement).value)}
        />
        <Combobox.Trigger aria-label="Toggle token grid" />
        <Combobox.List>
          <VirtualGrid
            items={filtered()}
            itemKey={(item) => item.value}
            columns={4}
            size={36}
            gap={4}
            initial={16}
          >
            {(cell) => (
              <Combobox.Item value={cell.item.value} label={cell.item.label}>
                {cell.item.label}
              </Combobox.Item>
            )}
          </VirtualGrid>
        </Combobox.List>
      </Combobox.Root>
      <p style={{ margin: 0 }}>
        Selected: {value() ? (TOKEN_LABELS.get(value()) ?? value()) : "none"}
      </p>
    </div>
  );
}
```

## Anatomy

```tsx
<Combobox.Root>
  <Combobox.Label />
  <Combobox.Chips />
  <Combobox.Input />
  <Combobox.Clear />
  <Combobox.Trigger />
  <Combobox.Popup>
    <Combobox.List>
      <Combobox.Item />
      <Combobox.Group>
        <Combobox.GroupLabel />
        <Combobox.Item />
      </Combobox.Group>
    </Combobox.List>
    <Combobox.Empty />
    <Combobox.Status />
  </Combobox.Popup>
</Combobox.Root>
```

| Part         | Renders                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`       | `<lu-combobox>`, a form control with no box (`display: contents`) that holds the value and runs the parts.                                                     |
| `Label`      | `<label for="…">` for the input; it also names the listbox.                                                                                                    |
| `Input`      | `<input type="text" role="combobox" aria-autocomplete="list" aria-expanded="…" aria-controls="…" autocomplete="off">`, the anchor of the popup.                |
| `Trigger`    | `<button type="button" tabindex="-1" command="--toggle" commandfor="…">`, which opens and closes the popup.                                                    |
| `Clear`      | `<button type="button" tabindex="-1" command="--clear" commandfor="…">`, hidden while there is nothing to clear.                                               |
| `Chips`      | `<div role="list">` of the selected values, with `multiple`; each has a `<span role="listitem">` with a remove `<button>`.                                     |
| `Popup`      | `<div popover="manual" data-side="…" data-align="…">` around the `List`, for an empty state or a status beside it. Optional.                                   |
| `List`       | `<div role="listbox">` or `<div role="grid">` with `VirtualGrid`. The popover itself (`popover="manual"`, `data-side`, `data-align`) when there is no `Popup`. |
| `Item`       | `<div role="option" data-value="…" aria-selected="…">` with `role="gridcell"` in a grid.                                                                       |
| `Group`      | `<div role="group">` of options, named by its `GroupLabel`, hidden while none of its options matches.                                                          |
| `GroupLabel` | `<div role="presentation">`, which names its `Group`.                                                                                                          |
| `Empty`      | `<div role="status" hidden>`, shown instead of the options when none matches the text. Inside a `Popup`.                                                       |
| `Status`     | `<div role="status">` for a message whose changes are announced, such as "Searching…". Inside a `Popup`, or anywhere in the `Root`.                            |

Keep every part in `Root`. Put options and groups inside `List`, `Empty` and `Status`
beside it in `Popup`. A nonempty `Status` there opens the popup even while results load.

## Headless

```ts
import { Combobox } from "@lumiose/ui"; // or "@lumiose/ui/combobox"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/combobox.css` entry places the popup and keeps filtered options hidden.

In `lu.core`, CSS anchors the popup to the input. It flips, then shrinks and scrolls
to keep the highlight visible. Hidden options, groups and empty states stay hidden
regardless of `display`. Style `class` and these states.

- Use `:disabled`, `:invalid` and `:user-invalid` on `Root`. On the input use `:disabled`,
  `[aria-expanded="true"]` while open and `[aria-invalid="true"]` after an invalid submit.
- On `:popover-open`, `data-side` and `data-align` give the requested placement.
  Adjust `--lu-side-offset` and `--lu-align-offset`.
- Options expose `[data-highlighted]`, `[aria-selected="true"]` and `[aria-disabled="true"]`.
  Use `[role="group"]`, `[role="presentation"]` and `[role="status"]` for groups, labels and messages.
- Each chip is a `[role="listitem"]` with a `button`. Use `[command="--toggle"]` and
  `[command="--clear"]` for the field buttons. Clear is `[hidden]` when empty.

The [theme](themed-components.md#import-uicss) uses `lu-combobox` on `Root` for a grid of
label, chips and input. Empty buttons get icons at the input’s inline end. The focused
border doubles in thickness and meets the popup (`--lu-side-offset: -1px`). Messages
and controls use `--lu-` colours. [Shared item styles](themed-components.md#the-components)
in `items.css` invert highlighted options edge to edge without an outline, check selected
ones, dim disabled ones and style group labels.

```css
.combobox [role="listbox"] {
  max-block-size: 18rem;
  overflow-y: auto;
  padding: 0.25rem;
  border: 1px solid #d4d4d8;
  border-radius: 0.5rem;
  --lu-side-offset: 4px;
}
.combobox [role="option"] {
  padding: 0.375rem 0.5rem;
  border-radius: 0.25rem;
}
.combobox [role="option"][data-highlighted] {
  background: var(--lu-highlight, var(--lu-primary));
  color: var(--lu-highlight-foreground, var(--lu-primary-foreground));
}
.combobox [aria-selected="true"]::before {
  content: "";
  display: inline-block;
  inline-size: 0.875rem;
  block-size: 0.875rem;
  mask: var(--lu-icon-check) center / contain no-repeat;
  background: currentColor;
}
```

## Keyboard and focus

Follow the [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
with list autocomplete and manual selection. Focus stays in the input while
`aria-activedescendant` tracks the highlighted option or grid cell.

- Typing filters without choosing. Matches or `Empty` open the popup. Clearing the
  text clears a single selection. Leaving without choosing restores its label,
  even after a search with no matches.
- Down or Up opens on the selection, otherwise the first or last option.
  Arrows skip disabled options and cycle through the input. Alt+Down opens without
  highlighting. Alt+Up closes.
- Home and End move the caret. In a virtual list or grid they jump to the ends,
  and Page Up and Page Down move by a page.
- Enter chooses the highlight. Without one it closes and keeps native form behaviour.
  Space chooses a highlight only with the popup open and the input empty.
- A choice displays its label and closes. With `multiple`, it toggles the value,
  clears the text and keeps the popup open.
- Escape closes without choosing. When closed it clears text and selection.
  When closed and empty it reaches the page, for example to close a dialog.
  Tab closes and moves on.
- Click the input to open, hover to highlight and click an option to choose.
  A click on the input or `Trigger`, or `open`, highlights the selection and
  otherwise nothing, so Enter chooses only what the user pointed at or moved to.
  Popup and button presses keep input focus. An outside click closes the popup.
  A right-click or second finger leaves it open.
- With `multiple`, Backspace in an empty input removes the last chip. Left at the
  start moves to that chip (Right in RTL). Left and Right move between chips and
  back to the input. Backspace or Delete focuses the preceding chip after removal,
  then the replacement or the input if needed. Letters, Up, Down, Enter and Space
  return to the input to type or operate the popup.

During composition the input method keeps Enter and the arrows. Autofill can choose
an exact label or value without opening the popup.

## Without JavaScript, and the element's script

Server HTML shows the selection as text or chips. Labels come from `Item`’s `label`,
its text or `itemToStringLabel` for unmounted items. Trigger, clear and remove buttons
reserve space while hidden.

The form submits each selected value once through a named hidden input. Typing leaves the selection
unchanged. Opening, filtering, changing values and enforcing `required` need JavaScript.
Use [Select](select.md) for a choice people can change without it.

With JavaScript, going back to the form restores the last selection. Reset returns to the
selection the server rendered.

> **Script:** 9.77 kB Brotli.
> The [element](how-it-works.md#lu-combobox) upgrades in place once per page without
> the Lumiose runtime, also in islands. It shares placement and dismissal with Menu and Popover.

> **Browser support:**
>
> - **Form-associated custom elements** (`ElementInternals`): Chrome and Edge 77, Firefox 98,
>   Safari 16.4.
> - **Popovers**: Chrome and Edge 114, Firefox 125, Safari 17. **`showPopover({ source })`**: Chrome 137, Firefox 144, Safari 26; older browsers open the popup the same way.
> - **CSS anchor positioning** places the popup: Chrome and Edge 125, Firefox 147, Safari 26 (partial support, full support in Safari 27). Elsewhere the script places it with the same sides, alignment, offsets and flips.
> - **Invoker commands**: Chrome and Edge 135, Firefox 144, Safari 26.2; elsewhere the element handles the
>   buttons' clicks.
> - **`CloseWatcher`**, for the Android back gesture on a popup opened by a click, a tap or a key:
>   Chrome 126, Firefox 149. Escape is handled on its own in every browser, one layer at a time.

## Related

- [Autocomplete](autocomplete.md) accepts free text.
- [Select](select.md) works without typing or JavaScript.
- [Field](field.md) adds a label, description and errors.
- [Menu](menu.md) offers commands with the same dismissal rules.
- [UI components](README.md) covers styling and the default theme.
- [Islands](https://lumiose.dev/docs/concepts/islands/) enable `bind:value`, `bind:open` and async options.
- [JSX](https://lumiose.dev/docs/concepts/jsx/) covers `bind:`, `on:` and `ref`.

## API

### Combobox.Root

| Prop                | Type                                     | Default      |                                                                                                             |
| ------------------- | ---------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------- |
| `value`             | `string`, `string[]` with `multiple`     |              | Selects by value. `""` or `[]` clears the selection.                                                        |
| `defaultValue`      | `string`, `string[]` with `multiple`     |              | The selection at first, when `value` is left out.                                                           |
| `onValueChange`     | `(value) => void`                        |              | Called after the user chooses, removes or clears a value, with the new value. Typing never calls it.        |
| `bind:value`        | `Signal<string>`, `Signal<string[]>`     |              | Combines `value` and `onValueChange`.                                                                       |
| `open`              | `boolean`                                |              | Controls the popup in the browser. Server HTML starts closed.                                               |
| `onOpenChange`      | `(open: boolean) => void`                |              | Runs after any open or close, including changes to `open`.                                                  |
| `bind:open`         | `Signal<boolean>`                        |              | Combines `open` and `onOpenChange`.                                                                         |
| `multiple`          | `boolean`                                | `false`      | Toggles array entries and keeps the popup open.                                                             |
| `name`              | `string`                                 |              | Submission key. With script an empty single selection submits `name=""`. Multiple values submit separately. |
| `required`          | `boolean`                                | `false`      | Sets `aria-required` and reports a missing choice at the input on submit.                                   |
| `disabled`          | `boolean`                                | `false`      | The input and the buttons are disabled. A disabled `<fieldset>` around it does the same.                    |
| `filter`            | `"contains" \| "startsWith" \| "none"`   | `"contains"` | Matches labels ignoring case and accents. Use `"none"` for external filtering.                              |
| `limit`             | `number`                                 |              | Shows at most this many matching options; a narrower query shows the rest.                                  |
| `itemToStringLabel` | `(value: string) => string \| undefined` |              | Provides labels for unmounted selections in virtual lists or grids.                                         |

Without `value`, `onValueChange` or `bind:value` the combobox keeps its own state. `Root` passes
`class`, `style` and other element props to `<lu-combobox>`.

### Combobox.Item

| Prop       | Type      | Default |                                                                                        |
| ---------- | --------- | ------- | -------------------------------------------------------------------------------------- |
| `value`    | `string`  |         | Required: the value the combobox takes, and submits, when the option is chosen.        |
| `label`    | `string`  |         | The text the input shows and typing matches, when the option's text content is not it. |
| `disabled` | `boolean` | `false` | The option cannot be chosen, and the arrow keys skip it (`aria-disabled`).             |

### Combobox.List and Combobox.Popup

| Prop          | Type                                                                       | Default    |                                                                    |
| ------------- | -------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `side`        | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` | `"bottom"` | The input's side the popup goes on. It flips when it does not fit. |
| `align`       | `"start" \| "center" \| "end"`                                             | `"start"`  | How the popup aligns with the input along that side.               |
| `sideOffset`  | `number`                                                                   |            | Gap from the input in CSS pixels.                                  |
| `alignOffset` | `number`                                                                   |            | Shift away from the aligned edge in CSS pixels.                    |

The placement props go on the part that is the popover: the `Popup` when there is one, else the
`List`.

### Combobox.Chips

The remove button uses the page's language by default. Set `lang` on `Root` or `Chips` to
choose another language.

| Prop          | Type     | Default    |                                                                      |
| ------------- | -------- | ---------- | -------------------------------------------------------------------- |
| `removeLabel` | `string` | `"Remove"` | The remove buttons' name, before the value's label: "Remove Berlin". |

### The other parts

Native props pass through, including `class`, `style`, `aria-*`, `data-*`, events and `ref`.
Override `tabindex`, `autocomplete` or `hidden`. The list references its label’s `id`.
The input references an item’s `id` only while highlighted. `Root`, `Input`, `List`,
`Popup`, `Empty`, `Chips` and group labels keep their [ids](README.md#ids). Parts own
roles, ARIA references, commands and anchors.

- **`Input`**: `placeholder`, `onInput` (for async options) and `aria-describedby` pass through.
  Its `type` and `value` are the combobox's. Inside a [Field](field.md), it takes the field's id
  (so `Field.Label` labels it), its description and error references and `aria-invalid`, and Root
  takes the field's `name` and disabled state; the field shows the combobox's validation.
- **`Trigger`** and **`Clear`**: out of the tab order, as in the APG examples; the Trigger has
  `aria-haspopup`, `aria-controls` and `aria-expanded`, and the input does
  everything from the keyboard. Name them with `aria-label` (or content).
- **`Group`**: `aria-labelledby` points at its `GroupLabel` while one renders.
- **`List`**: named by the `Label`, or inside a [Field](field.md) by the field's label.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Clear` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `Clear` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Popup`, `List`, `Item`, `Group`, `GroupLabel`, `Empty`, `Status` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Combobox.** The top layer and CSS anchors replace `Portal`,
`Positioner`, `Backdrop` and `Arrow`. Style `[aria-selected="true"]` for the mark.
No `Value`, `Icon`, `ItemIndicator`, `Row`, `Collection` or `Separator`. Use markup for
options and `label` for filtering, `itemToStringLabel` for unmounted values.
`filter="none"` works like Base UI’s `filter={null}`. `limit` caps matches.

Chips update without an island. Combobox has its own `Label` alongside `Field.Label`.
Arrows skip disabled options as in Zag. No controlled `inputValue`, `actionsRef`,
or `autoHighlight`. [Autocomplete](autocomplete.md) supports `autoHighlight`
and `inline` for free text.
