# Password Field

> A native `<input type="password">` with a progressive visibility toggle button inside one outer frame (matching [Input Group](input-group.md) geometry). Without JavaScript it renders a plain masked password input with the toggle hidden. A script toggles visibility while preserving focus and caret/selection range, updates `aria-pressed` and localized Show/Hide labels, and reverts to `type="password"` on form submit. Never refilled by [Form](form.md) `values`.

## Examples

### Sign-in password field

A password field inside a [Field](field.md) with validation and reactive `bind:value`:

```tsx check
import { Field, PasswordField } from "@lumiose/ui";
import { signal } from "lumiose";

export function SignInPasswordField() {
  const password = signal("");
  return (
    <div style={{ "inline-size": "16rem", "max-inline-size": "100%" }}>
      <Field.Root name="password" class="lu-field">
        <Field.Label>Password</Field.Label>
        <PasswordField.Root required class="lu-password-field">
          <PasswordField.Input
            autocomplete="current-password"
            placeholder="Enter password"
            bind:value={password}
          />
          <PasswordField.Toggle />
        </PasswordField.Root>
        <Field.Error />
      </Field.Root>
    </div>
  );
}
```

### Custom toggle text and controlled visibility

An island that controls visibility with `bind:visible` and replaces the default eye icon with text:

```tsx check
import { PasswordField } from "@lumiose/ui";
import { signal } from "lumiose";

export function ApiSecretField() {
  const secret = signal("sk_live_example");
  const revealed = signal(false);
  return (
    <div
      style={{ display: "grid", gap: "0.5rem", "inline-size": "18rem", "max-inline-size": "100%" }}
    >
      <PasswordField.Root bind:visible={revealed} class="lu-password-field">
        <PasswordField.Input aria-label="API secret" bind:value={secret} />
        <PasswordField.Toggle>{revealed() ? "Hide" : "Show"}</PasswordField.Toggle>
      </PasswordField.Root>
      <p style={{ margin: 0, "font-size": "0.8125rem" }}>
        Status: {revealed() ? "Visible" : "Masked"}
      </p>
    </div>
  );
}
```

## Anatomy

```tsx
<PasswordField.Root>
  <PasswordField.Input />
  <PasswordField.Toggle />
</PasswordField.Root>
```

| Part     | Renders                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------- |
| `Root`   | `<lu-password-field>`, carrying `data-visible`, `data-invalid`, and `data-disabled`.               |
| `Input`  | `<input type="password">` (or `"text"` when revealed), wired to a surrounding `Field.Root`.        |
| `Toggle` | `<button type="button" aria-pressed="…" aria-controls="…">` with localized Show/Hide `aria-label`. |

Name the field with a [Field](field.md) (`Field.Label`), a `<label for>` the Root's `id`, or an
`aria-label` on `PasswordField.Input`.

## Headless

```ts
import { PasswordField } from "@lumiose/ui"; // or "@lumiose/ui/password-field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/password-field.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-password-field` on `Root`: one `1px solid var(--lu-input)`
frame with no nested border or focus ring on the input. Focusing the input thickens the outer edge
to `2px` (`outline-offset: -1px`); focusing the toggle rings only the button. An empty toggle draws
`--lu-icon-eye` when masked and `--lu-icon-eye-off` when revealed, both on `currentColor` so light,
dark, and `forced-colors: active` stay crisp. Invalid state draws a `2px` frame (and
`2px solid Highlight` in forced colors); disabled state shifts the frame surface to `--lu-muted`
and uses a dashed border in forced colors.

**With your own CSS**, give `Root` a `class` and style it through its state attributes:

- `[data-visible]`, `[data-invalid]`, `[data-disabled]`
- `button[data-action="toggle"][aria-pressed="true"]`
- `--lu-icon-eye` and `--lu-icon-eye-off` to override the default theme masks

`@lumiose/ui/password-field.css` sits in `@layer lu.core`: it lays out the input and toggle in a
flex row, keeps the input shrinkable (`min-inline-size: 0`), and hides the toggle until
`Root` is `:defined`.

## Keyboard and focus

Two tab stops: the password input and the toggle button. Activating the toggle with a mouse keeps
focus in the input and preserves the caret/selection range across the `type` switch; activating it
with Enter or Space flips visibility and `aria-pressed` while keeping focus on the toggle button.
Submitting the enclosing form automatically reverts the input back to `type="password"`.

## Without JavaScript

Without JavaScript, `Root` renders a plain masked `<input type="password">` that
works natively with autofill, constraint validation, and form submission. The toggle button stays
hidden (`visibility: hidden; pointer-events: none`) so users never see or tab to an inert control.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-password-field).

> **Script:** 2.73 kB Brotli.

> **Browser support:**
>
> - **`:has()`**: Chrome and Edge 105, Firefox 121, Safari 15.4.
> - **Custom elements and `MutationObserver`**: every supported browser.

## Related

- [Input Group](input-group.md): single-frame composition for generic leading/trailing addons.
- [Input](input.md): native text input without a reveal toggle.
- [Field](field.md): label, description, and validation errors around a `PasswordField`.
- [Form](form.md): never-refill behaviour for password fields after failed actions.

## API

### PasswordField.Root

| Prop              | Type                         | Default |                                                                         |
| ----------------- | ---------------------------- | ------- | ----------------------------------------------------------------------- |
| `visible`         | `boolean`                    |         | Controls whether the password is revealed. Pair with `onVisibleChange`. |
| `defaultVisible`  | `boolean`                    | `false` | Initial visibility when uncontrolled; restored on form reset.           |
| `onVisibleChange` | `(visible: boolean) => void` |         | Called when visibility changes (toggle, form submit, or form reset).    |
| `bind:visible`    | `Signal<boolean>`            |         | Stands in for `visible` and `onVisibleChange`.                          |
| `name`, `form`    | `string`                     |         | Submitted field name (overrides `Field.Root`) and external form id.     |
| `id`              | `string`                     |         | Input `id` for `<label for>`. Default: generated, or the Field's.       |
| `required`        | `boolean`                    | `false` | Marks the password input required for native constraint validation.     |
| `disabled`        | `boolean`                    | `false` | Disables the input and toggle button.                                   |
| `readOnly`        | `boolean`                    | `false` | Keeps the value readable and toggleable while blocking edits.           |
| `lang`            | `string`                     | page    | BCP 47 tag. Show and hide labels use the page's language by default.    |

### PasswordField.Input

| Prop            | Type                      | Default |                                                              |
| --------------- | ------------------------- | ------- | ------------------------------------------------------------ |
| `value`         | `string`                  |         | Controls the password text when paired with `onValueChange`. |
| `defaultValue`  | `string`                  |         | Initial value when uncontrolled; restored on form reset.     |
| `onValueChange` | `(value: string) => void` |         | Called on every `input` edit (and on form reset if changed). |
| `bind:value`    | `Signal<string>`          |         | Stands in for `value` and `onValueChange`.                   |

Every native `<input>` prop passes through except `type`, `value`, `id`, `name`, `form`,
`required`, and `readonly` (managed by `Root`). `PasswordField.Input` never reads `Form`'s
`values`, so failed form actions never refill a submitted password.

### PasswordField.Toggle

| Prop        | Type     | Default                     |                                                  |
| ----------- | -------- | --------------------------- | ------------------------------------------------ |
| `showLabel` | `string` | localized `"Show password"` | Accessible label while the password is masked.   |
| `hideLabel` | `string` | localized `"Hide password"` | Accessible label while the password is revealed. |

Every native `<button>` prop passes through. Leave children empty to draw the default theme's
eye/eye-off SVG masks, or pass children (text or a custom icon) to replace them.
