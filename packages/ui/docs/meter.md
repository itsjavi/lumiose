# Meter

> Meter shows a measurement within a known range, such as storage used, password strength or a rating.

## Examples

```sh
npx lumiose ui add meter
```

```tsx check
import { Meter } from "#/components/ui/meter.tsx";

export function StorageMeter() {
  return (
    <Meter.Root value={7.2} max={10} getAriaValueText={(_, gb) => `${gb} of 10 GB`}>
      <Meter.Label>Storage used</Meter.Label>
      <Meter.Value>{(_, gb) => `${gb} GB of 10`}</Meter.Value>
      <Meter.Track low={6} high={9} optimum={0} />
    </Meter.Root>
  );
}
```

## Anatomy

```tsx
<Meter.Root value={72}>
  <Meter.Label />
  <Meter.Value />
  <Meter.Track />
</Meter.Root>
```

| Part    | Renders                                         |
| ------- | ----------------------------------------------- |
| `Root`  | `<div>` with `--lu-value` (`0%` to `100%`)      |
| `Label` | `<label for>` the track                         |
| `Value` | `<span>` with the formatted value               |
| `Track` | `<meter value min max aria-valuetext>`: the bar |

## Headless

```ts
import { Meter } from "@lumiose/ui"; // or "@lumiose/ui/meter"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Meter needs no structural rules and has no `meter.css`.

Draw a bar from `--lu-value` on `Root`, or set `appearance: none` and style
`::-webkit-meter-bar`, `::-webkit-meter-optimum-value`, `::-webkit-meter-suboptimum-value`,
`::-webkit-meter-even-less-good-value` and `::-moz-meter-bar` with `:-moz-meter-optimum`
and its other states.

The [theme](themed-components.md#import-uicss) uses `lu-meter` on `Root` for a label and value above a 10px bar.
`--lu-input` outlines the whole range. In every band, the primary fill has 21:1 contrast
against the empty part.

## Keyboard and focus

Meter takes no focus and handles no keys.

## Without JavaScript

Server HTML includes the native `<meter>`, value, range, label and text. Meter needs no script.

> **Browser support:** Native `<meter>`: every browser. Its pseudo-elements differ between engines, hence the two sets
> above. `role="meter"` reaches screen readers in recent versions; older ones read a progress bar.

## Related

- [Progress](progress.md): a task's progress, which can be indeterminate.
- [Slider](slider.md): a value the user picks within a range.

## API

### Meter.Root

| Prop               | Type                                                | Default             |                                                                                                                      |
| ------------------ | --------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `value`            | `number`                                            |                     | The measurement, from `min` to `max`. Required.                                                                      |
| `min`              | `number`                                            | `0`                 | The bottom of the range.                                                                                             |
| `max`              | `number`                                            | `100`               | The top of the range.                                                                                                |
| `format`           | `Intl.NumberFormatOptions`                          | a percentage        | How the value is written. With it, the value is clamped to `[min, max]` and formatted directly, not as a percentage. |
| `locale`           | `Intl.LocalesArgument`                              | the browser's       | The locale of the formatted value (the server's in server HTML).                                                     |
| `getAriaValueText` | `(formattedValue: string, value: number) => string` | the formatted value | The text assistive technology reads.                                                                                 |

Every other prop passes through to the `<div>`: `id`, `class`, `style`.

### Meter.Label, Meter.Track and Meter.Value

`Label` takes `<label>` props, its `id` among them; the `Track` keeps its own `id`, which the
`Label` before it points at (see [Ids](README.md#ids)). `Track` takes `<meter>` props, among them the native `low`, `high`
and `optimum`, which tell browsers which band a value is in (`aria-label` when there is no
`Label`). `Value` takes `<span>` props, and its `children` may be a function
`(formattedValue, value) => JSX.Element`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Root`, `Value` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Meter.** The `<meter>` element is the track and the indicator: there is
no `Meter.Indicator`. Root has no `role`; the `<meter>` has it (`meter`).
