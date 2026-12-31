# Checkbox

> A native `<input type="checkbox">`, after Base UI's Checkbox: Space and a label click toggle it, the form submits its value when checked, reset and `required` work, in server HTML and without JavaScript. `indeterminate`, `readOnly`, the parent checkbox of a [Checkbox Group](checkbox-group.md) and `bind:checked` come on top, with a script shared with Radio Group and Switch.

## Examples

In an island, bound to a signal:

```tsx check
import { Checkbox } from "@lumiose/ui";
import { signal } from "lumiose";

export function NewsletterOptIn() {
  const subscribed = signal(false);
  return (
    <p>
      <label>
        <Checkbox.Root name="newsletter" bind:checked={subscribed} class="lu-checkbox" /> Send me
        the newsletter
      </label>{" "}
      {subscribed() ? "Thanks!" : ""}
    </p>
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
[Per-component entries](installation.md#import-the-stylesheets) are optional.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-checkbox` on `Root`: an 18px box drawn by `::before` inside a
24px target, a ✓ when checked and a dash when indeterminate (a symbol, not only a colour), the
box filled with the primary colour for both, a focus ring around the target, an edge twice as thick
with `aria-invalid="true"`.

**With your own CSS**, style the input and its state: `:checked`, `:indeterminate` (and
`[data-indeterminate]` before the script runs), `:disabled`, `:focus-visible`,
`[aria-readonly="true"]`, `[aria-invalid="true"]`.

```css
.checkbox {
  appearance: none;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  border: 1px solid #85858e;
  border-radius: 0.25rem;
}
.checkbox:checked {
  background: #2563eb;
}
.checkbox:checked::before {
  content: "✓" / "";
  color: #fff;
}
```

Checkbox ships no stylesheet: it needs none to work.

## Keyboard and focus

| Key   | Does                                                   |
| ----- | ------------------------------------------------------ |
| Space | Toggles it (not when read-only).                       |
| Tab   | Moves to the next control: a checkbox is one tab stop. |

Enter does not toggle it. A click on its label toggles it too.

## Without JavaScript, and the client script

A native checkbox: toggling, submission, `required`, reset and `disabled` (its own or a fieldset's)
work with no script.

A page that renders a Checkbox, Checkbox Group, Radio Group or Switch loads one
script once, without the Lumiose runtime; an island loads the same module. It turns server HTML's
`data-indeterminate` into the `indeterminate` property (which has no attribute), makes read-only
inputs ignore clicks, Space and the label, runs the parent checkbox of a group and a [Radio
Group](radio-group.md)'s arrow keys, and adds an
unchecked box's `uncheckedValue` (`data-unchecked-value`) to its form's data (the `formdata`
event, so it comes after the form's other values; a disabled box submits nothing). Without it, an
indeterminate box shows unchecked (the theme still draws it mixed), a read-only one toggles, and
an unchecked one submits nothing: treat a missing value as unchecked on the server too.

> **Script:** 1.09 kB Brotli.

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
default theme does). There is no `nativeButton` or `inputRef`. `uncheckedValue` needs the client
script: without it an unchecked box submits nothing, as a native one does.
