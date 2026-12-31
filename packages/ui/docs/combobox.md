# Combobox

> A text input that filters a list of options, for picking one value or several from many: the WAI-ARIA combobox pattern with list autocomplete, after Base UI's Combobox. The input shows the option's label and the form gets its value. `<lu-combobox>`, a 9.30 kB form-associated light-DOM element, runs it on server-rendered pages and in islands; `bind:value` and `bind:open` keep signals in sync. Groups, an empty state, a status, a clear button, multiple values with chips, validation and async options.

```ts
import { Combobox } from "@lumiose/ui"; // or "@lumiose/ui/combobox"
import "@lumiose/ui/combobox.css"; // places the popup and keeps filtered options hidden
import "@lumiose/ui/themes/default.css"; // optional: the default theme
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
| `Chips`      | `<div role="list">` of the selected values, with `multiple`; the script renders a `<span role="listitem">` for each, with a remove `<button>`.                 |
| `Popup`      | `<div popover="manual" data-side="…" data-align="…">` around the `List`, for an empty state or a status beside it. Optional.                                   |
| `List`       | `<div role="listbox">` or `<div role="grid">` with `VirtualGrid`. The popover itself (`popover="manual"`, `data-side`, `data-align`) when there is no `Popup`. |
| `Item`       | `<div role="option" data-value="…" aria-selected="…">` with `role="gridcell"` in a grid.                                                                       |
| `Group`      | `<div role="group">` of options, named by its `GroupLabel`, hidden while none of its options matches.                                                          |
| `GroupLabel` | `<div role="presentation">`, which names its `Group`.                                                                                                          |
| `Empty`      | `<div role="status" hidden>`, shown instead of the options when none matches the text. Inside a `Popup`.                                                       |
| `Status`     | `<div role="status">` for a message whose changes are announced, such as "Searching…". Inside a `Popup`, or anywhere in the `Root`.                            |

Every part goes inside `Root`. Options and groups go inside the `List`; the `Empty` and `Status`
parts go next to it in a `Popup`, never inside the listbox.

## API

### Combobox.Root

| Prop                | Type                                     | Default      |                                                                                                                                       |
| ------------------- | ---------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `value`             | `string`, `string[]` with `multiple`     |              | Selects the option with this value (these values) when it changes. `""` or `[]` selects nothing.                                      |
| `defaultValue`      | `string`, `string[]` with `multiple`     |              | The selection at first, when `value` is left out.                                                                                     |
| `onValueChange`     | `(value) => void`                        |              | Called after the user chooses, removes or clears a value, with the new value. Typing never calls it.                                  |
| `bind:value`        | `Signal<string>`, `Signal<string[]>`     |              | Stands in for `value` and `onValueChange`.                                                                                            |
| `open`              | `boolean`                                |              | Opens or closes the popup when it changes, in the browser. Server HTML always starts closed.                                          |
| `onOpenChange`      | `(open: boolean) => void`                |              | Called after the popup opens or closes, whatever did it.                                                                              |
| `bind:open`         | `Signal<boolean>`                        |              | Stands in for `open` and `onOpenChange`.                                                                                              |
| `multiple`          | `boolean`                                | `false`      | Several values: choosing an option toggles it and the popup stays open. `value` is then an array.                                     |
| `name`              | `string`                                 |              | The name the value is submitted under (a single combobox submits `name=""` when empty; with `multiple`, each value is its own entry). |
| `required`          | `boolean`                                | `false`      | The form needs a value: the browser reports an empty combobox at its input on submit, and the input has `aria-required`.              |
| `disabled`          | `boolean`                                | `false`      | The input and the buttons are disabled. A disabled `<fieldset>` around it does the same.                                              |
| `filter`            | `"contains" \| "startsWith" \| "none"`   | `"contains"` | How typing filters the options by their label, ignoring case and accents. `"none"` leaves filtering to you (async options).           |
| `limit`             | `number`                                 |              | Shows at most this many matching options; a narrower query shows the rest.                                                            |
| `itemToStringLabel` | `(value: string) => string \| undefined` |              | Resolves a selected value's label when its option is not mounted (e.g. inside a `VirtualList` or `VirtualGrid`).                      |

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
| `sideOffset`  | `number`                                                                   |            | The gap between the input and the popup, in CSS pixels.            |
| `alignOffset` | `number`                                                                   |            | A shift along the side, away from the aligned edge, in CSS pixels. |

The placement props go on the part that is the popover: the `Popup` when there is one, else the
`List`.

### Combobox.Chips

The remove button uses the page's language by default. Set `lang` on `Root` or `Chips` to
choose another language.

| Prop          | Type     | Default    |                                                                      |
| ------------- | -------- | ---------- | -------------------------------------------------------------------- |
| `removeLabel` | `string` | `"Remove"` | The remove buttons' name, before the value's label: "Remove Berlin". |

### The other parts

Each part takes the props of the element it renders (`class`, `style`, `aria-*`, `data-*`, event
handlers, `ref`) and passes them through. Your props override the defaults (`tabindex`,
`autocomplete`, `hidden`). A `Label`'s `id` names it, and the list points at it, and an `Item`'s
`id` names the option (the input points at it only once the script highlights it). The `Root`,
`Input`, `List`, `Popup`, `Empty`, `Chips` and group labels keep their own ids, which other parts
or the element's script find them by (see [Ids](README.md#ids)); the roles, ARIA references,
commands and the anchor stay the parts' own, since they connect the parts.

- **`Input`**: `placeholder`, `onInput` (for async options) and `aria-describedby` pass through.
  Its `type` and `value` are the combobox's. Inside a [Field](field.md), it takes the field's id
  (so `Field.Label` labels it), its description and error references and `aria-invalid`, and Root
  takes the field's `name` and disabled state; the field shows the combobox's validation.
- **`Trigger`** and **`Clear`**: out of the tab order, as in the APG examples; the Trigger has
  `aria-haspopup`, `aria-controls` and `aria-expanded`, and the input does
  everything from the keyboard. Name them with `aria-label` (or content).
- **`Group`**: `aria-labelledby` points at its `GroupLabel` while one renders.
- **`List`**: named by the `Label`, or inside a [Field](field.md) by the field's label.

**Differences from Base UI's Combobox.** No `Portal`, `Positioner`, `Backdrop`, `Arrow`, `Value`,
`Icon`, `ItemIndicator`, `Row`, `Collection` or `Separator`: the top layer and anchor positioning
replace the first ones, and the theme draws the selected mark from `[aria-selected="true"]`. The
options are markup, not an `items` array, and filtering compares their labels; `filter="none"`
hands it to you, as Base UI's `filter={null}`, and `limit` caps visible matches. The chips are
rendered by the script from the selected options' labels rather than by your components, so a
server-rendered page needs no island for them. `Label` is a part of its own (Base UI uses
`Field.Label`). Arrow keys skip disabled options, as in Zag. No `autoHighlight` (see
[Autocomplete](autocomplete.md) for free-text `autoHighlight` and `inline`), controlled
`inputValue`, `actionsRef`, or `render` props. Use `label` on `Item` for mounted options and
`itemToStringLabel` for selected values outside the rendered list.

## Example

A city picker in a server-rendered page, with no island, in a form:

```tsx check
import { Combobox } from "@lumiose/ui";

const CITIES = [
  { value: "ber", label: "Berlin" },
  { value: "lis", label: "Lisbon" },
  { value: "mad", label: "Madrid" },
];

export function CityField() {
  return (
    <form method="post">
      <Combobox.Root name="city" defaultValue="lis" required class="lu-combobox">
        <Combobox.Label>City</Combobox.Label>
        <Combobox.Input placeholder="Search cities" />
        <Combobox.Clear aria-label="Clear city" />
        <Combobox.Trigger aria-label="Show cities" />
        <Combobox.Popup>
          <Combobox.List>
            {CITIES.map((city) => (
              <Combobox.Item value={city.value}>{city.label}</Combobox.Item>
            ))}
          </Combobox.List>
          <Combobox.Empty>No city matches.</Combobox.Empty>
        </Combobox.Popup>
      </Combobox.Root>
      <button class="lu-button">Save</button>
    </form>
  );
}
```

In an island: several values bound to a signal, and options loaded as the user types.
`bind:value={tags}` is short for `value={tags()}` plus `onValueChange={(next) => tags.set(next)}`.

```tsx check
import { Combobox } from "@lumiose/ui";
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
    <Combobox.Root multiple name="tags" filter="none" bind:value={tags} class="lu-combobox">
      <Combobox.Label>Tags</Combobox.Label>
      <Combobox.Chips />
      <Combobox.Input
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

With `filter="none"`, the script gives new options the selection and opens the popup when results
arrive while the user types; a chosen value keeps its label after its option is gone.

### Virtualized list (10,000 items)

Compose `VirtualList` inside `Combobox.List` with `filter="none"` and `itemToStringLabel` so selected
labels stay intact when scrolled out of view:

```tsx check
import { Combobox, VirtualList } from "@lumiose/ui";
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
        class="lu-combobox"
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

Compose `VirtualGrid` inside `Combobox.List` with `filter="none"` and `itemToStringLabel` for a
searchable multi-column picker with full grid ARIA (`role="grid"`, `role="gridcell"`, 2D arrow and
`PageUp`/`PageDown` navigation):

```tsx check
import { Combobox, VirtualGrid } from "@lumiose/ui";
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
        class="lu-combobox"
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

## Styling

**With the default theme**, put `lu-combobox` on `Root`. It turns the root into the field's grid
(the label, the chips, then the input with the trigger and clear buttons over its inline end, with
a glyph when they are empty), and styles the popup, the options (the highlighted one inverted from edge to edge, with no
outline; selected with a ✓; disabled), the group labels, the chips and the empty and status
messages. The focused input's edge is twice as thick, and the popup shares that edge: the theme
sets `--lu-side-offset` to `-1px`, so the two borders lie on each other. Its colours come from the
theme's `--lu-` properties ([UI components](README.md#the-default-theme)).

**With your own CSS**, style the parts through `class` and their state:

- the input: `[aria-expanded="true"]` while the popup is open, `[aria-invalid="true"]` after a
  submit found it empty, `:disabled`;
- the popup: `:popover-open`, `data-side` and `data-align`;
- options: `[data-highlighted]` on the active option (by keyboard or pointer; focus stays in the
  input), `[aria-selected="true"]`, `[aria-disabled="true"]`;
- `[role="group"]`, a group label's `[role="presentation"]`, `[role="status"]`;
- chips: `[role="listitem"]` in the `Chips` list, and its `button`;
- the buttons: `[command="--toggle"]`, `[command="--clear"]` (`[hidden]` while there is nothing to
  clear);
- the element: `lu-combobox:disabled`, `:invalid` and `:user-invalid` (it is a form control).

A starting point:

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
  background: #f4f4f5;
  outline: 2px solid #2563eb;
  outline-offset: -2px;
}
.combobox [role="option"][aria-selected="true"]::before {
  content: "✓" / "";
}
```

`@lumiose/ui/combobox.css` holds what the combobox needs to work, in the `lu.core` layer:
`lu-combobox` has no box, the options, groups and empty state the script hides stay hidden whatever
`display` your CSS gives them, and the shared placement rules anchor the popup to the input (with
CSS anchor positioning, a popup sits on its `data-side` and `data-align`, keeps the gaps of
`--lu-side-offset` and `--lu-align-offset`, flips when it does not fit, and shrinks to the room
beside the input when it fits nowhere: the list scrolls, its highlight in view).

## Keyboard and focus

The [WAI-ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) uses list
autocomplete and manual selection here. The input and trigger point to the same `List` with
`aria-controls`. Their `aria-haspopup` matches its role, `listbox` by default or `grid` with
[Virtual Grid](virtual-grid.md). Focus stays in the input while `aria-activedescendant` tracks
the highlighted option or grid cell.

| Key                           | Does                                                                                                                                                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A character                   | Edits the text, filters the options and opens the popup when something matches (or there is an `Empty`). Never commits.                                                                                                             |
| Arrow Down, Arrow Up          | Closed: opens the popup on the selected option, else the first (Arrow Up: the last). Open: the next or previous option, past the last back to the input, then around. Disabled options are skipped.                                 |
| Page Down, Page Up            | With `VirtualList` or `VirtualGrid`, jumps by a page of rows.                                                                                                                                                                       |
| Home, End                     | With `VirtualList` or `VirtualGrid`, jumps to the first or last item.                                                                                                                                                               |
| Alt+Arrow Down                | Opens the popup without highlighting an option.                                                                                                                                                                                     |
| Alt+Arrow Up                  | Closes the popup.                                                                                                                                                                                                                   |
| Enter                         | Chooses the highlighted option. With nothing highlighted, closes the popup and lets Enter behave normally in a form field.                                                                                                          |
| Space                         | With the popup open and an empty input, chooses the highlighted option instead of typing a space.                                                                                                                                   |
| Escape                        | Open: closes the popup without choosing and puts the selection's label back. Closed: clears the text and the selection (a `change`), as Base UI's; closed and empty, it goes on to the page, so a dialog closes on the next Escape. |
| Tab                           | Closes the popup without choosing and moves on.                                                                                                                                                                                     |
| Backspace                     | With `multiple`, in an empty input: removes the last value.                                                                                                                                                                         |
| Arrow Left                    | With `multiple`, at the start of the input: moves to the last chip (Arrow Right right to left).                                                                                                                                     |
| Arrow Left, Right             | On a chip: the previous or next chip; past the last, back to the input.                                                                                                                                                             |
| Backspace, Delete             | On a chip: removes its value; focus goes to the chip before it, else the one in its place, else the input.                                                                                                                          |
| Letters, arrows, Enter, Space | On a chip: moves focus to the input (opening/navigating the popup for Arrow Down/Up, Enter and Space, or typing the character).                                                                                                     |
| Home, End                     | Move the text cursor, as in any text field.                                                                                                                                                                                         |

- **Choosing** an option puts its label in the input and closes the popup, or, with `multiple`,
  toggles it, clears the text and keeps the popup open. It fires `change` once per change.
- **Emptying the input** clears a single selection. Closing the popup without choosing (Escape,
  Tab, a click outside) puts the label back, and so does focus leaving the input after typing that
  matched nothing.
- **The pointer**: a click on the input opens the popup, hovering highlights an option, a click
  chooses it; presses in the popup and on the buttons keep focus in the input. A click outside
  closes the popup; a right-click or a second finger outside leaves it open, as in Base UI.
- **IME**: while composing, Enter and the arrows belong to the input method, and the options are
  filtered by the committed text only (Safari's committing Enter, which comes after the
  composition as key 229, chooses nothing).
- **Autofill**: text the browser fills in (an unfocused field, or a picked suggestion) never opens
  the popup; a text that is an option's label or value exactly chooses it.
- **A Status** with a message counts as something to show: inside a `Popup`, it opens with
  "Searching…" while async options load.

## Without JavaScript, and the element's script

The combobox needs its script: there is no native element that filters a styled list (`<datalist>`
cannot be styled or grouped, and customizable select cannot filter). Without JavaScript the server
HTML shows a labelled text field and nothing opens, and the form gets no value. For a choice that
must work without JavaScript, use [Select](select.md).

In the server HTML the input is empty even with a selected value: the input renders before the
options, so the server does not know the selected option's label when it writes the input. The
script puts the label in as it upgrades the element (decision-62).

A page that renders a `Combobox` loads the script once, with the dismissal and placement modules
it shares with Menu and Popover: 9.30 kB (brotli) without the Lumiose runtime, and an island loads
the same modules. It defines `lu-combobox`, which upgrades every combobox on
the page in place: it reads the selection the server rendered (`aria-selected="true"`), puts its
label in the input (text typed before it ran is kept, as a search), renders the chips, and from
then on owns the value, the filtering, the popup,
the keyboard and the form value. Its popup is a manual popover, dismissed by the model Menu and
Popover share: an outside press with the main button, a close request (Escape, the Android back
gesture), Tab, or focus moving elsewhere.

The element is also an API of its own, for scripts and other frameworks:

- `value`: the selected option's `data-value` (`""` for none), or an array with `multiple`;
  setting it selects without a `change` event.
- `open`: a property; setting it opens or closes the popup.
- `name`, `required`, `disabled`, `multiple`: reflect their attributes; `filter` is an attribute.
- `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`:
  as on native controls. It submits under `name`, resets with its form (to the server's selection)
  and follows a disabled `<fieldset>`. After a back navigation the browser restores the user's
  choice, and a reset still goes to the server's selection.
- `change`: a bubbling event after the user chooses, removes or clears a value. The inner input's
  own `change` stays inside.
- `openchange`: an event (not bubbling, like `toggle`) with `detail.open`, after the popup opens or
  closes.
- The buttons are hidden until the element is defined: before, they would do nothing.
- The buttons are invoker commands: a `<button commandfor="<the element's id>" command="--toggle">`
  (or `"--clear"`) works anywhere on the page; where the browser lacks invoker commands, the
  element handles the clicks of those inside it.

## Browser support

- **Form-associated custom elements** (`ElementInternals`): Chrome and Edge 77, Firefox 98,
  Safari 16.4.
- **Popovers**: Chrome and Edge 114, Firefox 125, Safari 17. **`showPopover({ source })`**: Chrome 137, Firefox 144, Safari 26; older browsers open the popup the same way.
- **CSS anchor positioning** places the popup: Chrome and Edge 125, Firefox 147, Safari 26 (partial support, full support in Safari 27). Elsewhere the script places it with the same sides, alignment, offsets and flips.
- **Invoker commands**: Chrome and Edge 135, Firefox 144, Safari 26.2; elsewhere the element handles the
  buttons' clicks.
- **`CloseWatcher`**, for the Android back gesture on a popup opened by a click, a tap or a key:
  Chrome 126, Firefox 149. Escape is handled on its own in every browser, one layer at a time.

## Related

- [Autocomplete](autocomplete.md): the same input and list for free text, when any text is fine
  and the options only suggest it.
- [Select](select.md): a native select, when the user picks from a short list without typing; it
  works without JavaScript.
- [Field](field.md): a label, a description and errors for a combobox.
- [Menu](menu.md): commands rather than values, and the dismissal model the combobox shares.
- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Islands](https://lumiose.dev/docs/concepts/islands/): running a component in the
  browser, for `bind:value`, `bind:open` and async options.
- [JSX](https://lumiose.dev/docs/concepts/jsx/): `bind:`, native events with `on:` and
  `ref`.
