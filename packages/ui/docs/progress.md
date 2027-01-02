# Progress

> Progress shows how much of a task is complete as a bar or ring. Pass `null` when the amount is unknown.

## Examples

```sh
npx lumiose ui add progress
```

```tsx check
import { Progress } from "#/components/ui/progress.tsx";
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function UploadProgress() {
  const done = signal<number | null>(null);
  return (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        "inline-size": "min(15rem, 100%)",
        "justify-items": "start",
      }}
    >
      <Progress.Root value={done()}>
        <Progress.Label>Uploading</Progress.Label>
        <Progress.Value />
        <Progress.Track />
      </Progress.Root>
      <Button onClick={() => done.set(Math.min(100, (done() ?? 0) + 20))}>Upload a part</Button>
    </div>
  );
}
```

Add the [themed button](themed-components.md#add-components) with `npx lumiose ui add button`.

### Switch between a value and an indeterminate ring

```tsx check
import { Progress } from "#/components/ui/progress.tsx";
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function CircularProgress() {
  const done = signal<number | null>(60);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "start" }}>
      <Progress.Root value={done()} variant="circle">
        <Progress.Label>Syncing</Progress.Label>
        <Progress.Circle>
          <Progress.CircleTrack />
          <Progress.CircleRange />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <Button onClick={() => done.set(((done() ?? 0) + 20) % 120)}>Advance</Button>
        <Button onClick={() => done.set(null)}>Indeterminate</Button>
      </div>
    </div>
  );
}
```

## Anatomy

Linear:

```tsx
<Progress.Root value={30}>
  <Progress.Label />
  <Progress.Value />
  <Progress.Track />
</Progress.Root>
```

Circular:

```tsx
<Progress.Root value={64}>
  <Progress.Label />
  <Progress.Circle>
    <Progress.CircleTrack />
    <Progress.CircleRange />
    <Progress.Value />
  </Progress.Circle>
</Progress.Root>
```

| Part          | Renders                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `Root`        | `<div>` with `--lu-value` (`0%` to `100%`; unset while indeterminate) and `data-indeterminate`      |
| `Label`       | `<label for>` the track (or the visually-hidden `<progress>` inside `Circle`)                       |
| `Value`       | `<span>` with the formatted value (empty while indeterminate; `aria-hidden="true"` inside `Circle`) |
| `Track`       | `<progress value max aria-valuetext>`: the linear bar; no `value` while indeterminate               |
| `Circle`      | `<div data-circle>` with `--lu-percent`, `data-indeterminate`, and a visually-hidden `<progress>`   |
| `CircleTrack` | `<circle data-circle-track>` inside a decorative `<svg aria-hidden="true">`: the ring background    |
| `CircleRange` | `<circle data-circle-range>` inside a decorative `<svg aria-hidden="true">`: the progress arc       |

## Headless

```ts
import { Progress } from "@lumiose/ui"; // or "@lumiose/ui/progress"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/progress.css` in `lu.core` lays out the ring.

For a bar, use `--lu-value` on `Root` or `appearance: none` with `::-webkit-progress-bar`,
`::-webkit-progress-value`, `::-moz-progress-bar` and `progress:indeterminate`.
For a ring, set `--lu-size` and `--lu-thickness`. Style `[data-circle]`, `[data-circle-track]`,
`[data-circle-range]` and `[data-indeterminate]`.

The [theme](themed-components.md#import-uicss) uses two classes on `Root`.

- `lu-progress` puts the label and value above a 10px bar with a `--lu-input` edge and
  `--lu-primary` fill at 21:1 contrast against the empty part.
- `lu-progress-circle` centres tabular digits in a 64px ring. The `--lu-border` track and
  `--lu-primary` arc use `GrayText` and `Highlight` in forced colours.

Indeterminate bars slide and rings spin unless motion is reduced. In RTL the bar fills
from the right and slides left. The ring fills and spins counterclockwise from 12 o'clock.

## Keyboard and focus

Progress takes no focus and handles no keys.

## Without JavaScript

The server renders the native `<progress>`, label, value and text, plus the SVG ring for circular progress.
No script is needed. A new render updates the value, for example from a signal in an island.

> **Browser support:** Native `<progress>` and SVG `<circle pathLength>`: every modern browser. The linear `<progress>`
> pseudo-elements differ between engines, hence the two sets above.

## Related

- [Meter](meter.md): a measurement within a range, not a task's progress.
- [Spinner](spinner.md): a compact inline loading indicator without a determinate value.
- [Toast](toast.md): tell the user when the task is done.

## API

### Progress.Root

| Prop               | Type                                                | Default             |                                                                                                                      |
| ------------------ | --------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `value`            | `number \| null`                                    |                     | The progress, from `min` to `max`; `null` while unknown (indeterminate). Required.                                   |
| `min`              | `number`                                            | `0`                 | The start.                                                                                                           |
| `max`              | `number`                                            | `100`               | The end: done.                                                                                                       |
| `format`           | `Intl.NumberFormatOptions`                          | a percentage        | How the value is written. With it, the value is clamped to `[min, max]` and formatted directly, not as a percentage. |
| `locale`           | `Intl.LocalesArgument`                              | the browser's       | The locale of the formatted value (the server's in server HTML).                                                     |
| `getAriaValueText` | `(formattedValue: string, value: number) => string` | the formatted value | The text assistive technology reads.                                                                                 |

Use `variant="circle"` on the themed root with `Progress.Circle`. Native `<div>` props pass through, including `id`, `class`, `style`.

### Progress.Label, Progress.Track and Progress.Value

Each takes its native props. `Label` points to the [id](README.md#ids) of `Track` or the hidden
`<progress>` in `Circle`. Without a label give `Track` an `aria-label`.
`Value` accepts `(formattedValue, value) => JSX.Element` as children. In a ring it hides
from screen readers to avoid repeating the native value.

### Progress.Circle, Progress.CircleTrack and Progress.CircleRange

`Circle` takes `<div>` props and forwards `aria-label`, `aria-labelledby`, and `aria-describedby`
to its visually-hidden native `<progress>` (use `aria-label` when there is no `Label`).
`CircleTrack` and `CircleRange` take SVG `<circle>` props (such as `stroke-linecap` or
`stroke-dasharray`) and must be rendered inside `Circle`. Size the ring through `--lu-size`
(default `3rem`, `4rem` in `.lu-progress-circle`) and `--lu-thickness` (default `0.25rem`).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Root`, `Value` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Progress.** The linear `<progress>` element is the track and the
indicator: there is no `Progress.Indicator` (style the element's value pseudo-elements, or use
`--lu-value`). Root has no `role`; the native `<progress>` has it.
