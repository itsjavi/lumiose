# Angle Slider

> Choose an angle clockwise from 0° at the top of the ring. Add a number input for typing and form submission.

## Examples

```sh
npx lumiose ui add angle-slider
```

```tsx check
import { AngleSlider } from "#/components/ui/angle-slider.tsx";

export function RotationAngle() {
  return (
    <AngleSlider.Root aria-label="Rotation" defaultValue={135} step={5}>
      <AngleSlider.Control>
        <AngleSlider.Thumb />
        <AngleSlider.Value />
      </AngleSlider.Control>
    </AngleSlider.Root>
  );
}
```

### Put content in the centre

Place a label, icon or value beside `Thumb` inside `Control`. Only the thumb rotates.
Keep buttons and other interactive elements outside the control.

```tsx check
import { AngleSlider } from "#/components/ui/angle-slider.tsx";

export function HuePicker() {
  return (
    <AngleSlider.Root variant="ring" aria-label="Hue" defaultValue={285}>
      <AngleSlider.Control>
        <AngleSlider.Thumb />
        <span>Hue</span>
        <AngleSlider.Value />
      </AngleSlider.Control>
    </AngleSlider.Root>
  );
}
```

### Use a dial with a number input

Set `variant="dial"` to keep the original clock face. Either variant accepts
`AngleSlider.Input`. Include it to submit the angle in a form or edit it without JavaScript.
Add the label with `npx lumiose ui add field`.

```tsx check
import { AngleSlider } from "#/components/ui/angle-slider.tsx";
import { Field } from "#/components/ui/field.tsx";

export function GradientAnglePicker() {
  return (
    <Field.Root name="gradientAngle">
      <Field.Label>Gradient angle</Field.Label>
      <AngleSlider.Root
        variant="dial"
        defaultValue={135}
        step={15}
        largeStep={45}
        style={{ "justify-self": "center" }}
      >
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
  );
}
```

## Anatomy

```tsx
<AngleSlider.Root aria-label="Rotation">
  <AngleSlider.Control>
    <AngleSlider.Thumb />
    <AngleSlider.Value />
  </AngleSlider.Control>
</AngleSlider.Root>
```

| Part          | Renders                                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `Root`        | `<lu-angle-slider>` with `--lu-angle`, `data-disabled`, `data-readonly`, `data-invalid`, and `data-dragging`.              |
| `Label`       | `<label for>` the native input; once upgraded, clicking it focuses `Thumb` (`[role="slider"]`).                            |
| `Value`       | `<output aria-live="off" data-value="">` displaying the formatted degree value (kept live on server pages too).            |
| `Control`     | `<div data-control="">` interactive slider surface (`touch-action: none`); single-pointer click or drag sets the angle.    |
| `Thumb`       | `<div role="slider" data-thumb="">` indicator rotated by `--lu-angle`, with ARIA slider attributes and keys once upgraded. |
| `MarkerGroup` | `<div aria-hidden="true" data-marker-group="">` decorative container for angle tick marks.                                 |
| `Marker`      | `<div data-marker="">` positioned via `--lu-marker-value` with live `data-state="at-value \| under-value \| over-value"`.  |
| `Input`       | `<input type="number" min="0">`: the value's readout and editor, and what the form submits, with and without JS.           |

## Headless

```ts
import { AngleSlider } from "@lumiose/ui"; // or "@lumiose/ui/angle-slider"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/angle-slider.css` entry in `lu.core` rotates `[data-thumb]`
and `[data-marker]` using `--lu-angle` and `--lu-marker-value`. Only `[data-control]`
gets `touch-action: none`. Style `[data-label]`, `[data-marker-group]`, `[data-value]`,
and `[data-input]`. Target `[data-disabled]`, `[data-readonly]`, `[data-invalid]`
and `[data-dragging]` on `Root`. The control accepts pointer input after `:defined`.

The [theme](themed-components.md#import-uicss) uses `lu-angle-slider` on `Root`.
The ring fills from the top in `--lu-primary` over `--lu-border`. Set `data-variant="dial"`
for an arm and pivot. Set `--lu-angle-slider-size` to change the diameter (7.5rem
for the ring, 5rem for the dial).

- The input sits beside the label or above the control. It replaces a `Value`
  placed directly under `Root`.
- Focus outlines the control. An invalid control has a 2px edge, a read-only one
  has a dotted edge and a disabled one has a dashed edge.

## Keyboard and focus

Tab focuses the thumb. Click anywhere on the control to set the angle
without dragging (WCAG 2.5.1 and 2.5.7). Click the optional number input to edit it. Assistive
technology then announces the input instead. The thumb snaps as you type and the
editor shows the snapped value when you finish.

- Right and Up turn clockwise. Left and Down turn back. Both directions wrap.
- Page Up, Page Down or Shift with arrows use `largeStep` rounded to whole steps.
- Home goes to 0°. End and the input's `max` use the last step below 360°.
  Steps of 1°, 15°, 11° and 0.5° give 359°, 345°, 352° and 359.5° respectively.
  Rounding beyond the last step wraps to 0°, even for `defaultValue={359}` at `step={11}`.

## Without JavaScript

The ring or dial shows the initial angle. Without `Input` the example is display-only.
People type a value or step it with the arrow keys in the labelled number input
when present. Forms still submit and reset.
The thumb stays outside keyboard navigation and the accessibility tree.
The [script](how-it-works.md#lu-angle-slider) enables pointer and keyboard control
and follows edits without shifting the layout.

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

The themed root defaults to `variant="ring"`. Use `variant="dial"` for the clock face.
Without a visible label, give the slider an accessible name with `aria-label` or `aria-labelledby`.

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

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Control`, `Thumb`, `MarkerGroup`, `Marker` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
