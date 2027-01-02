# Date Field

> Use a date field to type a date or time or choose one from the browser’s picker. It also supports months and weeks.

## Examples

```sh
npx lumiose ui add date-field
```

Add the label with `npx lumiose ui add field`.

```tsx check
import { DateField } from "#/components/ui/date-field.tsx";
import { Field } from "#/components/ui/field.tsx";

export function ScheduleDateFields() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="date">
        <Field.Label>Date</Field.Label>
        <DateField.Root type="date">
          <DateField.Input defaultValue="2026-05-01" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="startsAt">
        <Field.Label>Date and time</Field.Label>
        <DateField.Root type="datetime-local">
          <DateField.Input defaultValue="2026-05-01T09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
      <Field.Root name="time">
        <Field.Label>Time</Field.Label>
        <DateField.Root type="time">
          <DateField.Input defaultValue="09:30" />
          <DateField.Trigger />
        </DateField.Root>
      </Field.Root>
    </div>
  );
}
```

### Limit the release date to one year

```tsx check
import { DateField } from "#/components/ui/date-field.tsx";
import { Field } from "#/components/ui/field.tsx";
import { signal } from "lumiose";

export function BoundDateField() {
  const deadline = signal("2026-06-15");
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="deadline">
        <Field.Label>Release date</Field.Label>
        <DateField.Root min="2026-01-01" max="2026-12-31">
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
The optional `@lumiose/ui/date-field.css` entry in `lu.core` lays out a flex row,
keeps the input shrinkable (`min-inline-size: 0`) and hides the trigger until `:defined`.
Where supported it then hides `::-webkit-calendar-picker-indicator` if a trigger is present.

Style `[data-type]`, `[data-invalid]`, `[data-disabled]`, `[data-readonly]` and
`button[data-action="picker"]`. Empty triggers use `--lu-icon-calendar` or, for
`data-type="time"`, `--lu-icon-clock`. Masks use `currentColor` with
`forced-color-adjust: none` in forced colours.

The [theme](themed-components.md#import-uicss) uses `lu-date-field` on `Root` for one `1px solid var(--lu-input)` frame
like [Password Field](password-field.md). The frame uses `:has(> input:focus)` to thicken it to 2px
(`outline-offset: -1px`). Trigger focus rings only the button. Invalid fields have a
2px edge and disabled fields use `--lu-muted`. Forced colours use `2px solid Highlight`
for errors and dashed borders for disabled fields.

## Keyboard and focus

Type in the native segments or Tab to the trigger and press Enter or Space.
The [trigger](how-it-works.md#lu-date-field) focuses the input first. Focus returns
there when the picker closes. Leaving the field closes it, the only way in Safari.
Disabled and read-only fields skip the trigger.

## Without JavaScript

The input keeps its native picker indicator, validation, and form submission. The custom trigger stays hidden.
The theme reserves its space for Chromium's native icon so the input keeps its width.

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

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
