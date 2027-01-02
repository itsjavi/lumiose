# Slider

> Use a slider to pick a value along a track or set both ends of a range.

## Examples

```sh
npx lumiose ui add slider
```

```tsx check
import { Slider } from "#/components/ui/slider.tsx";
import { signal } from "lumiose";

export function PriceRange() {
  const price = signal([20, 80]);
  return (
    <Slider.Root
      name="price"
      bind:value={price}
      minStepsBetweenValues={5}
      format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
    >
      <Slider.Label>Price</Slider.Label>
      <Slider.Value />
      <Slider.Control>
        <Slider.Track>
          <Slider.Indicator />
        </Slider.Track>
        <Slider.Thumb aria-label="Minimum price" />
        <Slider.Thumb aria-label="Maximum price" />
      </Slider.Control>
    </Slider.Root>
  );
}
```

## Anatomy

```tsx
<Slider.Root>
  <Slider.Label />
  <Slider.Value />
  <Slider.Control>
    <Slider.Track>
      <Slider.Indicator />
    </Slider.Track>
    <Slider.Thumb />
  </Slider.Control>
</Slider.Root>
```

| Part        | Renders                                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `Root`      | `<lu-slider data-orientation data-thumb-alignment>` with `--lu-slider-start` and `--lu-slider-end`                                |
| `Label`     | `<label for>` the first thumb; thumbs without an `aria-label` are labelled by it                                                  |
| `Value`     | `<output for>` the thumbs, with the formatted values (`20 – 80`)                                                                  |
| `Control`   | `<div>`: the track and the thumbs stacked in one place; presses on it move a thumb. A range's is a `role="group"` the Label names |
| `Track`     | `<div>`: the rail                                                                                                                 |
| `Indicator` | `<div>`: the selected part, from `--lu-slider-start` to `--lu-slider-end`                                                         |
| `Thumb`     | `<input type="range" min max step value name>`, one per value, in order                                                           |

## Headless

```ts
import { Slider } from "@lumiose/ui"; // or "@lumiose/ui/slider"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/slider.css` (0.41 kB brotli) stacks inputs over the track.
Only the thumbs of a range take pointer input. Style `::-webkit-slider-thumb`,
`::-moz-range-thumb`, `[data-orientation="vertical"]`, `:disabled` and `:focus-visible`.
With a Track, `appearance: none` makes native tracks transparent.

Set `--lu-slider-thumb-size` on `Root` so `--lu-slider-start` and `--lu-slider-end`
align the indicator with thumb centres. Otherwise it can miss by half a thumb.
`data-thumb-alignment` controls [track geometry](how-it-works.md#lu-slider).

The [theme](themed-components.md#import-uicss) uses `lu-slider` for a label and value above a 24px control. The 8px track
has a `--lu-input` edge and a `--lu-selection` fill. Square 24px thumbs have focus rings.
Vertical sliders are 10rem tall.

## Keyboard and focus

Tab stops on each thumb. Press the track to move and focus the nearest thumb.
Keys offer an alternative to dragging (WCAG 2.5.7).

- Right and Up increase one step. Left and Down decrease. Left and Right swap in RTL.
- Shift with an arrow or Page Up and Page Down use `largeStep`.
- Home and End go to the limits without pushing a neighbour.

## Without JavaScript, and the element's script

Native range inputs support dragging, arrows, Home, End, RTL, vertical orientation,
submission, disabling and reset. WebKit leaves horizontal arrows unchanged in RTL.
Without the script a range's thumbs can cross. The indicator and value text stay at their initial values.

The [script](how-it-works.md#lu-slider) updates both, normalizes arrows, adds page keys,
handles track presses and enforces thumb order and spacing.

> **Script:** 2.21 kB Brotli.

> **Browser support:** Native range inputs: every browser. Vertical sliders use `writing-mode: vertical-lr` on the thumbs
> (Chrome 124, Safari 17.4, Firefox 120 and later).

## Related

- [Field](field.md): a label, description and error for a slider.
- [Meter](meter.md): show a value in a range, without picking it.
- [Input](input.md): `type="number"` for an exact value.

## API

### Slider.Root

| Prop                     | Type                             | Default        |                                                                                      |
| ------------------------ | -------------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `value`                  | `number \| number[]`             |                | Current number or one per thumb. Pair with `onValueChange`.                          |
| `defaultValue`           | `number \| number[]`             | `min`          | Initial and reset value.                                                             |
| `onValueChange`          | `(value) => void`                |                | Called with the new value as a thumb moves.                                          |
| `onValueCommitted`       | `(value) => void`                |                | Called when a move ends: a release, a key press.                                     |
| `bind:value`             | `Signal<number \| number[]>`     |                | Stands in for `value` and `onValueChange`.                                           |
| `min`                    | `number`                         | `0`            | The smallest value.                                                                  |
| `max`                    | `number`                         | `100`          | The largest value.                                                                   |
| `step`                   | `number`                         | `1`            | The step of the arrow keys; values snap to it.                                       |
| `largeStep`              | `number`                         | `10`           | The step of Page Up, Page Down and Shift with an arrow key.                          |
| `minStepsBetweenValues`  | `number`                         | `0`            | Minimum gap in steps.                                                                |
| `thumbCollisionBehavior` | `"push"` \| `"swap"` \| `"none"` | `"push"`       | Push neighbours, swap during dragging or stop at contact.                            |
| `thumbAlignment`         | `"edge"` \| `"center"`           | `"edge"`       | Keep thumbs inside the control or centre them over its ends.                         |
| `orientation`            | `"horizontal"` \| `"vertical"`   | `"horizontal"` | Vertical sliders run bottom to top.                                                  |
| `disabled`               | `boolean`                        | `false`        | Disables every thumb.                                                                |
| `name`                   | `string`                         |                | The thumbs submit their values under it, one entry each.                             |
| `form`                   | `string`                         |                | The id of a form the thumbs belong to, when they are outside it.                     |
| `format`                 | `Intl.NumberFormatOptions`       | plain numbers  | Formats values and `aria-valuetext`. Invalid options or locale use browser defaults. |
| `locale`                 | `string`                         | the browser's  | Formatting locale. Server HTML defaults to the server locale.                        |

The value's type follows `value`, `defaultValue` or `bind:value`: a number for one thumb, a
`number[]` for a range. Every other prop passes through to `<lu-slider>`: `id`, `class`, `style`.

### The other parts

- `Label` takes native label props. Its id names `Control` and the thumbs. Give each
  range thumb an `aria-label` containing the visible label, such as “Minimum price”
  for “Price” (WCAG 2.5.3). Screen readers announce “Price, group” first.
- `Value` takes output props. With `children={(formattedValues, values) => …}`,
  you render the text and it omits `for`.
- `Control`, `Track` and `Indicator` take div props.
- `Thumb` takes input props such as `aria-label`, `aria-valuetext`, `disabled` and
  `class` except those the range owns. Earlier labels and outputs reference its
  [id](README.md#ids). The first thumb takes a Field's id, name, description and error.

With `thumbCollisionBehavior="swap"`, dragging past a neighbour or pressing the track
hands the value and focus to that neighbour. Values stay ordered. Keys stop at the
neighbour as with `"none"`. Only keys enforce `minStepsBetweenValues` in swap mode.
[Blocked moves](how-it-works.md#lu-slider) call neither callback.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Control`, `Track`, `Indicator` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Slider.** Thumbs are the range inputs themselves, so there is no hidden
input, no `inputRef` and no `getAriaLabel` (use `aria-label` on each Thumb). `thumbAlignment`
defaults to `"edge"` (Base UI's to `"center"`), and has no `"edge-client-only"`: the server HTML
is already right. `format` is `Intl.NumberFormatOptions` and `locale` a string, both written to
the element for its script.
