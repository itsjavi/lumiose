# Angle Slider

> A rotary angle dial (clockwise from `0°` at 12 o'clock, in steps of `1°` by default). The server draws the dial at its value, and `AngleSlider.Input`, a native `<input type="number" min="0">`, shows the value and edits it, so the dial looks the same with and without JavaScript and forms stay editable and submittable. Once its script runs, single-pointer clicks and pointer-captured drags on the dial and full slider keyboard navigation on `AngleSlider.Thumb` keep `--lu-angle`, tick markers, `AngleSlider.Value`, and the input in sync for form submission and reset.

## Examples

### Interactive rotation dial

A rotation dial with 45° tick markers and `bind:value`:

```tsx check
import { AngleSlider } from "@lumiose/ui";
import { signal } from "lumiose";

const MARKERS = [0, 45, 90, 135, 180, 225, 270, 315];

export function RotationAngleDial() {
  const angle = signal(45);
  return (
    <div style={{ "inline-size": "12rem", "max-inline-size": "100%" }}>
      <AngleSlider.Root name="rotation" bind:value={angle} step={5} class="lu-angle-slider">
        <AngleSlider.Label>Rotation</AngleSlider.Label>
        <AngleSlider.Value />
        <AngleSlider.Control>
          <AngleSlider.Thumb />
          <AngleSlider.MarkerGroup>
            {MARKERS.map((deg) => (
              <AngleSlider.Marker value={deg} />
            ))}
          </AngleSlider.MarkerGroup>
        </AngleSlider.Control>
        <AngleSlider.Input />
      </AngleSlider.Root>
    </div>
  );
}
```

### Inside a Field with 15° steps

Composed inside a [Field](field.md) so `Field.Label` names the dial and focuses `Thumb` on click:

```tsx check
import { AngleSlider, Field } from "@lumiose/ui";

export function GradientAnglePicker() {
  return (
    <div style={{ "inline-size": "12rem", "max-inline-size": "100%" }}>
      <Field.Root name="gradientAngle" class="lu-field">
        <Field.Label>Gradient angle</Field.Label>
        <AngleSlider.Root defaultValue={135} step={15} largeStep={45} class="lu-angle-slider">
          <AngleSlider.Value />
          <AngleSlider.Control>
            <AngleSlider.Thumb />
            <AngleSlider.MarkerGroup>
              {[0, 90, 180, 270].map((deg) => (
                <AngleSlider.Marker value={deg} />
              ))}
            </AngleSlider.MarkerGroup>
          </AngleSlider.Control>
          <AngleSlider.Input />
        </AngleSlider.Root>
      </Field.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<AngleSlider.Root>
  <AngleSlider.Label />
  <AngleSlider.Value />
  <AngleSlider.Control>
    <AngleSlider.Thumb />
    <AngleSlider.MarkerGroup>
      <AngleSlider.Marker value={0} />
      <AngleSlider.Marker value={90} />
      <AngleSlider.Marker value={180} />
      <AngleSlider.Marker value={270} />
    </AngleSlider.MarkerGroup>
  </AngleSlider.Control>
  <AngleSlider.Input />
</AngleSlider.Root>
```

| Part          | Renders                                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `Root`        | `<lu-angle-slider>` with `--lu-angle`, `data-disabled`, `data-readonly`, `data-invalid`, and `data-dragging`.              |
| `Label`       | `<label for>` the native input; once upgraded, clicking it focuses `Thumb` (`[role="slider"]`).                            |
| `Value`       | `<output aria-live="off" data-value="">` displaying the formatted degree value (kept live on server pages too).            |
| `Control`     | `<div data-control="">` interactive dial surface (`touch-action: none`); single-pointer click or drag sets the angle.      |
| `Thumb`       | `<div role="slider" data-thumb="">` indicator rotated by `--lu-angle`, with ARIA slider attributes and keys once upgraded. |
| `MarkerGroup` | `<div aria-hidden="true" data-marker-group="">` decorative container for angle tick marks.                                 |
| `Marker`      | `<div data-marker="">` positioned via `--lu-marker-value` with live `data-state="at-value \| under-value \| over-value"`.  |
| `Input`       | `<input type="number" min="0">`: the value's readout and editor, and what the form submits, with and without JS.           |

## Headless

```ts
import { AngleSlider } from "@lumiose/ui"; // or "@lumiose/ui/angle-slider"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/angle-slider.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-angle-slider` on `Root`: a `5rem` (`80px`) circular dial
(`--lu-angle-slider-size`) edged in `--lu-input`, a rotating indicator arm and pivot dot in
`--lu-primary`, tick markers that darken under the value and lengthen at the exact value, and a
circular `2px` focus ring (`outline-offset: 2px`) around `[data-control]` when `Thumb` is focused.
`Input` is a compact `1.75rem` (`28px`) number field at the end of the label's row (centred above
the dial without a `Label`), without spin buttons, that thickens its border when focused. Beside
an `Input`, the theme doesn't draw `Value`: without JavaScript it couldn't follow what people type.
Invalid dials use a `2px` edge, read-only dials use a dotted ring on `--lu-muted`, and disabled
dials (or an input disabled by a `<fieldset disabled>`) use a dashed ring. Under
`forced-colors: active`, the arm, pivot, and ticks re-establish contrast with `CanvasText`,
`Highlight`, and `GrayText`.

**With your own CSS**, give `Root` a `class` and style it through its parts, attributes, and
custom properties:

- `[data-label]`, `[data-control]`, `[data-thumb]`, `[data-marker-group]`, `[data-marker]`,
  `[data-value]`, `[data-input]`
- `[data-disabled]`, `[data-readonly]`, `[data-invalid]`, `[data-dragging]`
- `[data-marker][data-state="at-value" | "under-value" | "over-value"]`
- `--lu-angle` on `Root` and `--lu-marker-value` on each `[data-marker]`

`@lumiose/ui/angle-slider.css` sits in `@layer lu.core`: before `:defined` it sets
`visibility: hidden` on `[data-thumb]` (its pseudo-elements and children stay visible) and
`pointer-events: none` on `[data-control]`; it sets `touch-action: none` on `[data-control]` only,
and rotates `[data-thumb]` and `[data-marker]` via `--lu-angle` and `--lu-marker-value`.

## Keyboard and focus

| Key                                                 | Does                                                                 |
| --------------------------------------------------- | -------------------------------------------------------------------- |
| Tab                                                 | Focuses `AngleSlider.Thumb` (`role="slider"`), not the input.        |
| Arrow Right / Arrow Up                              | Moves clockwise one step, wrapping to `0°`.                          |
| Arrow Left / Arrow Down                             | Moves back one step, wrapping to the last step.                      |
| Page Up / Shift + Arrow Right / Shift + Arrow Up    | Increases by `largeStep` clockwise (rounded to whole steps).         |
| Page Down / Shift + Arrow Left / Shift + Arrow Down | Decreases by `largeStep` counter-clockwise (rounded to whole steps). |
| Home                                                | Jumps to `0°`.                                                       |
| End                                                 | Jumps to the highest step below `360°` (`359°` at `step=1`).         |

Single-pointer clicks anywhere on `Control` jump directly to that angle without requiring a drag
(WCAG 2.5.1, 2.5.7). Clicking `AngleSlider.Label` or a surrounding `Field.Label` focuses `Thumb`.
After upgrade, Tab reaches the thumb. Clicking the number lets you type a value. While the
input has focus, assistive technology announces it in place of the thumb. The dial follows
the nearest step as you type. The input shows the snapped value when you finish editing.

## Without JavaScript

The server renders the upgraded look: the dial at its value (`--lu-angle`, each marker's
`data-state`) and the input with the value, so the page looks the same before and after
its script runs and the upgrade shifts nothing. Until then, `Thumb` is hidden from
the keyboard and assistive technology, and the dial ignores the pointer: the input, named by the
label, is the control. People type a value or step it with the arrow keys, submit the form and
reset it. The dial shows the server's value until the script loads; then it follows the input.

The number input’s `max` and the dial’s End key use the largest multiple of `step` below `360°`.
That’s `359°` by default, `345°` for `step={15}`, `352°` for `step={11}` and `359.5°` for
`step={0.5}`. A value that rounds past the last step wraps to `0°`, so `defaultValue={359}`
with `step={11}` starts at `0°` with or without JavaScript.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-angle-slider).

> **Browser support:**
>
> - **Custom elements, Pointer Events (`setPointerCapture`), `MutationObserver`, CSS `rotate`, and
>   `Intl.NumberFormat` unit degrees**: every supported browser (Chrome, Edge, Firefox, Safari).
> - **`:has()`** (for the default theme's circular focus ring): Chrome and Edge 105, Firefox 121, Safari 15.4.

## Related

- [Slider](slider.md): linear single-value and range sliders on native `<input type="range">`.
- [Number Field](number-field.md): numeric input with step buttons and pointer scrubbing.
- [Field](field.md): label, description, and validation errors around an `AngleSlider`.
- [Form](form.md): refill after failed submissions and native form reset syncing.

## API

### AngleSlider.Root

| Prop               | Type                       | Default       |                                                                                               |
| ------------------ | -------------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| `value`            | `number`                   |               | Sets the angle in degrees (normalized modulo 360) when it changes. Pair with `onValueChange`. |
| `defaultValue`     | `number`                   | `0`           | Initial angle when uncontrolled; restored on form reset.                                      |
| `onValueChange`    | `(value: number) => void`  |               | Called live on pointer move, click, key press, or form reset with the angle in `[0, 360)`.    |
| `onValueCommitted` | `(value: number) => void`  |               | Called when an angle change commits: on pointer release or key press.                         |
| `bind:value`       | `Signal<number>`           |               | Stands in for `value` and `onValueChange`.                                                    |
| `step`             | `number`                   | `1`           | Step increment in degrees for pointer snapping and arrow keys.                                |
| `largeStep`        | `number`                   | `15`          | Step increment for `PageUp`, `PageDown`, and `Shift` with an arrow key.                       |
| `disabled`         | `boolean`                  | `false`       | Disables interaction, removes `Thumb` from the tab order, and sets `data-disabled`.           |
| `readOnly`         | `boolean`                  | `false`       | Prevents edits while keeping `Thumb` focusable, and sets `data-readonly`.                     |
| `required`         | `boolean`                  | `false`       | Marks the native input required for form validation.                                          |
| `name`, `form`     | `string`                   |               | Submitted field name (overrides `Field.Root`) and external form id.                           |
| `id`               | `string`                   |               | Native input id for `<label for>`. Default: generated, or the Field's.                        |
| `format`           | `Intl.NumberFormatOptions` | narrow degree | Formats `AngleSlider.Value` and `aria-valuetext` (default `45°`). Invalid options fall back.  |
| `locale`           | `string`                   | the runtime's | BCP 47 locale for formatted degree values.                                                    |

Every other prop passes through to `<lu-angle-slider>`, with `aria-label`, `aria-labelledby`, and
`aria-describedby` forwarded to `Thumb` (and `Input` when no label is rendered).

### AngleSlider.Marker

| Prop    | Type     | Default |                                                                |
| ------- | -------- | ------- | -------------------------------------------------------------- |
| `value` | `number` |         | Angle in degrees where this marker sits (`--lu-marker-value`). |

Each marker exposes `data-state="at-value"`, `"under-value"`, or `"over-value"` relative to the
current angle, kept live by `<lu-angle-slider>`'s script.

### AngleSlider.Value

| Prop       | Type                                                     | Default |                                                                   |
| ---------- | -------------------------------------------------------- | ------- | ----------------------------------------------------------------- |
| `children` | `(formattedValue: string, value: number) => JSX.Element` |         | Renders the value your way (omits `for` so the script leaves it). |

### The other parts

`Label` takes `<label>` props (a custom `id` updates `Thumb`'s `aria-labelledby`). `Control` and
`MarkerGroup` take `<div>` props. `Thumb` takes `<div>` props except `role` and the slider value
bounds. `Input` takes `<input>` props except the type, value, bounds, step, name, form, id, and
required attributes owned by `Root`. Inside a [Field](field.md), `AngleSlider` takes the field's
label, name, description, error, disabled, and invalid states automatically. The field's label
points at the `id` you give `Root` or the one Field generates.
