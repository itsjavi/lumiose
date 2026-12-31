# Color Field

> A cross-browser native `<input type="color">` swatch trigger. Once upgraded, the real native color input stretches transparently over `ColorField.Trigger` so clicks and taps open the OS color picker across Chrome, Firefox, macOS Safari, and iOS Safari with one tab stop and exact popover anchoring — no `showPicker()` needed. Without JavaScript it renders the visible native `<input type="color">` and hides the decorative swatch. Supports `presets` (`<datalist>`), forward-compatible `alpha` and `colorspace`, and [Field](field.md) / [Form](form.md) integration.

## Examples

### Swatch pill with presets

A color field inside a [Field](field.md) showing the swatch and live hex value with native
`<datalist>` presets:

```tsx check
import { ColorField, Field } from "@lumiose/ui";
import { signal } from "lumiose";

const BRAND_PRESETS = ["#000000", "#2563eb", "#16a34a", "#f5a300", "#dc2626"];

export function AccentColorField() {
  const accent = signal("#2563eb");
  return (
    <div style={{ "inline-size": "14rem", "max-inline-size": "100%" }}>
      <Field.Root name="accent" class="lu-field">
        <Field.Label>Accent color</Field.Label>
        <ColorField.Root bind:value={accent} presets={BRAND_PRESETS} class="lu-color-field">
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

### Standalone swatch and alpha / Display P3 passthrough

Leave `ColorField.Trigger` empty for a compact square swatch button, or opt into WHATWG `alpha`
and `colorspace="display-p3"` attributes:

```tsx check
import { ColorField } from "@lumiose/ui";

export function SwatchVariants() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.75rem", "align-items": "center" }}>
      <ColorField.Root
        name="surface"
        defaultValue="#f5a300"
        aria-label="Surface color"
        class="lu-color-field"
      >
        <ColorField.Trigger />
      </ColorField.Root>
      <ColorField.Root
        name="overlay"
        defaultValue="#2563eb"
        alpha
        colorspace="display-p3"
        aria-label="Overlay color"
        class="lu-color-field"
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

### Composed inside Input Group with an editable hex Input

Compose `ColorField` with an [Input](input.md) inside [Input Group](input-group.md) when users
should be able to both pick visually and type a hex code:

```tsx check
import { ColorField, Input, InputGroup } from "@lumiose/ui";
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
      <label class="lu-label" for="brand-color-hex">
        Brand color
      </label>
      <InputGroup.Root class="lu-input-group">
        <InputGroup.Addon align="inline-start">
          <ColorField.Root
            value={color()}
            onValueChange={onPick}
            aria-label="Pick brand color"
            class="lu-color-field"
          >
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

Name the field with a [Field](field.md) (`Field.Label`), a `<label for>` the Root's `id`, or an
`aria-label` / `aria-labelledby` on `Root` or `Trigger`. When none of those is provided, the input
falls back to a localized `"Choose color"` label from `lang`. Inside a Field, the server uses
`title` for that fallback so a later `Field.Label` can still name the input.

## Headless

```ts
import { ColorField } from "@lumiose/ui"; // or "@lumiose/ui/color-field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/color-field.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-color-field` on `Root`: a `2.25rem` (`36px`) bordered trigger
(`1px solid var(--lu-input)`) holding a `1.5rem` swatch filled with `var(--lu-color)` and a subtle
inner hairline so `#ffffff` and `#000000` remain distinct in both light and dark modes. Adding
`ColorField.Value` inside `Trigger` turns it into a compact pill with monospace `tabular-nums`
text. Focusing the input draws a `2px` ring (`outline-offset: 2px`) on `[data-trigger]` with no
nested ring on the input. Under `forced-colors: active`, `forced-color-adjust: none` applies only
to `[data-swatch]` so the picked color stays visible while the border (`ButtonText`) and focus
ring (`Highlight`) follow system colors. Inside `.lu-input-group > [data-align]`, `.lu-color-field`
switches to a compact borderless trigger (`1.75rem` / `28px` target) with its own inward focus
ring.

**With your own CSS**, give `Root` a `class` and style it through its parts and state attributes:

- `[data-trigger]`, `[data-swatch]`, `[data-value]`
- `[data-disabled]`, `[data-invalid]`, `[data-alpha]`
- `--lu-color` on `Root` (kept current on `input`, `change`, `.value`, and form reset)

`@lumiose/ui/color-field.css` sits in `@layer lu.core`: it positions `[data-trigger]`, overlays
`<input type="color">` transparently once `Root` is `:defined`, and hides `[data-swatch]`
before then.

## Keyboard and focus

One tab stop: the native `<input type="color">` inside `ColorField.Trigger`. `Space` or `Enter`
opens the browser's color picker natively, and focus stays cleanly visible via
`[data-trigger]:has(> input:focus-visible)`.

WebKit leaves native color inputs out of the Tab order, even with `tabindex`, while buttons and
selects stay in it. In WebKit-based browsers Tab can therefore skip the trigger. When keyboard
users must set the value there, pair it with an editable hex input, as in
[Composed inside Input Group](#composed-inside-input-group-with-an-editable-hex-input).

## Without JavaScript

Before the script runs (or with JavaScript disabled), `[data-swatch]` is hidden and
the real `<input type="color">` stays visible (`opacity: 1`), so picking a color, preset
`<datalist>` swatches, form submission and reset all work without JavaScript. The default theme
draws that input as the swatch, in its place and size, so the field looks the same before and
after the upgrade. `ColorField.Value` shows the server's value until the script runs: it does not
follow a color picked without JavaScript.

A color input always has a value (by default `#000000`). Even with `required`, the browser
cannot tell whether someone chose a color or left the default in place.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-color-field).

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

`<span data-trigger="">` wrapping the overlaid `<input type="color">` and its visual swatch. Pass
no children to render a default `ColorField.Swatch`, or pass `ColorField.Swatch` (optionally with
`ColorField.Value`) to build a swatch-and-value pill. `aria-label`, `aria-labelledby`, and
`aria-describedby` forward directly to the `<input type="color">`. Never nest a `<button>` inside
or around `Trigger`.

### ColorField.Swatch

`<span aria-hidden="true" data-swatch="" />` painted with `var(--lu-color)` and an optional subtle
checkerboard underneath when `alpha` is enabled. Every native `<span>` prop passes through except
`children`.

### ColorField.Value

| Prop       | Type                             | Default |                                            |
| ---------- | -------------------------------- | ------- | ------------------------------------------ |
| `children` | `(value: string) => JSX.Element` |         | Renders the current color string your way. |

Renders `<output aria-live="off" data-value="">` so screen readers do not double-announce alongside
`<input type="color">`. Without a render function, the client script keeps its text updated on
server pages too.
