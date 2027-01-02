# OTP Field

> Use OTP Field to enter a one-time code by typing, pasting or accepting an SMS suggestion. Screen readers announce one labelled field.

## Examples

```sh
npx lumiose ui add otp-field
```

Add the submit button with `npx lumiose ui add button`.

```tsx check
import { OTPField } from "#/components/ui/otp-field.tsx";
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function VerifyCode() {
  const code = signal("");
  return (
    <form method="post" style={{ display: "grid", gap: "0.75rem" }}>
      <label for="code">Verification code</label>
      <OTPField.Root id="code" name="code" length={6} required bind:value={code}>
        <OTPField.Input />
        <OTPField.Slot />
        <OTPField.Slot />
        <OTPField.Slot />
        <OTPField.Separator />
        <OTPField.Slot />
        <OTPField.Slot />
        <OTPField.Slot />
      </OTPField.Root>
      <Button type="submit" variant="primary" disabled={code().length < 6}>
        Verify
      </Button>
    </form>
  );
}
```

## Anatomy

```tsx
<OTPField.Root length={6}>
  <OTPField.Input />
  <OTPField.Slot />
  <OTPField.Slot />
  <OTPField.Separator />
  <OTPField.Slot />
</OTPField.Root>
```

| Part        | Renders                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Root`      | `<lu-otp-field length validation-type>`, with `data-complete`, `data-filled` and `data-focused` from its script               |
| `Input`     | `<input type="text" autocomplete="one-time-code" inputmode maxlength minlength pattern name>` (`type="password"` with `mask`) |
| `Slot`      | `<div aria-hidden="true" data-slot>`: the next character (a dot with `mask`), `data-filled`, `data-active` at the caret       |
| `Separator` | `<div aria-hidden="true" data-orientation>`: a dash or a gap between slots                                                    |

Name the field with a [Field](field.md) (`Field.Label`), a `<label for>` the Root's `id`, or an
`aria-label` on the `Input`.

## Headless

```ts
import { OTPField } from "@lumiose/ui"; // or "@lumiose/ui/otp-field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/otp-field.css` (0.22 kB brotli) overlays the input on
the slots, which size the row. Style `[data-slot]`, `[data-filled]`, `[data-active]`,
`[data-orientation]` on separators and `[data-complete]`, `[data-focused]` and
`:has(input:disabled)` on `Root`.

The [theme](themed-components.md#import-uicss) uses `lu-otp-field` for 2.5rem boxes that shrink on narrow screens and
a short dash between groups. The focused slot has a double-thick edge and a
blinking caret that stays still with reduced motion.

## Keyboard and focus

Tab stops once. Click a slot or move with Left and Right. Home and End go to
the start or past the final character. Typing replaces the active character as
in Base UI. Backspace deletes before the caret and Delete after it.

Paste fills from the caret, stripping spaces and dashes before `maxlength` applies.
Invalid characters have no effect. IME composition displays as typed. Only committed
text is filtered, checked for completion and eligible for auto-submit.

## Without JavaScript, and the element's script

The server fills the slots at their final size. Focus reveals the native input over
them. It stays visible after editing or autofill, showing dots for `mask`. Typing,
paste, arrows, Backspace, SMS autofill, length, pattern and required checks, submission
and reset work. The [script](how-it-works.md#lu-otp-field) filters text, updates slots
even after reset, reports completion and handles auto-submit. In an island, a code
entered before hydration survives the upgrade, including with custom slots.

Numeric codes use `dir="ltr"` even on RTL pages. Other codes follow the page unless
you set `dir`.

> **Script:** 1.61 kB Brotli.

> **Browser support:** `autocomplete="one-time-code"`: Safari (iOS, macOS) and Chrome on Android offer received codes;
> elsewhere the field is a plain one. The transparent input over the slots is 16px, so iOS Safari
> does not zoom into it on focus.

## Related

- [Field](field.md): a label, a description and errors for the code.
- [Input](input.md): a text field without slots.
- [Form](form.md): submitting the code to a form action.

## API

### OTPField.Root

| Prop                               | Type                                               | Default           |                                                                                                                                                                                            |
| ---------------------------------- | -------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `length`                           | `number`                                           |                   | How many characters the code has. Required.                                                                                                                                                |
| `value`                            | `string`                                           |                   | Shows this code when it changes. Pair it with `onValueChange`.                                                                                                                             |
| `defaultValue`                     | `string`                                           | `""`              | The code at first; a form reset goes back to it.                                                                                                                                           |
| `onValueChange`                    | `(value: string) => void`                          |                   | Called as the code changes: typing, a paste, autofill, Backspace.                                                                                                                          |
| `bind:value`                       | `Signal<string>`                                   |                   | Stands in for `value` and `onValueChange`.                                                                                                                                                 |
| `onValueComplete`                  | `(value: string) => void`                          |                   | Called when the last character is entered.                                                                                                                                                 |
| `onValueInvalid`                   | `(value: string) => void`                          |                   | Called with what was entered when it held characters the field does not allow.                                                                                                             |
| `validationType`                   | `"numeric" \| "alpha" \| "alphanumeric" \| "none"` | `"numeric"`       | The characters the code may hold, ASCII as in Base UI (other scripts' digits and full-width letters are typed as ASCII); spaces are always dropped. Any other value counts as `"numeric"`. |
| `normalizeValue`                   | `(value: string) => string`                        |                   | Normalizes what is entered before the allowed characters are kept (an island).                                                                                                             |
| `inputMode`                        | `"numeric" \| "text" \| "tel" \| "none"`           | from the type     | The virtual keyboard: numeric for digits, text otherwise.                                                                                                                                  |
| `mask`                             | `boolean`                                          | `false`           | The slots show dots, and the input is a password input, so screen readers do not speak the code.                                                                                           |
| `autoComplete`                     | `string`                                           | `"one-time-code"` | The input's `autocomplete`.                                                                                                                                                                |
| `autoSubmit`                       | `boolean`                                          | `false`           | Submits the form when the last character is entered.                                                                                                                                       |
| `name`, `form`                     | `string`                                           |                   | The name the code is submitted under, and the id of its form when it is outside it.                                                                                                        |
| `id`                               | `string`                                           | generated         | The input's id, for a `<label for>`.                                                                                                                                                       |
| `required`, `disabled`, `readOnly` | `boolean`                                          | `false`           | As on a native input.                                                                                                                                                                      |

### The other parts

`Input` takes `<input>` props except the code's own (`type`, `value`, `name`, `maxlength`,
`pattern`, `inputmode`, `autocomplete`, …: the Root's); `placeholder` and `aria-label` pass
through. `Slot` and `Separator` take `<div>` props. Inside a [Field](field.md), the input takes the
field's name, description and error. The label points at the `id` you give `Root` or the one
Field generates.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Slot`, `Separator` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's OTPField.** `Slot` replaces the per-character `Input`s; the
`Separator` is visual (`aria-hidden`). `normalizeValue` (`(text) => text.toUpperCase()`, say)
works in an island, where Root hands it to the element: a server page's script cannot receive a
function. No `inputRef`.
