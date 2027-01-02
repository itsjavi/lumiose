# Checkbox

> Use a checkbox to confirm a choice or opt in. A form submits its value when checked.

## Examples

```sh
npx lumiose ui add checkbox
```

Add `label` with `npx lumiose ui add label` to space the text beside the box.

```tsx check
import { Checkbox } from "#/components/ui/checkbox.tsx";
import { Label } from "#/components/ui/label.tsx";
import { signal } from "lumiose";

export function NewsletterOptIn() {
  const subscribed = signal(false);
  return (
    <div>
      <Label>
        <Checkbox.Root name="newsletter" bind:checked={subscribed} />
        Send me the newsletter
      </Label>
      <p>{subscribed() ? "Subscribed." : "Unsubscribed."}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<label>
  <Checkbox.Root /> Label
</label>
```

| Part   | Renders                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------- |
| `Root` | `<input type="checkbox">`; `data-indeterminate` in server HTML while indeterminate, `aria-readonly` if read-only. |

Name it with a wrapping `<label>`, a `<label for>`, a `Field.Label`, or `aria-label`.

## Headless

```ts
import { Checkbox } from "@lumiose/ui"; // or "@lumiose/ui/checkbox"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Checkbox needs no structural rules.

Style `:checked`, `:indeterminate`, `[data-indeterminate]` before the script runs, `:disabled`,
`:focus-visible`, `[aria-readonly="true"]` and `[aria-invalid="true"]`.

The [theme](themed-components.md#import-uicss) uses `lu-checkbox` on `Root`. Inside a 24px focus ring, `::before` draws an 18px
box. A check or dash in `--lu-selection-foreground` on `--lu-selection` marks checked or
mixed. Invalid boxes have a double-thick `--lu-invalid` edge.

## Keyboard and focus

Tab stops once. Space or a label click toggles the box unless read-only. Enter leaves it unchanged.

## Without JavaScript, and the client script

Native toggling, submission, `required`, reset and `disabled` (including a fieldset's) work.
A mixed box looks unchecked outside the theme and a read-only one toggles.
Treat missing values as unchecked on the server.

Checkbox, Checkbox Group, Radio Group and Switch share one script per page, including in
islands, without the Lumiose runtime. It sets the attribute-less `indeterminate` property,
blocks read-only changes and handles parent boxes and radio arrows. On `formdata` it appends
`data-unchecked-value` for unchecked boxes after other values. Disabled boxes submit nothing.

> **Script:** 1.31 kB Brotli.

> **Browser support:** Native checkboxes, `:indeterminate` and `appearance: none` with `::before`: every supported
> browser.

## Related

- [Checkbox Group](checkbox-group.md): several checkboxes with one value and a parent checkbox.
- [Switch](switch.md): on and off for a setting that applies at once.
- [Field](field.md): a label, a description and errors for a checkbox.

## API

### Checkbox.Root

| Prop              | Type                         | Default |                                                                                                                         |
| ----------------- | ---------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `checked`         | `boolean`                    |         | Checks or unchecks it when it changes. Pair it with `onCheckedChange`.                                                  |
| `defaultChecked`  | `boolean`                    | `false` | Whether it starts checked; a form reset goes back to it.                                                                |
| `onCheckedChange` | `(checked: boolean) => void` |         | Called after the user checks or unchecks it.                                                                            |
| `bind:checked`    | `Signal<boolean>`            |         | Stands in for `checked` and `onCheckedChange`.                                                                          |
| `indeterminate`   | `boolean`                    | `false` | Neither checked nor unchecked (mixed for assistive technology) until the user toggles it, and again after a form reset. |
| `value`           | `string`                     | `"on"`  | What it submits when checked, and its identity in a Checkbox Group.                                                     |
| `parent`          | `boolean`                    | `false` | The "select all" checkbox of a Checkbox Group: it checks them all and follows them. Never submitted.                    |
| `readOnly`        | `boolean`                    | `false` | It cannot be toggled, but stays focusable and is submitted.                                                             |
| `uncheckedValue`  | `string`                     |         | What it submits when unchecked (by the script); by default an unchecked box submits nothing.                            |

Every other native prop passes through: `name`, `required`, `disabled`, `form`, `id`, `class`,
`aria-*`, events: an `on:change` you pass runs before `onCheckedChange`, on the same event. Inside
a [Field](field.md) it takes the field's `name`, `aria-describedby` and `aria-invalid`. The label
points at the checkbox's own `id` or the one Field generates. Inside a Checkbox Group the checkbox
takes its `checked` state and `name` from the group.

**Differences from Base UI's Checkbox.** The box is the native input, so there is no
`Checkbox.Indicator`: draw the box and its mark with `appearance: none` and `::before` (as the
default theme does). There is no `nativeButton` or `inputRef`.
