# Number Field

> Use a number field to type a value or adjust it in steps. Format prices, percentages and grouped numbers for a locale.

## Examples

```sh
npx lumiose ui add number-field
```

```tsx check
import { NumberField } from "#/components/ui/number-field.tsx";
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

### Stack the buttons

`icons` and `buttons` work independently. Try `stacked-start` to move the buttons to
the other side, or omit `buttons` to put one on each side.

```tsx check
import { NumberField } from "#/components/ui/number-field.tsx";

export function StepperVariants() {
  return (
    <NumberField.Root
      id="quantity"
      defaultValue={4}
      min={0}
      max={20}
      icons="chevrons"
      buttons="stacked-end"
    >
      <label for="quantity">Quantity</label>
      <NumberField.Group>
        <NumberField.Decrement />
        <NumberField.Input />
        <NumberField.Increment />
      </NumberField.Group>
    </NumberField.Root>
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
The optional `@lumiose/ui/number-field.css` entry swaps native spinners for buttons on
`:defined`. CSS Grid places Increment above Decrement in either stack regardless of child
order. Held buttons prevent text selection. `[data-scrub]` gets a resize cursor and
`touch-action: none`.

Style `:focus-visible` on the input, `:disabled` and `[data-action="increment"]` or
`[data-action="decrement"]` on buttons. On `Root` use `[data-buttons]`, `[data-icons]` and,
during a drag, `[data-scrubbing]`.

The [theme](themed-components.md#import-uicss) uses `lu-number-field` for a label above one frame. Focus doubles the edge
thickness. The input sits between 36px buttons that dim at their limits. Stacks are
48px tall to keep both targets at 24px.

## Keyboard and focus

Tab stops only on the input. Follow the [spinbutton pattern](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/).

- Up and Down step once. Shift or Page Up and Page Down use `largeStep`. Alt uses
  `smallStep`. Home and End go to `min` and `max` when set.
- Enter commits, formats and clamps, then submits the form. Invalid text (including
  letters in Firefox) reverts to the last number.
- Buttons accept the same modifiers. Hold for 400ms to repeat every 60ms.
  Mouse presses focus the input. Touch preserves focus to avoid opening the keyboard.
  Keyboard and screen reader clicks step once.
- Drag the scrub area right (left in RTL) to increase. Arrows offer the same
  adjustment without dragging (WCAG 2.5.7).
- Wheel stepping requires `allowWheelScrub`, focus and a pointer over the input.
  Otherwise the page scrolls, even in Chromium. Ctrl zooms. Horizontal swipes never step.

The input uses `inputmode="decimal"` for nonnegative minima and `"text"` otherwise
because the iOS decimal keyboard lacks a minus sign.

## Without JavaScript, and the element's script

Omit `format` for native typing, arrows, spinners, range and `step` validation and
numeric submission. Hidden buttons keep their space. The theme centres the value by
placing Chromium's spinners in the padding. A formatted field submits its text as typed.

The [script](how-it-works.md#lu-number-field) adds buttons, extended keys, scrubbing,
wheel support and clamping. It formats and submits numbers and follows form resets.

> **Script:** 3.42 kB Brotli.

> **Browser support:** Native number inputs and `Intl.NumberFormat` (with `formatToParts`): every supported browser.
> Scrubbing uses pointer capture, without pointer lock.

## Related

- [Field](field.md): a label, a description and errors for a number field.
- [Slider](slider.md): a number picked by dragging along a range.
- [Input](input.md): any other text.

## API

### NumberField.Root

| Prop                               | Type                                          | Default        |                                                                                        |
| ---------------------------------- | --------------------------------------------- | -------------- | -------------------------------------------------------------------------------------- |
| `value`                            | `number \| null`                              |                | Current number or `null` for empty. Pair with `onValueChange`.                         |
| `defaultValue`                     | `number \| null`                              | `null`         | Initial and reset value.                                                               |
| `onValueChange`                    | `(value: number \| null) => void`             |                | Reports typing, key, button, wheel and drag changes.                                   |
| `onValueCommitted`                 | `(value: number \| null) => void`             |                | Reports commits on blur, key press, button release or drag end.                        |
| `bind:value`                       | `Signal<number \| null>`                      |                | Stands in for `value` and `onValueChange`.                                             |
| `min`, `max`                       | `number`                                      |                | Clamp typed values to these limits on commit.                                          |
| `step`                             | `number`                                      | `1`            | Increment for arrows, buttons, wheel and dragging.                                     |
| `largeStep`                        | `number`                                      | `10`           | Increment for page keys and Shift with arrows or buttons.                              |
| `smallStep`                        | `number`                                      | `0.1`          | Increment for Alt with arrows or buttons.                                              |
| `snapOnStep`                       | `boolean`                                     | `false`        | Snap from `min` or zero to the next step multiple. With step 1, 1.3 increases to 2.    |
| `format`                           | `Intl.NumberFormatOptions`                    |                | Display options. Unsupported options or locales use browser defaults.                  |
| `locale`                           | `string`                                      | the browser's  | Server locale until upgrade unless specified. The browser reformats the server number. |
| `allowWheelScrub`                  | `boolean`                                     | `false`        | Allow wheel steps while focused and hovered.                                           |
| `allowOutOfRange`                  | `boolean`                                     | `false`        | Keep out-of-range numbers for browser validation.                                      |
| `name`, `form`                     | `string`                                      |                | Submission name and external form id.                                                  |
| `id`                               | `string`                                      | generated      | The input's id, for a `<label for>`.                                                   |
| `required`, `disabled`, `readOnly` | `boolean`                                     | `false`        | As on a native input; read-only and disabled fields' buttons are disabled.             |
| `icons`                            | `"plus-minus" \| "chevrons"`                  | `"plus-minus"` | Icons for empty buttons. Children override them.                                       |
| `buttons`                          | `"split" \| "stacked-end" \| "stacked-start"` | `"split"`      | Split or stack at either logical end, following text direction.                        |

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
Both steppers stay out of the tab order by default, including when you use a
non-native button. Use the arrow keys on the input to change the value.
The `locale` prop controls number formatting separately. Inside a
[Field](field.md), the input takes the field's name, description and error. The label points at
the `id` you give `Root` or the one Field generates.

`format` displays grouping, currencies or percentages and parses the same locale.
Native number inputs use the browser's parser. The formatted spinbutton submits a
hidden number. With `allowOutOfRange` it uses a visually hidden number input for
localized `rangeUnderflow` and `rangeOverflow` errors.

`snapOnStep` uses each step's own size. Shift takes 37 to 40 and Alt takes 1.37 to 1.4.
Full-width and Arabic-Indic digits such as `１` and `٤` work too.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Increment`, `Decrement` | — | A function that forwards props to the native button. |
| `nativeButton` | `Increment`, `Decrement` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Group`, `ScrubArea` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's NumberField.** No `ScrubAreaCursor`: Base UI draws a cursor because
its scrub area locks the pointer (which hides the real one); this scrub area keeps the real cursor
(a resize cursor), so a drag stops at the screen's edge. No `inputRef`. `locale` is a
string, written to the element for its script.
