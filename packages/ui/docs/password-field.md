# Password Field

> Use a password field to let someone reveal or hide a password while typing. Submitting the form hides it again.

## Examples

```sh
npx lumiose ui add password-field
```

Add the label with `npx lumiose ui add field`.

```tsx check
import { Field } from "#/components/ui/field.tsx";
import { PasswordField } from "#/components/ui/password-field.tsx";
import { signal } from "lumiose";

export function SignInPasswordField() {
  const password = signal("");
  return (
    <div style={{ "inline-size": "16rem", "max-inline-size": "100%" }}>
      <Field.Root name="password">
        <Field.Label>Password</Field.Label>
        <PasswordField.Root required>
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

### Show the visibility state with text

```tsx check
import { PasswordField } from "#/components/ui/password-field.tsx";
import { signal } from "lumiose";

export function ApiSecretField() {
  const secret = signal("sk_live_example");
  const revealed = signal(false);
  return (
    <div
      style={{ display: "grid", gap: "0.5rem", "inline-size": "18rem", "max-inline-size": "100%" }}
    >
      <PasswordField.Root bind:visible={revealed}>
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
The optional `@lumiose/ui/password-field.css` entry in `lu.core` keeps the input
shrinkable (`min-inline-size: 0`) in a flex row and hides the toggle until `:defined`.

Style `[data-visible]`, `[data-invalid]`, `[data-disabled]` and
`button[data-action="toggle"][aria-pressed="true"]`. Empty toggles use `--lu-icon-eye`
when masked and `--lu-icon-eye-off` when revealed, both in `currentColor` even in forced colours.

The [theme](themed-components.md#import-uicss) uses `lu-password-field` on `Root` for one `1px solid var(--lu-input)` frame
like [Input Group](input-group.md). Input focus thickens it to 2px (`outline-offset: -1px`).
Toggle focus rings only the button. Invalid fields get a 2px edge and disabled fields
use dimmed text on `--lu-muted`. Forced colours use `2px solid Highlight` for errors and dashed
borders for disabled fields.

## Keyboard and focus

Tab stops on the input and toggle. Mouse clicks keep input focus and selection.
Enter or Space changes visibility and `aria-pressed` while focus stays on the button.

## Without JavaScript

The plain masked input supports autofill, validation and submission.
Until the [script](how-it-works.md#lu-password-field) runs the toggle stays hidden
and unfocusable (`visibility: hidden` and `pointer-events: none`).

> **Script:** 2.88 kB Brotli.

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

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Toggle` | — | A function that forwards props to the native button. |
| `nativeButton` | `Toggle` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
