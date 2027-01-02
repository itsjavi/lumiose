# Field

> Use Field to connect a control to its label, description and validation messages. Show errors on submit, on blur or as the user types.

## Examples

```sh
npx lumiose ui add field
```

Add the submit button with `npx lumiose ui add button`. This field works without an island.

```tsx check
import { Field } from "#/components/ui/field.tsx";
import { Button } from "#/components/ui/button.tsx";

export function EmailField() {
  return (
    <form method="post" style={{ display: "grid", gap: "1rem" }}>
      <Field.Root name="email" validationMode="onBlur">
        <Field.Label>Email</Field.Label>
        <Field.Description>We never share it.</Field.Description>
        <Field.Control type="email" required autocomplete="email" />
        <Field.Error match="valueMissing">Enter your email.</Field.Error>
        <Field.Error match="typeMismatch">Enter an email like ada@example.com.</Field.Error>
      </Field.Root>
      <Button type="submit" variant="primary">
        Subscribe
      </Button>
    </form>
  );
}
```

### Check availability as you type

Try `admin`. This island simulates a server check with a delay. Use `fetch` for a real lookup.

```tsx check
import { Field } from "#/components/ui/field.tsx";

const TAKEN = ["admin", "lumiose"];

async function available(value: string | boolean) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return TAKEN.includes(String(value)) ? "That handle is taken." : null;
}

export function HandleField() {
  return (
    <Field.Root
      name="handle"
      validationMode="onChange"
      validationDebounceTime={300}
      validate={available}
    >
      <Field.Label>Handle</Field.Label>
      <Field.Control required />
      <Field.Error />
      <Field.Validity>
        {(state) => (
          <p>
            {state.validating ? "Checking…" : state.validity.valid ? `${state.value} is free.` : ""}
          </p>
        )}
      </Field.Validity>
    </Field.Root>
  );
}
```

## Anatomy

```tsx
<Field.Root>
  <Field.Label />
  <Field.Description />
  <Field.Control />
  <Field.Error />
  <Field.Validity />
</Field.Root>
```

| Part          | Renders                                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`        | `<lu-field>`, a block around the other parts, with `validation-mode`.                                                                        |
| `Label`       | `<label>` with `for` pointing at the control. A radio or checkbox group gets a label without `for`.                                          |
| `Description` | `<p>` that describes the control; several get ids of their own, and the control is described by each.                                        |
| `Control`     | `<input>`: [Input](input.md), with its own or a generated `id`, plus the field's `name`, `aria-describedby` and `aria-invalid`.              |
| `Error`       | `<output hidden>`: without children, the field's message (`for` the control); with children, your message. Shown while the field is invalid. |
| `Validity`    | No element: what its function child returns for the field's validity, in an island.                                                          |

Replace `Control` with [Checkbox](checkbox.md), [Switch](switch.md), [Select](select.md),
[Number Field](number-field.md), [Slider](slider.md), [Combobox](combobox.md) or
[Autocomplete](autocomplete.md). The last two connect through their input.
A [Radio Group](radio-group.md) or [Checkbox Group](checkbox-group.md) gets
`aria-describedby` and `aria-invalid` on the group. Put `Label` first to name the
whole group with `aria-labelledby`.

## Headless

```ts
import { Field } from "@lumiose/ui"; // or "@lumiose/ui/field"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/field.css` entry in `lu.core` makes `Root` a block and keeps
hidden errors hidden even when you set `display`.

- Style controls with `:invalid`, `:user-invalid` after interaction, `:focus-visible`,
  `:disabled` and `[aria-invalid="true"]` while an error shows.
- On `Root` use `:has([aria-invalid="true"])`, `:focus-within` and `[data-validating]`
  during async checks. Target `output` and `[hidden]` for messages.

The [theme](themed-components.md#import-uicss) uses `lu-field` on `Root` and `lu-input` on `Control`. Parts stack in order
with a small gap. Labels and full-contrast errors use medium weight. Descriptions
are muted and invalid borders double in thickness. Set `--lu-invalid` for error text
and invalid borders. It defaults to `--lu-destructive`. Keep error text at 4.5:1 contrast
and borders at 3:1 against adjacent surfaces in both light and dark.

## Keyboard and focus

Controls keep their native keys. On submit, each invalid field shows its errors.
The first invalid control in DOM order takes focus. Screen readers announce its error
as part of its description. An unmatched problem still gets the browser's bubble.

- `onBlur` skips untouched empty required fields, as in Base UI. `onChange` checks as you type.
- Visible errors track edits until valid. Server errors clear on edit and reappear on
  each failed action, even with identical text. Reset hides all errors.
- Server errors focus the first affected field in an island or on page load unless
  `autofocus` already took focus.
- Field opens nested [Tabs](tabs.md), [Accordion](accordion.md), [Collapsible](collapsible.md)
  and [Steps](steps.md) panels from the outside in before focusing the control.
  Its value stays intact and `aria-describedby` points to the visible error.

## Without JavaScript, and the field's script

Labels work natively and the browser validates on submit. It checks `required`, `type`,
`pattern` and `minlength`, reports the first error and submits valid forms.
Hidden required controls can block submission because panels stay closed. Keep them
visible or use separate pages.

Include an empty `Field.Error` without `match` for server messages. Pass errors from `fail()`
to [Form](form.md#examples) by field name. Form renders them
with `aria-invalid` and `aria-describedby`. The [script](how-it-works.md#lu-field) updates
those links and shows matching messages in the field. It loads once per page without
the Lumiose runtime, including in islands.

> **Script:** 2.45 kB Brotli.

> **Browser support:**
>
> - **Constraint validation**, `:user-invalid` (Chrome 119, Firefox 88, Safari 16.5) and the
>   `invalid` event: in every supported browser.
> - **`<output for>`**: in every browser; Chromium and screen readers include an output's text in
>   the control's description. Playwright's own `toHaveAccessibleDescription` leaves it out; the
>   @lumiose/ui tests read Chromium's computation instead.

## Related

- [Form](form.md): server errors for the fields, by name.
- [Input](input.md): `Field.Control`.
- [Fieldset](fieldset.md): a group of fields with a legend.
- [Data and actions](https://lumiose.dev/docs/concepts/data-and-actions/): form actions,
  `fail()` and `actionData()`.

## API

### Field.Root

| Prop                     | Type                                           | Default      |                                                                                      |
| ------------------------ | ---------------------------------------------- | ------------ | ------------------------------------------------------------------------------------ |
| `name`                   | `string`                                       |              | Default control name and key in the form's `errors`.                                 |
| `disabled`               | `boolean`                                      | `false`      | Disables the control.                                                                |
| `invalid`                | `boolean`                                      | `false`      | Show the error and set `aria-invalid` until the next edit, like a server error.      |
| `validationMode`         | `"onSubmit" \| "onBlur" \| "onChange"`         | `"onSubmit"` | Show errors on submit, blur or edit.                                                 |
| `validate`               | `(value: string \| boolean) => string \| null` |              | Check each edit in an island. Return a custom validity message, `null` or a promise. |
| `validationDebounceTime` | `number`                                       | `0`          | Milliseconds to wait after typing before checking.                                   |

`Root` passes `class`, `style` and other element props to `<lu-field>`. A Form's `validationMode`
applies to the fields that set none.

### Field.Error

| Prop       | Type                          | Default |                                                                                                        |
| ---------- | ----------------------------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `match`    | `keyof ValidityState \| true` |         | Shows only for that problem (`"valueMissing"`, `"typeMismatch"`, `"tooShort"`, …), or always (`true`). |
| `children` | `JSX.Element`                 |         | Your message. Without children, the Error shows the server's message or the browser's.                 |

### Async validate

In an island, only the latest result counts. While a check runs, Field clears the previous
custom error and sets `data-validating` and `validating: true`. The result sets custom
validity and appears according to `validationMode`. Rejections count as no error.

- Start and reset run one quiet check. Blur never repeats a check for the same edit.
- Submitting during the debounce runs the waiting check immediately. A synchronous
  error blocks submission and displays its message.
- Pending promises allow submission, as in Base UI. Check again in the server action
  and return errors with `fail()`.

### Field.Validity

| Prop       | Type                                         |                                                    |
| ---------- | -------------------------------------------- | -------------------------------------------------- |
| `children` | `(state: FieldValidityState) => JSX.Element` | Renders from the state, again whenever it changes. |

`FieldValidityState` updates on edits, blur, submit attempts and incoming validation
results or server errors, regardless of `validationMode`. Reset restores the unchecked state.
Server HTML renders once, unchecked or with the server error.

- `validity` contains `ValidityState` keys. `valid` is `null` before checking and `false` for a server error.
- `error` is the first message or `""`. `errors` holds all server messages or the single error.
- `value` is the control value or checked state. `validating` indicates a pending check.

### Field.Control

[Input](input.md)'s props: every native `<input>` prop, plus `value`, `defaultValue`,
`onValueChange` and `bind:value`.

### The other parts

`Label` and `Description` take the props of the element they render (`class`, `style`, `aria-*`)
and pass them through. Field generates their ids. `Field.Label` and a `Field.Error` without
children point at the control's `id`, whether you set it or let Field generate it.

> **Without JavaScript** labels and descriptions can come before or after the control.
> A control that streams in a later `<Suspense>` boundary than its label keeps the label's name,
> but the label's `for` waits for the
> [script](#without-javascript-and-the-fields-script).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Description` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Field.** The control is native and so is validation: `validate`
returns one message (not a list) and gets no other form values, and there is no `dirty`, `touched`,
`actionsRef` or `Field.Item`. State is exposed the platform's way, `aria-invalid` on the control
and `:user-invalid`, `:invalid`, `:focus-within` in CSS, rather than Base UI's `data-dirty`,
`data-touched` and friends. `Field.Error` renders an `<output>`, not a `<div>`.
