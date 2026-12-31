# Checkbox Group

> Use a checkbox group to let people select several values under one name. A parent checkbox can select them all.

## Examples

```sh
npx lumiose ui add checkbox-group
```

```tsx check
import { Checkbox } from "#/components/ui/checkbox.tsx";
import { CheckboxGroup } from "#/components/ui/checkbox-group.tsx";
import { Fieldset } from "#/components/ui/fieldset.tsx";

const TOPPINGS = ["Cheese", "Olives", "Peppers"];

export function ToppingsGroup() {
  return (
    <CheckboxGroup name="toppings" defaultValue={["Cheese"]} allValues={TOPPINGS}>
      <Fieldset.Legend>Toppings</Fieldset.Legend>
      <label>
        <Checkbox.Root parent /> All toppings
      </label>
      {TOPPINGS.map((topping) => (
        <label>
          <Checkbox.Root value={topping} /> {topping}
        </label>
      ))}
    </CheckboxGroup>
  );
}
```

## Anatomy

```tsx
<CheckboxGroup>
  <Fieldset.Legend />
  <Checkbox.Root parent />
  <Checkbox.Root />
</CheckboxGroup>
```

| Part            | Renders                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| `CheckboxGroup` | `<fieldset>` around the checkboxes; a `Fieldset.Legend` first inside names it.      |
| `Checkbox.Root` | A [Checkbox](checkbox.md) of the group, checked when its `value` is in the group's. |

## Headless

```ts
import { CheckboxGroup, Checkbox, Fieldset } from "@lumiose/ui"; // or "@lumiose/ui/checkbox-group", "@lumiose/ui/checkbox" and "@lumiose/ui/fieldset"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Checkbox Group needs no structural rules.

The [theme](themed-components.md#import-uicss) uses `lu-fieldset` on the group and `lu-checkbox` on each
[checkbox](checkbox.md#headless). Target the parent with `[data-parent]`.

## Keyboard and focus

Tab stops on each enabled checkbox. Space toggles it. The parent cycles from a partial
selection to all, then none, then the last manual selection, as in Base UI. Disabled boxes
keep their state but count towards the parent's checked, mixed or unchecked state.
Supply `allValues` to get that state on the server.

The parent's `aria-controls` lists the checkbox ids. Each defaults to `<id>-<value>`
using the group's id and the checkbox value.

## Without JavaScript, and the client script

Native checkboxes toggle, submit each checked value under the group name and reset.
The parent shows its initial state and never submits. It checks nothing until the
[shared script](checkbox.md#without-javascript-and-the-client-script) runs.

> **Script:** 1.09 kB Brotli.

> **Browser support:** Every supported browser.

## Related

- [Checkbox](checkbox.md): the checkboxes, `indeterminate` and `readOnly`.
- [Fieldset](fieldset.md): the legend.
- [Radio Group](radio-group.md): one value out of several.

## API

### CheckboxGroup

| Prop            | Type                        | Default |                                                                                        |
| --------------- | --------------------------- | ------- | -------------------------------------------------------------------------------------- |
| `value`         | `string[]`                  |         | Checks the checkboxes with these values when it changes. Pair it with `onValueChange`. |
| `defaultValue`  | `string[]`                  | `[]`    | The values checked at first.                                                           |
| `onValueChange` | `(value: string[]) => void` |         | Called with the checked values after the user checks or unchecks one.                  |
| `bind:value`    | `Signal<string[]>`          |         | Stands in for `value` and `onValueChange`.                                             |
| `allValues`     | `string[]`                  |         | Every checkbox's value: the parent checkbox's state in server HTML.                    |
| `name`          | `string`                    |         | The name the checkboxes submit under, unless they have their own.                      |
| `disabled`      | `boolean`                   | `false` | Disables every checkbox (a disabled fieldset).                                         |

Every other `<fieldset>` prop passes through.

**Differences from Base UI's CheckboxGroup.** A native fieldset supplies the legend and
`disabled`. The group adds a shared `name`. The script reads the DOM so `parent` works
without controlling the group. Neither library offers group `required`. HTML has no
“at least one” constraint. To avoid a script-only, untranslated error, check in the form
action and return a message with `fail()`. It renders even without JavaScript.
