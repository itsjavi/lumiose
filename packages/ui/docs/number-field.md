# Number Field

> A number input with buttons to step it, after Base UI's NumberField and the APG spinbutton. Without `format` it is a native `<input type="number">`, which steps, validates and submits without JavaScript; with `format` (`Intl.NumberFormat` options: a currency, a percentage, grouping) it shows the formatted number, reads what is typed back in the same locale, and a hidden input submits the number. A script adds Page Up and Page Down, Home and End, press-and-hold buttons, a scrub area, the wheel when asked, and commit-time clamping. `bind:value` keeps a signal in sync.

## Examples

```tsx check
import { NumberField } from "@lumiose/ui";
import { signal } from "lumiose";

export function PriceField() {
  const price = signal<number | null>(19.9);
  return (
    <NumberField.Root
      id="price"
      name="price"
      bind:value={price}
      min={0}
      step={0.5}
      format={{ style: "currency", currency: "EUR" }}
      class="lu-number-field"
    >
      <NumberField.ScrubArea>
        <label for="price">Price</label>
      </NumberField.ScrubArea>
      <NumberField.Group>
        <NumberField.Decrement aria-label="Lower the price" />
        <NumberField.Input />
        <NumberField.Increment aria-label="Raise the price" />
      </NumberField.Group>
    </NumberField.Root>
  );
}
```

### Stepper icons and stacked buttons

`icons` and `buttons` work independently: switch empty stepper buttons to up/down chevrons, stack
them vertically on either side of the input without changing JSX child order, or combine both.

```tsx check
import { NumberField } from "@lumiose/ui";

export function StepperVariants() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "1rem" }}>
      <NumberField.Root
        id="qty-chevrons"
        defaultValue={4}
        min={0}
        max={20}
        icons="chevrons"
        class="lu-number-field"
      >
        <label for="qty-chevrons">Split chevrons</label>
        <NumberField.Group>
          <NumberField.Decrement aria-label="Decrease" />
          <NumberField.Input />
          <NumberField.Increment aria-label="Increase" />
        </NumberField.Group>
      </NumberField.Root>
      <NumberField.Root
        id="qty-stacked-end"
        defaultValue={4}
        min={0}
        max={20}
        icons="chevrons"
        buttons="stacked-end"
        class="lu-number-field"
      >
        <label for="qty-stacked-end">Stacked end</label>
        <NumberField.Group>
          <NumberField.Decrement aria-label="Decrease" />
          <NumberField.Input />
          <NumberField.Increment aria-label="Increase" />
        </NumberField.Group>
      </NumberField.Root>
      <NumberField.Root
        id="qty-stacked-start"
        defaultValue={4}
        min={0}
        max={20}
        buttons="stacked-start"
        class="lu-number-field"
      >
        <label for="qty-stacked-start">Stacked start</label>
        <NumberField.Group>
          <NumberField.Decrement aria-label="Decrease" />
          <NumberField.Input />
          <NumberField.Increment aria-label="Increase" />
        </NumberField.Group>
      </NumberField.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<NumberField.Root>
  <NumberField.ScrubArea />
  <NumberField.Group>
    <NumberField.Decrement />
    <NumberField.Input />
    <NumberField.Increment />
  </NumberField.Group>
</NumberField.Root>
```

| Part        | Renders                                                                                                                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`      | `<lu-number-field>` with the range and format as attributes, and an `<input type="hidden">` (or visually hidden `<input type="number">` with `format` + `allowOutOfRange`) that submits the number |
| `ScrubArea` | `<span data-scrub>`: dragging across it steps the number (usually around the label)                                                                                                                |
| `Group`     | `<div>` around the input and the buttons                                                                                                                                                           |
| `Input`     | `<input type="number" inputmode min max step>`, or with `format` `<input type="text" role="spinbutton" aria-value…>`                                                                               |
| `Increment` | `<button type="button" tabindex="-1" aria-label="Increase" aria-controls="…">`, disabled at `max`                                                                                                  |
| `Decrement` | `<button type="button" tabindex="-1" aria-label="Decrease" aria-controls="…">`, disabled at `min`                                                                                                  |

Name the field with a [Field](field.md) (`Field.Label`), a `<label for>` the Root's `id`, or an
`aria-label` on the `Input`.

## Headless

```ts
import { NumberField } from "@lumiose/ui"; // or "@lumiose/ui/number-field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/number-field.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-number-field` on `Root`: the label above one bordered group,
the input centred between two 36px buttons that dim at the ends of the range, and the whole group's
edge twice as thick while the input has focus. Set `icons="chevrons"` for up/down chevron icons
instead of `−`/`+`, and `buttons="stacked-end"` or `buttons="stacked-start"` to stack `Increment`
above `Decrement` on the inline-end or inline-start side. A stacked field is 48px tall, so each
button keeps a 24px target; it stands taller than the 36px inputs beside it.

**With your own CSS**, style the parts through `class`, the input's `:focus-visible`, the buttons'
`:disabled` and `[data-action="increment"]` / `[data-action="decrement"]`, the root's
`[data-icons]` and `[data-buttons]`, the scrub area's `[data-scrub]`, and
the root's `[data-scrubbing]` while a drag is on.

`@lumiose/ui/number-field.css` hides the native spinners once the script runs (`:defined`) and
hides the buttons until then, lays out stacked buttons with CSS Grid (`Increment` above
`Decrement`, regardless of child order), keeps held buttons from selecting text, and gives a scrub
area its resize cursor and `touch-action: none`.

## Keyboard and focus

| Key                     | Does                                                                      |
| ----------------------- | ------------------------------------------------------------------------- |
| Arrow Up / Arrow Down   | One step up or down.                                                      |
| Shift + Arrow Up / Down | `largeStep` up or down.                                                   |
| Alt + Arrow Up / Down   | `smallStep` up or down.                                                   |
| Page Up / Page Down     | `largeStep` up or down.                                                   |
| Home / End              | `min` or `max`, when set.                                                 |
| Enter                   | Commits the typed number (clamped, formatted); a form submits.            |
| Tab                     | Moves on: one tab stop, the input (the buttons are not in the tab order). |

Right to left, dragging the scrub area toward the left steps up, as a slider runs. A press on a
button steps once (by `largeStep` with Shift, `smallStep` with Alt) and, with a mouse, puts focus
in the input, so the arrow keys go on stepping (a touch leaves focus where it is, so no virtual
keyboard opens); holding it steps again every 60 ms after 400 ms. A click from a keyboard or a screen reader on a button steps once. Every drag (the
scrub area) has the arrow keys as its alternative (WCAG 2.5.7). The wheel steps the number only
with `allowWheelScrub`, while the input has focus and the pointer is over it; otherwise the wheel
scrolls the page, as over any field (Chromium's own stepping of a focused number input is turned
off). Ctrl with the wheel zooms the page, and a sideways swipe never steps. Text that is no number
(Firefox lets letters into a number input) goes on commit, and the last number comes back.

## Without JavaScript, and the element's script

Without `format`, the native number input works and submits with no script; the buttons, which
need it, stay hidden but keep their space. The native spinners still work. In Chromium, the
default theme places them in the padding to keep the value centred.
With `format`, the text input submits its text
as typed until the script moves the name to the hidden input, so a form that must work without
JavaScript should leave `format` out.

The script adds the large step, Home and End, the buttons, the
scrub area and the wheel, clamps and formats on commit, keeps the hidden input, `aria-valuenow`
and `aria-valuetext` current, and follows a form reset.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-number-field).

> **Script:** 3.39 kB Brotli.

> **Browser support:** Native number inputs and `Intl.NumberFormat` (with `formatToParts`): every supported browser.
> Scrubbing uses pointer capture, without pointer lock.

## Related

- [Field](field.md): a label, a description and errors for a number field.
- [Slider](slider.md): a number picked by dragging along a range.
- [Input](input.md): any other text.

## API

### NumberField.Root

| Prop                               | Type                                          | Default        |                                                                                                                                                                         |
| ---------------------------------- | --------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                            | `number \| null`                              |                | Shows this number (`null`: empty) when it changes. Pair it with `onValueChange`.                                                                                        |
| `defaultValue`                     | `number \| null`                              | `null`         | The number at first; a form reset goes back to it.                                                                                                                      |
| `onValueChange`                    | `(value: number \| null) => void`             |                | Called as the number changes: typing, a key, a button, the wheel, a drag.                                                                                               |
| `onValueCommitted`                 | `(value: number \| null) => void`             |                | Called when a change is done: the input left, a key pressed, a button or a drag released.                                                                               |
| `bind:value`                       | `Signal<number \| null>`                      |                | Stands in for `value` and `onValueChange`.                                                                                                                              |
| `min`, `max`                       | `number`                                      |                | The range. A typed number outside it becomes its end when committed.                                                                                                    |
| `step`                             | `number`                                      | `1`            | The step of the arrow keys, the buttons, the wheel and a drag.                                                                                                          |
| `largeStep`                        | `number`                                      | `10`           | The step of Page Up, Page Down, and Shift with an arrow key or a button.                                                                                                |
| `smallStep`                        | `number`                                      | `0.1`          | The step of Alt with an arrow key or a button.                                                                                                                          |
| `snapOnStep`                       | `boolean`                                     | `false`        | A step lands on the next multiple of its size (from `min`, or 0): 1.3 steps up to 2, not 2.3.                                                                           |
| `format`                           | `Intl.NumberFormatOptions`                    |                | How the number is shown; with it, the input is a text field and a hidden input submits the number. Options or a `locale` the browser refuses fall back to its defaults. |
| `locale`                           | `string`                                      | the browser's  | The locale of the formatted number. Without it, server HTML shows the server's, and the script shows the browser's once it runs, from the number the server rendered.   |
| `allowWheelScrub`                  | `boolean`                                     | `false`        | The wheel steps the number while the input has focus and the pointer is over it.                                                                                        |
| `allowOutOfRange`                  | `boolean`                                     | `false`        | Typed numbers outside the range stay as typed, for the browser's validation to report.                                                                                  |
| `name`, `form`                     | `string`                                      |                | The name the number is submitted under, and the id of its form when it is outside it.                                                                                   |
| `id`                               | `string`                                      | generated      | The input's id, for a `<label for>`.                                                                                                                                    |
| `required`, `disabled`, `readOnly` | `boolean`                                     | `false`        | As on a native input; read-only and disabled fields' buttons are disabled.                                                                                              |
| `icons`                            | `"plus-minus" \| "chevrons"`                  | `"plus-minus"` | Icon style rendered by the default theme on empty stepper buttons (`data-icons`). Passing children to `Increment`/`Decrement` overrides the icon.                       |
| `buttons`                          | `"split" \| "stacked-end" \| "stacked-start"` | `"split"`      | Stepper button layout inside `Group` (`data-buttons`): flanking the input, or stacked vertically with `Increment` on top at inline-end or inline-start (RTL-aware).     |

### NumberField.ScrubArea

| Prop               | Type                         | Default        |                                                              |
| ------------------ | ---------------------------- | -------------- | ------------------------------------------------------------ |
| `direction`        | `"horizontal" \| "vertical"` | `"horizontal"` | The drag that changes the number: right goes up, or up does. |
| `pixelSensitivity` | `number`                     | `2`            | How many pixels of drag make one step.                       |

### The other parts

`Group` takes `<div>` props. `Input` takes `<input>` props except the range's own (`type`, `value`,
`min`, `max`, `step`, `name`, `required`, `readonly`, `id`: the Root's). `Increment` and
`Decrement` take `<button>` props. Their labels use the page's language. Set `lang` on `Root`
or either button to change the language, or supply an `aria-label` on the button.
The `locale` prop controls number formatting separately. Inside a
[Field](field.md), the input takes the field's name, description and error. The label points at
the `id` you give `Root` or the one Field generates.

**Native or formatted.** A native number input cannot show grouping, a currency or a percentage,
and reads a typed number in the browser's own way, so a formatted field is a text field with the
spinbutton role, and the number it submits sits in a hidden input — or, when `allowOutOfRange` is
also set, a visually hidden `<input type="number" min max step="any">` so the browser's native
range validation (`rangeUnderflow`, `rangeOverflow`) and localized messages still apply. The native
input is the default because it needs no JavaScript: typing, the arrow keys, `min`, `max` and
`step` validation and the form value are the browser's.

With `snapOnStep`, each kind of step snaps to its own size: Shift steps 37 up to 40, Alt steps
1.37 up to 1.4. A native field (no `format`) validates the value against `step` without
JavaScript; the script sets its `step` to `any`, so the values Alt's small step, Home, End and
clamping give always submit.

The keyboard: `inputmode="decimal"` when `min` is 0 or more, `"text"` otherwise, since iOS's
decimal keyboard has no minus sign. Digits of other scripts (full-width `１`, Arabic-Indic `٤`) are
read as numbers.

**Differences from Base UI's NumberField.** No `ScrubAreaCursor`: Base UI draws a cursor because
its scrub area locks the pointer (which hides the real one); this scrub area keeps the real cursor
(a resize cursor), so a drag stops at the screen's edge. No `inputRef`, no `render`. `locale` is a
string, written to the element for its script.
