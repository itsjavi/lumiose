# Textarea

> Use Textarea for several lines of text. Set `autoResize` to grow and shrink with the content.

## Examples

```sh
npx lumiose ui add textarea
```

Add `field` with `npx lumiose ui add field` for the label and character count.

```tsx check
import { Field } from "#/components/ui/field.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { signal } from "lumiose";

export function AutoResizeNote() {
  const note = signal("Ship the release notes before Friday.");
  return (
    <div style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="note">
        <Field.Label>Release note</Field.Label>
        <Textarea autoResize placeholder="Write a short update…" bind:value={note} />
        <Field.Description>{note().length} characters</Field.Description>
      </Field.Root>
    </div>
  );
}
```

### Require a minimum length

The browser checks this server-rendered field without an island.

```tsx check
import { Field } from "#/components/ui/field.tsx";
import { Form } from "@lumiose/ui";
import { Textarea } from "#/components/ui/textarea.tsx";

export function FeedbackField() {
  return (
    <Form method="post" style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="feedback">
        <Field.Label>Feedback</Field.Label>
        <Textarea required minlength={10} rows={3} placeholder="Tell us what worked well…" />
        <Field.Description>At least 10 characters.</Field.Description>
        <Field.Error />
      </Field.Root>
    </Form>
  );
}
```

## Anatomy

```tsx
<Textarea />
```

| Part       | Renders                                                                       |
| ---------- | ----------------------------------------------------------------------------- |
| `Textarea` | `<textarea>`, with the props it is given and `data-auto-resize` when enabled. |

## Headless

```ts
import { Textarea } from "@lumiose/ui"; // or "@lumiose/ui/textarea"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/textarea.css` entry sets `field-sizing: content`, `block-size: auto`
and `resize: none` in `lu.core` where `@supports (field-sizing: content)` matches.

Style `:focus-visible`, `:disabled`, `:read-only`, `:placeholder-shown`, `:user-invalid`,
`[aria-invalid="true"]` and `[data-auto-resize]`. Limit growth with `min-block-size`
and `max-block-size` on `textarea[data-auto-resize]`.

The [theme](themed-components.md#import-uicss) uses `lu-textarea` for a full-width field with a muted placeholder and
vertical resize handle. Its border doubles in thickness on focus or error.
With `autoResize` it starts compact and grows to `18rem` before scrolling.

## Keyboard and focus

Enter inserts a newline. Tab leaves the field's single tab stop.

## Without JavaScript

Editing, autofill, validation, reset and submission work with no script. CSS still resizes
the field where supported. Older browsers keep the scrollbar and resize handle.
Reactive `value`, `onValueChange` and `bind:value` need an island.

> **Browser support:** Every browser for the native `<textarea>`. `field-sizing: content` is supported in Chrome and Edge 123, Firefox 152, Safari 26.2; earlier browsers use the progressive-enhancement script
> when `autoResize` is enabled.

## Related

- [Field](field.md): label, description and errors wired to a `Textarea`.
- [Form](form.md): server errors and refilling submitted values on failed actions.
- [Input](input.md): single-line text control.
- [JSX](https://lumiose.dev/docs/concepts/jsx/): `bind:value`.

## API

### Textarea

| Prop            | Type                      | Default |                                                                                     |
| --------------- | ------------------------- | ------- | ----------------------------------------------------------------------------------- |
| `value`         | `string`                  |         | Sets the value when it changes. Pair it with `onValueChange`.                       |
| `defaultValue`  | `string`                  |         | The value at first, when `value` is left out; a form reset goes back to it.         |
| `onValueChange` | `(value: string) => void` |         | Called with the new value on every edit (and after a form reset).                   |
| `bind:value`    | `Signal<string>`          |         | Stands in for `value` and `onValueChange`.                                          |
| `autoResize`    | `boolean`                 | `false` | Grows and shrinks vertically to fit the text via `field-sizing: content` + fallback |

Every native `<textarea>` prop passes through: `name`, `rows`, `cols`, `required`, `minlength`,
`maxlength`, `placeholder`, `autocomplete`, `readonly`, `disabled`, `wrap`, `class`, `aria-*`,
events: an `on:input` you pass runs before `onValueChange`, on the same event. Inside a
[Field](field.md), its own `id`, `name`, `disabled` and `aria-invalid` win over
the field's, while `aria-describedby` merges with the field's description and error ids. Inside a
[Form](form.md) with `values`, it refills from the submitted text unless `value` is set or the
control is disabled.

When `autoResize` is enabled, the element carries `data-auto-resize` and loads its fallback script
once per page. Without `autoResize`, no script is loaded.
