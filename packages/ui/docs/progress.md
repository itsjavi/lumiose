# Progress

> A task's progress, linear (`Progress.Track`) or circular (`Progress.Circle`, `Progress.CircleTrack`, `Progress.CircleRange`): backed by a native `<progress>` (with its value and `aria-valuetext`), labelled, with the value as text (a percentage by default, or your `Intl.NumberFormat` options). With no value it is indeterminate. No script.

## Examples

An upload, in an island:

```tsx check
import { Progress } from "@lumiose/ui";
import { signal } from "lumiose";

export function UploadProgress() {
  const done = signal<number | null>(null);
  return (
    <div
      style={{ display: "grid", gap: "0.75rem", "inline-size": "15rem", "justify-items": "start" }}
    >
      <Progress.Root value={done()} class="lu-progress">
        <Progress.Label>Uploading</Progress.Label>
        <Progress.Value />
        <Progress.Track />
      </Progress.Root>
      <button
        type="button"
        class="lu-button"
        onClick={() => done.set(Math.min(100, (done() ?? 0) + 20))}
      >
        Upload a part
      </button>
    </div>
  );
}
```

A circular progress ring, with determinate and indeterminate states:

```tsx check
import { Progress } from "@lumiose/ui";
import { signal } from "lumiose";

export function CircularProgress() {
  const done = signal<number | null>(60);
  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "start" }}>
      <Progress.Root value={done()} class="lu-progress-circle">
        <Progress.Label>Syncing</Progress.Label>
        <Progress.Circle>
          <Progress.CircleTrack />
          <Progress.CircleRange />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
      <div style={{ display: "flex", gap: "0.5rem", "flex-wrap": "wrap" }}>
        <button
          type="button"
          class="lu-button"
          onClick={() => done.set(((done() ?? 0) + 20) % 120)}
        >
          Advance
        </button>
        <button type="button" class="lu-button" onClick={() => done.set(null)}>
          Indeterminate
        </button>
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
The optional `@lumiose/ui/progress.css` entry includes the styles circular Progress needs.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-progress` on `Root` for a linear bar (the label and the value
on a row above a 10px bar, its edge in `--lu-input` and its value in `--lu-primary`, 21:1 against
the empty part), or `lu-progress-circle` for a 64px (`4rem`) circular ring (`--lu-border` track,
`--lu-primary` arc, and centered tabular-numeral `Value`). Indeterminate, the linear segment slides
and the circular arc rotates; both stand still where motion is reduced. In `forced-colors: active`,
the circular track uses `GrayText` and the arc uses `Highlight`.

**With your own CSS**, style the linear bar with `appearance: none` and its pseudo-elements:
`::-webkit-progress-bar`, `::-webkit-progress-value`, `::-moz-progress-bar`, and
`progress:indeterminate`. Or draw your own indicator from `--lu-value` on `Root`. For circular
progress, use the structural CSS in `@layer lu.core`, set
`--lu-size` and `--lu-thickness`, and style `[data-circle]`, `[data-circle-track]`,
`[data-circle-range]`, and `[data-indeterminate]`.

## Keyboard and focus

A progress indicator is not interactive: it takes no focus and no keys.

## Without JavaScript

Fully: the server renders the `<progress>` (and, for circular progress, the SVG ring) with its
value, the label and the text. It changes when the component renders again (in an island, from a
signal).

Right to left, the native linear bar fills from the right, its indeterminate segment slides
leftward, and the circular arc fills and spins counter-clockwise from 12 o'clock.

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

Every other prop passes through to the `<div>`: `id`, `class`, `style`.

### Progress.Label, Progress.Track and Progress.Value

`Label` takes `<label>` props, its `id` among them; the `Track` (or the hidden `<progress>` inside
`Circle`) keeps its own `id`, which the `Label` before it points at (see [Ids](README.md#ids)).
`Track` takes `<progress>` props (`aria-label` when there is no `Label`). `Value` takes `<span>`
props, and its `children` may be a function `(formattedValue, value) => JSX.Element` that writes
the value your way. When `Value` is nested inside `Circle`, it automatically sets
`aria-hidden="true"` so assistive technology reads only the native `<progress>` and does not
announce the value twice.

### Progress.Circle, Progress.CircleTrack and Progress.CircleRange

`Circle` takes `<div>` props and forwards `aria-label`, `aria-labelledby`, and `aria-describedby`
to its visually-hidden native `<progress>` (use `aria-label` when there is no `Label`).
`CircleTrack` and `CircleRange` take SVG `<circle>` props (such as `stroke-linecap` or
`stroke-dasharray`) and must be rendered inside `Circle`. Size the ring through `--lu-size`
(default `3rem`, `4rem` in `.lu-progress-circle`) and `--lu-thickness` (default `0.25rem`).

**Differences from Base UI's Progress.** The linear `<progress>` element is the track and the
indicator: there is no `Progress.Indicator` (style the element's value pseudo-elements, or use
`--lu-value`). Root has no `role`; the native `<progress>` has it.
