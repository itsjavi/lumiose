# Select

> Select lets people choose one value from a list. It keeps the browser’s keyboard shortcuts, typeahead and mobile picker and works without JavaScript.

## Examples

```sh
npx lumiose ui add select
```

Add the button with `npx lumiose ui add button`.

```tsx check
import { Select } from "#/components/ui/select.tsx";
import { Button } from "#/components/ui/button.tsx";

export function PlanField() {
  return (
    <form method="post">
      <label for="plan">Plan</label>
      <Select.Root id="plan" name="plan" defaultValue="pro">
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Item value="free">Free</Select.Item>
        <Select.Item value="pro">Pro</Select.Item>
        <Select.Separator />
        <Select.Group label="Teams">
          <Select.Item value="team">Team</Select.Item>
          <Select.Item value="enterprise" disabled>
            Enterprise
          </Select.Item>
        </Select.Group>
      </Select.Root>
      <Button type="submit">Save</Button>
    </form>
  );
}
```

### Bind a theme preference

In an island, `bind:value={theme}` combines `value={theme()}` and
`onValueChange={(next) => theme.set(next)}`.

```tsx check
import { Select } from "#/components/ui/select.tsx";
import { signal } from "lumiose";

export function ThemePicker() {
  const theme = signal("system");
  return (
    <Select.Root aria-label="Theme" bind:value={theme}>
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Item value="light">Light</Select.Item>
      <Select.Item value="dark">Dark</Select.Item>
      <Select.Item value="system">System</Select.Item>
    </Select.Root>
  );
}
```

## Anatomy

```tsx
<Select.Root>
  <Select.Trigger>
    <Select.Value />
  </Select.Trigger>
  <Select.Item />
  <Select.Separator />
  <Select.Group>
    <Select.Item />
  </Select.Group>
</Select.Root>
```

| Part        | Renders                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| `Root`      | `<select>`, the control (`role="combobox"`), with the props it is given.                                |
| `Trigger`   | `<button type="button">`, customizable select's button. Optional; it must be the first child of `Root`. |
| `Value`     | `<selectedcontent>`, where the browser shows the selected option’s content. Inside the `Trigger`.       |
| `Item`      | `<option value="…">`.                                                                                   |
| `Group`     | `<optgroup label="…">` of options.                                                                      |
| `Separator` | `<hr>` between options or groups.                                                                       |

The browser supplies `::picker(select)`. Classic selects show their own button and
text-only picker.

## Headless

```ts
import { Select } from "@lumiose/ui"; // or "@lumiose/ui/select"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/select.css` entry makes a select with a Trigger a customizable select.

In `lu.core`, a leading `Trigger` enables `appearance: base-select` on the control and
picker for `Value` and rich options. Without support, CSS hides the trigger to keep
Firefox from announcing a nameless button. Without `Trigger`, opt in through CSS or the theme.

Style `select`, `:open`, `:focus-visible`, `:disabled`, `:invalid`, `:user-invalid` and
`::picker-icon`. Anchor `::picker(select)` with `position-area` and `position-try-fallbacks`.
Style `option:checked`, `option:hover`, `option:focus-visible`, `option:disabled`,
`option::checkmark`, `optgroup` and `hr`. Inside the trigger, style `selectedcontent`.

> **Details:** Some browsers copy every option into `selectedcontent` and show only
> the selected one. Use `option:not(selectedcontent *)` for picker styles and test queries.

The [theme](themed-components.md#import-uicss) uses `lu-select` on `Root` for `--lu-`
colours, a focus border twice as thick and matching padding and chevron on classic controls.
A customizable picker follows the control’s corner shape and radius. A classic picker keeps
the platform’s appearance. [Shared item styles](themed-components.md#the-components)
in `items.css` invert hovered and focused options without an outline, dim disabled
options and style groups and separators. Set `--lu-selection` for the checkmark.
On a highlighted option the mark follows the text colour, `--lu-highlight-foreground`.

```css
.select,
.select::picker(select) {
  appearance: base-select;
}
.select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #85858e;
  border-radius: 0.5rem;
}
.select::picker(select) {
  padding: 0.25rem;
  border: 1px solid #e4e4e7;
  border-radius: 0.5rem;
}
.select option:not(selectedcontent *):focus-visible {
  background: #f4f4f5;
  outline: 2px solid #2563eb;
  outline-offset: -2px;
}
```

## Keyboard and focus

The select is one tab stop. Clicking its label focuses it and may open it.
Click the control to open, an option to choose or outside to close.
Shortcuts vary by platform. These work in Chromium’s customizable picker.

- Space, Down or Up opens on the selected option. Alt+Down and F4 also open it.
- Down and Up skip disabled options. Home and End go to the ends. Type a character
  to find the next option starting with it.
- Enter or Space selects and closes. Enter on the closed control leaves it closed.
- Escape or Tab closes without choosing and returns focus to the control. Another
  Escape can close a dialog. Another Tab moves on.

## Without JavaScript, and the client script

Select works without JavaScript. It submits under its `name` and supports `required`,
reset, autofill and disabled fieldsets.
In an island, `value` updates the control and `change` calls `onValueChange`.

The browser displays an option’s `label` instead of rich content, regardless of CSS.
The script removes `label` from customizable options on press or focus before opening.
Classic selects keep the attribute. Without JavaScript both show the label alone.

> **Script:** 0.19 kB Brotli only for items with a `label`.
> It loads once per page without the Lumiose runtime, also in islands.

> **Browser support:**
>
> - **Customizable select** (`appearance: base-select`, `::picker(select)`, `<selectedcontent>`, a
>   `<button>` and rich content inside `<select>`): Chrome and Edge 135, Safari 27 (the end-to-end
>   tests run it in Chromium and WebKit 26.6). Firefox has none yet: it shows its classic select,
>   styled by the theme when closed (the same padding, and a chevron drawn as a background in place
>   of `::picker-icon`), with the options' text (or their `label`).
> - From Chrome 158, clicking a label also opens the picker of a customizable select.
> - Firefox 155 keeps the `Trigger` and the tags inside options in the DOM (`select.css` hides the
>   `Trigger`). Older browsers without customizable select drop them from server HTML, so an
>   island's select falls back to rendering on the client there
>   ([LUM4006](https://lumiose.dev/docs/errors/LUM4006/)).
> - **Typeahead** matches an option's text, or its `label`: give options whose content starts with
>   an icon (an emoji, a symbol) a `label`.
> - **`:open`** comes with customizable select.

## Related

- [Combobox](combobox.md): when the list is long enough to filter, for several values, or for
  async options.
- [Menu](menu.md): commands rather than a value.
- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Islands](https://lumiose.dev/docs/concepts/islands/): running a component in the
  browser, for `bind:value`.

## API

### Select.Root

| Prop            | Type                      | Default          |                                                                                   |
| --------------- | ------------------------- | ---------------- | --------------------------------------------------------------------------------- |
| `value`         | `string`                  |                  | Selects the option with this value when it changes. Pair it with `onValueChange`. |
| `defaultValue`  | `string`                  | the first option | The option selected at first, when `value` is left out.                           |
| `onValueChange` | `(value: string) => void` |                  | Called after the user selects another option, with its value.                     |
| `bind:value`    | `Signal<string>`          |                  | Combines `value` and `onValueChange`.                                             |
| `name`          | `string`                  |                  | The name the value is submitted under.                                            |
| `required`      | `boolean`                 | `false`          | The form needs a value: an option whose value is `""` counts as none.             |
| `disabled`      | `boolean`                 | `false`          | The select cannot be used.                                                        |

Every other `<select>` prop passes through: `id`, `autocomplete`, `form`, `class`, `aria-*`, event
handlers: an `on:change` you pass runs before `onValueChange`, on the same event. Name it with a
`<label for>` pointing at its `id`, or `aria-label`, or put it in a [Field](field.md) with a
`Field.Label`. The label points at the `id` you give `Select.Root` or the one Field generates. The
select also takes the field's name and ARIA references.

### Select.Item

| Prop       | Type      | Default |                                                                                                                                              |
| ---------- | --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`    | `string`  |         | Required: the value the select takes, and submits, when selected.                                                                            |
| `disabled` | `boolean` | `false` | The option cannot be selected; the arrow keys skip it.                                                                                       |
| `label`    | `string`  |         | The option's name, for typeahead, assistive technology and the classic select, when its content starts with an icon or holds more than text. |

An item with `label` renders `label`, `aria-label` and a leading `<span hidden data-label>`
for typeahead. The hidden copy starts `option.text` and appears in `<selectedcontent>`’s
`textContent`. Read `innerText` for the text the trigger shows.
The picker can show rich content while `aria-label` preserves the accessible name.

### Select.Group

| Prop    | Type     | Default |                                                    |
| ------- | -------- | ------- | -------------------------------------------------- |
| `label` | `string` |         | Required: the group's name, shown above its items. |

### The other parts

`Trigger`, `Value` and `Separator` take the props of the element they render (`class`, `style`,
`aria-*`, `data-*`) and pass them through.

**Differences from Base UI's Select.** The native control handles forms and mobile pickers.
There’s no picker opening event, `open`, `onOpenChange` or `modal`. Use `:open`.
Use `<label for>` for `Label` and [Combobox](combobox.md) for `multiple` or filtering.
The picker opens below and flips. No `alignItemWithTrigger`, `items`, `itemToStringLabel`,
`highlightItemOnHover`, `actionsRef` or `render`. Native picker parts replace `Portal`,
`Positioner`, `Popup`, `List`, `Icon`, `ItemText`, `ItemIndicator`, `GroupLabel`, `Arrow`
and scroll arrows.
