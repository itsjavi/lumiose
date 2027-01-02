# Color Field

> Use a colour swatch to open the system colour picker. Offer presets or pair it with an editable hex code.

## Examples

```sh
npx lumiose ui add color-field
```

Add the label with `npx lumiose ui add field`.

```tsx check
import { ColorField } from "#/components/ui/color-field.tsx";
import { Field } from "#/components/ui/field.tsx";
import { signal } from "lumiose";

const BRAND_PRESETS = ["#000000", "#2563eb", "#16a34a", "#f5a300", "#dc2626"];

export function AccentColorField() {
  const accent = signal("#2563eb");
  return (
    <div style={{ "inline-size": "14rem", "max-inline-size": "100%" }}>
      <Field.Root name="accent">
        <Field.Label>Accent color</Field.Label>
        <ColorField.Root bind:value={accent} presets={BRAND_PRESETS}>
          <ColorField.Trigger>
            <ColorField.Swatch />
            <ColorField.Value />
          </ColorField.Trigger>
        </ColorField.Root>
      </Field.Root>
    </div>
  );
}
```

### Add transparency and Display P3

Leave `Trigger` empty for a square swatch. The second field requests alpha and a wider gamut.

```tsx check
import { ColorField } from "#/components/ui/color-field.tsx";

export function SwatchVariants() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.75rem", "align-items": "center" }}>
      <ColorField.Root name="surface" defaultValue="#f5a300" aria-label="Surface color">
        <ColorField.Trigger />
      </ColorField.Root>
      <ColorField.Root
        name="overlay"
        defaultValue="#2563eb"
        alpha
        colorspace="display-p3"
        aria-label="Overlay color"
      >
        <ColorField.Trigger>
          <ColorField.Swatch />
          <ColorField.Value />
        </ColorField.Trigger>
      </ColorField.Root>
    </div>
  );
}
```

### Type a hex code

Add `npx lumiose ui add input input-group label`. Keep a separate draft so typing
a partial code leaves the swatch at the last valid colour.

```tsx check
import { ColorField } from "#/components/ui/color-field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";
import { InputGroup } from "#/components/ui/input-group.tsx";
import { signal } from "lumiose";

const HEX = /^#[0-9a-f]{6}$/i;

export function HexColorInputGroup() {
  const color = signal("#2563eb");
  const draft = signal("#2563eb");

  const onPick = (next: string) => {
    color.set(next);
    draft.set(next);
  };
  const onType = (next: string) => {
    draft.set(next);
    if (HEX.test(next)) color.set(next.toLowerCase());
  };

  return (
    <div
      style={{
        display: "grid",
        gap: "0.375rem",
        "inline-size": "14rem",
        "max-inline-size": "100%",
      }}
    >
      <Label for="brand-color-hex">Brand color</Label>
      <InputGroup.Root>
        <InputGroup.Addon align="inline-start">
          <ColorField.Root value={color()} onValueChange={onPick} aria-label="Pick brand color">
            <ColorField.Trigger />
          </ColorField.Root>
        </InputGroup.Addon>
        <Input
          id="brand-color-hex"
          name="brandColor"
          value={draft()}
          onValueChange={onType}
          placeholder="#2563eb"
          spellcheck={false}
        />
      </InputGroup.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<ColorField.Root>
  <ColorField.Trigger>
    <ColorField.Swatch />
    <ColorField.Value />
  </ColorField.Trigger>
</ColorField.Root>
```

| Part      | Renders                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `Root`    | `<lu-color-field>`, setting `--lu-color` and carrying `data-disabled`, `data-invalid`, and `data-alpha`.         |
| `Trigger` | `<span data-trigger="">` holding the real `<input type="color">` and its visual swatch (defaulting to `Swatch`). |
| `Swatch`  | `<span aria-hidden="true" data-swatch="" />`, painted with `var(--lu-color)`.                                    |
| `Value`   | `<output aria-live="off" data-value="">` displaying the current color string (not a live region).                |

Use `Field.Label`, a label pointing at the root id or `aria-label` / `aria-labelledby`
on `Root` or `Trigger`. The fallback is “Choose color” in the language of `lang`.
Inside Field it uses `title` on the server so a later label can still name the input.

## Headless

```ts
import { ColorField } from "@lumiose/ui"; // or "@lumiose/ui/color-field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/color-field.css` entry positions `[data-trigger]` in `lu.core`.
The swatch appears at `:defined`. Style `[data-swatch]`, `[data-value]`, `[data-disabled]`, `[data-invalid]` and `[data-alpha]`.

The [theme](themed-components.md#import-uicss) uses `lu-color-field` on `Root` for a 2.25rem (36px) trigger with a
`1px solid var(--lu-input)` edge. The 1.5rem swatch uses `--lu-color` and an inner
hairline to distinguish black and white in either theme. `Value` adds monospace
tabular digits in a pill.

`[data-trigger]:has(> input:focus-visible)` draws one 2px ring offset by 2px.
Inside `.lu-input-group > [data-align]` the `.lu-color-field` trigger is borderless with a 1.75rem
(28px) target and inward ring. Forced colours use `ButtonText` and `Highlight` for
border and focus. Only the swatch has `forced-color-adjust: none`.

## Keyboard and focus

The native input is the only tab stop. Space or Enter opens the picker.
WebKit can skip colour inputs even with `tabindex`, unlike buttons and selects.
Provide a [hex input](#type-a-hex-code) for keyboard access there.

## Without JavaScript

The visible input replaces the decorative swatch at the same size until
[upgrade](how-it-works.md#lu-color-field). The input supports picking a color, `<datalist>` presets,
submission and reset. `Value` keeps the server text. A colour always has a value, initially
`#000000`, so `required` cannot detect an explicit choice.

> **Browser support:**
>
> - **`<input type="color">`, `<datalist>`, custom elements, and `MutationObserver`**: every
>   supported browser (Chrome, Edge, Firefox, macOS Safari, iOS Safari).
> - **`:has()`**: Chrome and Edge 105, Firefox 121, Safari 15.4.
> - **`alpha` and `colorspace`**: forward-compatible WHATWG HTML attributes; unsupported browsers
>   ignore them and fall back to standard opaque sRGB picking.

## Related

- [Input Group](input-group.md): compose `ColorField` beside an editable hex [Input](input.md).
- [Field](field.md): label, description, and validation errors around a `ColorField`.
- [Form](form.md): refill behavior after failed submissions and native reset syncing.

## API

### ColorField.Root

| Prop               | Type                             | Default     |                                                                               |
| ------------------ | -------------------------------- | ----------- | ----------------------------------------------------------------------------- |
| `value`            | `string`                         |             | Controls the current color when it changes. Pair with `onValueChange`.        |
| `defaultValue`     | `string`                         | `"#000000"` | Initial color when uncontrolled; restored on form reset.                      |
| `onValueChange`    | `(value: string) => void`        |             | Called live on `input` (and on form reset if changed).                        |
| `onValueCommitted` | `(value: string) => void`        |             | Called on `change` when the user commits a color selection.                   |
| `bind:value`       | `Signal<string>`                 |             | Stands in for `value` and `onValueChange`.                                    |
| `name`, `form`     | `string`                         |             | Submitted field name (overrides `Field.Root`) and external form id.           |
| `id`               | `string`                         |             | Input `id` for `<label for>`. Default: generated, or the Field's.             |
| `required`         | `boolean`                        | `false`     | Passes through to the input. It cannot require a choice.                      |
| `disabled`         | `boolean`                        | `false`     | Disables the color input and marks the root `data-disabled`.                  |
| `list`             | `string`                         |             | External `<datalist>` id offering preset color swatches.                      |
| `presets`          | `readonly string[]`              |             | Renders a `<datalist id="${id}-presets">` linked via `list` (when no `list`). |
| `alpha`            | `boolean`                        | `false`     | Forward-compatible WHATWG `<input type="color" alpha>` attribute.             |
| `colorspace`       | `"limited-srgb" \| "display-p3"` |             | Forward-compatible WHATWG `<input type="color" colorspace="…">` attribute.    |
| `lang`             | `string`                         | page        | BCP 47 tag. The "Choose color" label uses the page's language by default.     |

### ColorField.Trigger

Omit children for `Swatch` alone or include `Swatch` and `Value` together. `aria-label`,
`aria-labelledby` and `aria-describedby` reach the native input. Never nest a button
inside or around `Trigger`.

### ColorField.Swatch

Takes span props except `children`. With `alpha`, a checkerboard can show through the swatch.

### ColorField.Value

| Prop       | Type                             | Default |                                            |
| ---------- | -------------------------------- | ------- | ------------------------------------------ |
| `children` | `(value: string) => JSX.Element` |         | Renders the current color string your way. |

Renders `<output aria-live="off" data-value="">` so screen readers do not double-announce alongside
`<input type="color">`. Without a render function, the client script keeps its text updated on
server pages too.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Swatch` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
