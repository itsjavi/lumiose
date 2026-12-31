# Date Field

> A visible, keyboard-typeable native `<input type="date">`, `"datetime-local"`, `"time"`, `"month"`, or `"week"` paired with a progressive picker trigger button inside one outer frame (matching [Password Field](password-field.md) geometry). Without JavaScript it renders the standard native input with its browser picker indicator while keeping the custom trigger hidden. A lightweight client script focuses the input and calls `input.showPicker()`, and keeps `data-type`, `data-disabled`, `data-readonly`, `data-invalid`, and localized trigger labels in sync.

## Examples

### Date, date-time, and time fields

Three temporal types inside [Field](field.md) wrappers with consistent single-frame triggers:

```tsx check
import { DateField, Field } from "@lumiose/ui";

export function ScheduleDateFields() {
  return (
    <div
      style={{
        display: "grid",
        gap: "0.75rem",
        "inline-size": "18rem",
        "max-inline-size": "100%",
      }}
    >
      <Field.Root name="date" class="lu-field">
        <Field.Label>Date</Field.Label>
        <DateField.Root type="date" class="lu-date-field">
          <DateField.Input defaultValue="2026-05-01" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="startsAt" class="lu-field">
        <Field.Label>Date and time</Field.Label>
        <DateField.Root type="datetime-local" class="lu-date-field">
          <DateField.Input defaultValue="2026-05-01T09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="time" class="lu-field">
        <Field.Label>Time</Field.Label>
        <DateField.Root type="time" class="lu-date-field">
          <DateField.Input defaultValue="09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
    </div>
  );
}
```

### Bound value in an island

Sync a date field with a signal using `bind:value`:

```tsx check
import { DateField, Field } from "@lumiose/ui";
import { signal } from "lumiose";

export function BoundDateField() {
  const deadline = signal("2026-06-15");
  return (
    <div
      style={{
        display: "grid",
        gap: "0.5rem",
        "inline-size": "18rem",
        "max-inline-size": "100%",
      }}
    >
      <Field.Root name="deadline" class="lu-field">
        <Field.Label>Release date</Field.Label>
        <DateField.Root min="2026-01-01" max="2026-12-31" class="lu-date-field">
          <DateField.Input bind:value={deadline} />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <p style={{ margin: 0, "font-size": "0.8125rem" }}>Selected: {deadline() || "None"}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<DateField.Root type="date">
  <DateField.Input />
  <DateField.Trigger />
</DateField.Root>
```

| Part      | Renders                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------- |
| `Root`    | `<lu-date-field>`, carrying `data-type`, `data-disabled`, `data-readonly`, and `data-invalid`.          |
| `Input`   | Native `<input type="date" \| "datetime-local" \| "time" \| "month" \| "week">`, wired to `Field.Root`. |
| `Trigger` | `<button type="button" data-action="picker" aria-controls="…">` with a localized default `aria-label`.  |

Name the field with a [Field](field.md) (`Field.Label`), a `<label for>` the Root's `id`, or an
`aria-label` on `DateField.Input`.

## Headless

```ts
import { DateField } from "@lumiose/ui"; // or "@lumiose/ui/date-field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/date-field.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-date-field` on `Root`: one `1px solid var(--lu-input)` frame
with no nested border or focus ring on the input. Focusing the input thickens the outer frame to
`2px` (`outline-offset: -1px`); focusing the trigger rings only the button. An empty trigger draws
`--lu-icon-calendar` by default and `--lu-icon-clock` when `data-type="time"`, painted on
`currentColor` with `forced-color-adjust: none` in `forced-colors: active`. Invalid state draws a
`2px` frame (`2px solid Highlight` in forced colors); disabled state shifts the surface to
`--lu-muted` with a dashed border in forced colors.

**With your own CSS**, give `Root` a `class` and style it through its state attributes:

- `[data-type="date" | "datetime-local" | "time" | "month" | "week"]`
- `[data-invalid]`, `[data-disabled]`, `[data-readonly]`
- `button[data-action="picker"]`
- `--lu-icon-calendar` and `--lu-icon-clock` to override the default theme masks

`@lumiose/ui/date-field.css` sits in `@layer lu.core`: it lays out the input and trigger in a flex
row, keeps the input shrinkable (`min-inline-size: 0`), hides the trigger until `Root`
is `:defined`, and hides `::-webkit-calendar-picker-indicator` once defined when a custom trigger is
present. Firefox draws its own picker button inside the input, a labelled tab stop that opens the
same picker, and no CSS hides it, so there the stylesheet hides the trigger instead. Safari on
macOS draws no picker icon in the input, so it shows only the trigger.

## Keyboard and focus

The native `<input>` stays visible and directly keyboard-typeable (no hidden shadow-DOM tab traps).
Users can type dates directly into the native segments or tab to `DateField.Trigger` and press
Enter or Space to open the browser picker. The trigger moves focus to the input first, as the
browser's own indicator does, so the picker closes when focus leaves the field (Safari closes it
only then) and focus is on the field when it closes. Safari grants no user activation to a click
that closes an open picker, and so refuses `showPicker()` for it: there the trigger clicks the input
instead, which opens the picker as a click on the field does. In Firefox, the browser's own picker
button inside the input takes the trigger's place. When `DateField.Root` is `disabled` or
`readOnly`, the trigger button is disabled and skipped in the tab order.

## Without JavaScript

Without JavaScript, `Root` renders the plain native `<input>` with the browser's own
picker indicator, validation, and form submission. The custom trigger stays hidden until the
script runs. The default theme places Chromium's native picker icon in the space reserved for
the trigger, so the input keeps its width. Firefox keeps its own picker button throughout.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-date-field).

> **Browser support:**
>
> - **`input.showPicker()`**: Chrome and Edge 99, Firefox 101, Safari 16. Where it is blocked or
>   missing, the trigger only focuses the input. Safari on macOS has no time picker: there the
>   trigger of a `type="time"` field focuses its first segment, for typing or the arrow keys.
> - **`:has()`**: Chrome and Edge 105, Firefox 121, Safari 15.4.
> - **The trigger** shows in Chrome, Edge and Safari. Chrome and Edge hide their own indicator
>   (`::-webkit-calendar-picker-indicator`) in its favour; Safari on macOS draws none. Firefox keeps
>   its own picker button instead.
> - **Custom elements and `MutationObserver`**: every supported browser.

## Related

- [Password Field](password-field.md): single-frame native password input with a reveal toggle.
- [Input Group](input-group.md): single-frame composition for generic leading/trailing addons.
- [Input](input.md): bare native `<input>` wired to `Field` and `Form`.
- [Field](field.md): label, description, and validation errors around a `DateField`.
- [Form](form.md): error routing and value refill after failed submissions.

## API

### DateField.Root

| Prop       | Type                                                        | Default  |                                                                          |
| ---------- | ----------------------------------------------------------- | -------- | ------------------------------------------------------------------------ |
| `type`     | `"date" \| "datetime-local" \| "time" \| "month" \| "week"` | `"date"` | Native temporal input type; exposed as `data-type` on `<lu-date-field>`. |
| `name`     | `string`                                                    |          | Submitted field name. Overrides a surrounding `Field.Root`.              |
| `form`     | `string`                                                    |          | Id of an external `<form>` when the field sits outside it.               |
| `id`       | `string`                                                    |          | Input `id` for `<label for>`. Default: generated, or the Field's.        |
| `required` | `boolean`                                                   | `false`  | Marks the input required for native constraint validation.               |
| `disabled` | `boolean`                                                   | `false`  | Disables both the input and the picker trigger button.                   |
| `readOnly` | `boolean`                                                   | `false`  | Keeps the value readable and submittable while disabling edits/picker.   |
| `min`      | `string`                                                    |          | Earliest allowed value in the input type's native ISO format.            |
| `max`      | `string`                                                    |          | Latest allowed value in the input type's native ISO format.              |
| `step`     | `number \| string`                                          |          | Native step interval (seconds, days, or `"any"`).                        |
| `lang`     | `string`                                                    | page     | BCP 47 tag. Picker button labels use the page's language by default.     |

### DateField.Input

| Prop            | Type                      | Default |                                                                 |
| --------------- | ------------------------- | ------- | --------------------------------------------------------------- |
| `value`         | `string`                  |         | Controls the ISO value string when paired with `onValueChange`. |
| `defaultValue`  | `string`                  |         | Initial value when uncontrolled; restored on form reset.        |
| `onValueChange` | `(value: string) => void` |         | Called on every `input` edit (and on form reset if changed).    |
| `bind:value`    | `Signal<string>`          |         | Stands in for `value` and `onValueChange`.                      |

Every native `<input>` prop passes through except `type`, `value`, `id`, `name`, `form`,
`required`, `readonly`, `min`, `max`, and `step` (managed by `Root`). Inside a [Form](form.md),
`DateField.Input` refills from `Form`'s `values` after a failed submission.

### DateField.Trigger

Every native `<button>` prop passes through. Its default `aria-label` comes from `lang` and `type`
(`"Choose date"`, `"Choose date and time"`, or `"Choose time"`), and can be overridden with
`aria-label` or `aria-labelledby`. Leave children empty to draw `--lu-icon-calendar` (or
`--lu-icon-clock` for `type="time"`) in the default theme, or pass children to replace the icon.
