# Fieldset

> Use a fieldset to give related controls a shared caption or disable them together.

## Examples

```sh
npx lumiose ui add fieldset
```

Add the fields with `npx lumiose ui add field`.

```tsx check
import { Field } from "#/components/ui/field.tsx";
import { Fieldset } from "#/components/ui/fieldset.tsx";

export function AddressFields() {
  return (
    <Fieldset.Root>
      <Fieldset.Legend>Shipping address</Fieldset.Legend>
      <Field.Root name="street">
        <Field.Label>Street</Field.Label>
        <Field.Control autocomplete="street-address" />
      </Field.Root>
      <Field.Root name="city">
        <Field.Label>City</Field.Label>
        <Field.Control autocomplete="address-level2" />
      </Field.Root>
    </Fieldset.Root>
  );
}
```

## Anatomy

```tsx
<Fieldset.Root>
  <Fieldset.Legend />
</Fieldset.Root>
```

| Part     | Renders                                             |
| -------- | --------------------------------------------------- |
| `Root`   | `<fieldset>`, a group (`role="group"`).             |
| `Legend` | `<legend>`, which names the group; the first child. |

## Headless

```ts
import { Fieldset } from "@lumiose/ui"; // or "@lumiose/ui/fieldset"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Fieldset needs no structural rules.

Style `fieldset`, `legend`, `fieldset:disabled` and `:disabled` on its controls.
The minimum width defaults to the content width. Use `min-inline-size: 0` to let it shrink.

The [theme](themed-components.md#import-uicss) uses `lu-fieldset` on `Root` to stack fields below a semibold legend
with no border or padding.

## Keyboard and focus

The fieldset itself takes no focus. Screen readers announce the legend on entry.
Disabled controls leave the tab order. Other controls keep their own keys.

## Without JavaScript

The browser handles the group, its name, and `disabled` without a script.

> **Browser support:** `<fieldset>`, `<legend>` and `fieldset[disabled]`: every browser.

## Related

- [Field](field.md): the fields inside.
- [Checkbox Group](checkbox-group.md) and [Radio Group](radio-group.md): groups of choices, named
  by a `Fieldset.Legend`.
- [Form](form.md).

## API

### Fieldset.Root

| Prop       | Type      | Default |                                                                               |
| ---------- | --------- | ------- | ----------------------------------------------------------------------------- |
| `disabled` | `boolean` | `false` | Disables every control inside, except those in its legend; none is submitted. |

Every other `<fieldset>` prop (`form`, `name`, `class`, `aria-*`) passes through.

### Fieldset.Legend

The `<legend>`'s props pass through. Put it first in the fieldset, or first in a
[CheckboxGroup](checkbox-group.md) or [RadioGroup](radio-group.md), which render a fieldset too.

**Differences from Base UI's Fieldset.** `Legend` is a native `<legend>` (Base UI renders a
`<div>` labelling the fieldset), so the group is named without ARIA.
