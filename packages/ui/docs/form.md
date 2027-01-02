# Form

> Use Form to show server errors beside the fields they belong to and refill the form after a failed submission.

## Examples

```tsx check
import { Form } from "@lumiose/ui";
import { Field } from "#/components/ui/field.tsx";
import { Button } from "#/components/ui/button.tsx";
import { actionData, fail, type ActionContext } from "lumiose";

export const actions = {
  async signup(ctx: ActionContext) {
    const form = await ctx.formData();
    const username = String(form.get("username") ?? "");
    if (username === "admin") {
      return fail(400, {
        errors: { username: "That username is taken." },
        values: { username },
      });
    }
    return { welcome: username };
  },
};

export function SignupForm() {
  const result = actionData<typeof actions>();
  const failed = result && "errors" in result ? result : undefined;
  return (
    <Form
      method="post"
      action="?/signup"
      errors={failed?.errors}
      values={failed?.values}
      style={{ display: "grid", gap: "0.75rem" }}
    >
      <Field.Root name="username">
        <Field.Label>Username</Field.Label>
        <Field.Control required minlength={3} autocomplete="username" />
        <Field.Error />
      </Field.Root>
      <Button type="submit" variant="primary">
        Sign up
      </Button>
    </Form>
  );
}
```

Only matching field names with a string or string array count. Use `errors={result}`
if the action returns just the errors.

> **Privacy:** Return only the fields to refill. Serialized `FormData` includes every text
> entry in the page HTML, even passwords that Form skips, and omits files.
> Development warns about names that look secret.

## Anatomy

```tsx
<Form>
  <Field.Root />
</Form>
```

| Part   | Renders                               |
| ------ | ------------------------------------- |
| `Form` | `<form>`, with the props it is given. |

## Headless

```ts
import { Form } from "@lumiose/ui"; // or "@lumiose/ui/form"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Form has no stylesheet or theme class.
Style `form:invalid` for any invalid field, `form:has(:user-invalid)` for one the user
has touched and [Field](field.md#headless) for individual controls.

## Keyboard and focus

Enter in a text field submits. Invalid fields block submission. Field shows their
errors and focuses the first invalid control. Without the script the browser focuses it
and shows its own message.

A reset button or `form.reset()` restores defaults. Native reset fires neither `input` nor
`change`. Controls report changed values shortly afterwards through `onValueChange` or
`onCheckedChange` so `bind:` signals follow the reset.

## Without JavaScript

The browser validates before posting. With `actionData()` the server's errors show
beside the fields and `values` restores submitted text. In an island, `onSubmit={submit}` delivers errors without a page
load and controls keep their text.

> **Browser support:** Every browser. Field's script needs the `invalid` event and constraint validation, which every
> supported browser has.

## Related

- [Field](field.md): the fields and their errors.
- [Fieldset](fieldset.md): groups of fields.
- [Data and actions](https://lumiose.dev/docs/concepts/data-and-actions/): form actions,
  `fail()`, `actionData()` and `submit()`.

## API

### Form

| Prop             | Type                                                              | Default      |                                                                                          |
| ---------------- | ----------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------- |
| `errors`         | `object`                                                          |              | Message or messages per `Field.Root` name, typically from `actionData()` after `fail()`. |
| `validationMode` | `"onSubmit" \| "onBlur" \| "onChange"`                            | `"onSubmit"` | Default error timing unless overridden per field.                                        |
| `values`         | `FormData`, `URLSearchParams` or `{ [name]: string \| string[] }` |              | Submitted values to restore by name after a failed action.                               |

Every other `<form>` prop passes through: `method`, `action`, `onSubmit` (Lumiose's `submit`),
`novalidate`, `class`.

**`values`** replace the controls' defaults, by `name` (the control's, or its Field's): the text of
an Input (Field.Control), an Autocomplete, a Select, a Number Field or a Slider, the checked state of
a Checkbox or Switch (a name the submission left out means unchecked), and a Checkbox Group's,
Radio Group's or Combobox's selection. Controls with a `value` (or `bind:`) keep theirs, and
passwords, files, hidden inputs (whatever the case of their `type`), OTP Fields and disabled
controls (also in a disabled `Fieldset.Root`) are never filled. So after a failed action the page
renders the form as the user left it, with JavaScript or without (WCAG 3.3.7, redundant entry).
Values match by name only: give a password and a text field different names, or the text field gets
the password. A native `<fieldset disabled>` is not seen while rendering, so its controls are
filled; use `Fieldset.Root disabled` instead.

**Differences from Base UI's Form.** No `onFormSubmit` or `actionsRef`: the form is native and
Lumiose's form actions post it (`action="?/name"`, `onSubmit={submit}`). Base UI sets
`noValidate`; here the browser's validation stays on, so it still works without JavaScript, and
Field's script shows the problems in the fields instead of the browser's bubble.
