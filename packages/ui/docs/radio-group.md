# Radio Group

> Use a radio group to choose one option from a list. A legend names the group.

## Examples

```sh
npx lumiose ui add radio-group
```

```tsx check
import { Fieldset } from "#/components/ui/fieldset.tsx";
import { Radio, RadioGroup } from "#/components/ui/radio-group.tsx";
import { signal } from "lumiose";

export function ShippingChoice() {
  const speed = signal("standard");
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "13rem" }}>
      <RadioGroup name="shipping" bind:value={speed}>
        <Fieldset.Legend>Shipping</Fieldset.Legend>
        <label>
          <Radio.Root value="standard" /> Standard
        </label>
        <label>
          <Radio.Root value="express" /> Express
        </label>
        <label>
          <Radio.Root value="drone" disabled /> Drone (soon)
        </label>
      </RadioGroup>
      <p>Arrives {speed() === "express" ? "tomorrow" : "in three days"}.</p>
    </div>
  );
}
```

## Anatomy

```tsx
<RadioGroup>
  <Fieldset.Legend />
  <Radio.Root />
</RadioGroup>
```

| Part         | Renders                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------- |
| `RadioGroup` | `<fieldset role="radiogroup">`; a `Fieldset.Legend` first inside names it.               |
| `Radio.Root` | `<input type="radio">` with the group's `name`, checked when its `value` is the group's. |

Put each radio in a `<label>` (or name it with `aria-label`).

## Headless

```ts
import { Radio, RadioGroup, Fieldset } from "@lumiose/ui"; // or "@lumiose/ui/radio-group" and "@lumiose/ui/fieldset"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Radio Group needs no structural rules.

Style `[role="radiogroup"]`, `[aria-invalid="true"]` and each radio's `:checked`,
`:disabled` and `:focus-visible` states.

The [theme](themed-components.md#import-uicss) uses `lu-fieldset` on the group and `lu-radio` on each radio. A thick
`--lu-selection` ring marks the checked 18px circle. A focus ring surrounds the 24px target.

## Keyboard and focus

Tab enters from either direction on the checked radio or the first enabled one, then leaves.
Space selects. Enter leaves the selection unchanged. Down and Right select the next enabled
radio, Up and Left the previous one. Arrows wrap and Left and Right swap in RTL.
Read-only radios move focus without changing selection.

## Without JavaScript, and the client script

Native radios support one tab stop, arrows, `required`, submission and reset.
The [shared script](checkbox.md#without-javascript-and-the-client-script) adds `readOnly`
and consistent arrows. Without it, WebKit stops at the ends and keeps Left and Right in RTL.

> **Script:** 1.09 kB Brotli.

> **Browser support:** Native radios and `role="radiogroup"` on a fieldset: every supported browser.

## Related

- [Checkbox Group](checkbox-group.md): several values.
- [Select](select.md): one value from a longer list.
- [Field](field.md): a description and errors for the group.
- [Fieldset](fieldset.md): the legend.

## API

### RadioGroup

| Prop            | Type                      | Default         |                                                                                 |
| --------------- | ------------------------- | --------------- | ------------------------------------------------------------------------------- |
| `value`         | `string`                  |                 | Checks the radio with this value when it changes. Pair it with `onValueChange`. |
| `defaultValue`  | `string`                  |                 | The radio checked at first; none when left out.                                 |
| `onValueChange` | `(value: string) => void` |                 | Called with the value of the radio the user checks.                             |
| `bind:value`    | `Signal<string>`          |                 | Stands in for `value` and `onValueChange`.                                      |
| `name`          | `string`                  | a generated one | The name the radios share and submit under (a Field's `name` inside a Field).   |
| `required`      | `boolean`                 | `false`         | A radio must be checked to submit the form (`aria-required` on the group).      |
| `readOnly`      | `boolean`                 | `false`         | The radios cannot be checked, but stay focusable and are submitted.             |
| `disabled`      | `boolean`                 | `false`         | Disables every radio (a disabled fieldset).                                     |

Every other `<fieldset>` prop passes through. Inside a Field, the group takes the field's
`aria-describedby` and `aria-invalid`, and its radios the field's name.

### Radio.Root

| Prop       | Type      | Default |                                                         |
| ---------- | --------- | ------- | ------------------------------------------------------- |
| `value`    | `string`  |         | Required: the value the group takes when it is checked. |
| `disabled` | `boolean` | `false` | It cannot be checked; the arrow keys skip it.           |

Every other native prop passes through (`id`, `class`, `aria-*`).

**Differences from Base UI's RadioGroup and Radio.** The radios are native inputs in a fieldset, so
there is no `Radio.Indicator` (style `:checked` with `appearance: none`) and no `nativeButton` or
`inputRef`.
