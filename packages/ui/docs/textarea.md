# Textarea

> A native `<textarea>` with [Field](field.md) wiring, [Form](form.md) refill, `onValueChange`, `bind:value` and optional `autoResize` using CSS `field-sizing: content` with a minimal progressive-enhancement fallback.

## Examples

An auto-resizing note bound to a signal in an island:

```tsx check
import { Field, Textarea } from "@lumiose/ui";
import { signal } from "lumiose";

export function AutoResizeNote() {
  const note = signal("Ship the release notes before Friday.");
  return (
    <div style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="note" class="lu-field">
        <Field.Label>Release note</Field.Label>
        <Textarea
          autoResize
          placeholder="Write a short update…"
          bind:value={note}
          class="lu-textarea"
        />
        <Field.Description>{note().length} characters</Field.Description>
      </Field.Root>
    </div>
  );
}
```

Inside a [Form](form.md) and [Field](field.md) with native constraint validation, server-rendered
with no island:

```tsx check
import { Field, Form, Textarea } from "@lumiose/ui";

export function FeedbackField() {
  return (
    <Form method="post" style={{ "inline-size": "min(18rem, 100%)" }}>
      <Field.Root name="feedback" class="lu-field">
        <Field.Label>Feedback</Field.Label>
        <Textarea
          required
          minlength={10}
          rows={3}
          placeholder="Tell us what worked well…"
          class="lu-textarea"
        />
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
The optional `@lumiose/ui/textarea.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-textarea` on it: a full-width bordered multiline field, muted
placeholder, vertical resize handle, and an edge twice as thick while focused (single-frame focus
drawn over the border) or with `aria-invalid="true"`. With `autoResize`, it starts compact and
grows up to `18rem` before scrolling.

**With your own CSS**, style `textarea` and its native or ARIA state: `:focus-visible`, `:disabled`,
`:read-only`, `:placeholder-shown`, `:user-invalid`, `[aria-invalid="true"]`, `[data-auto-resize]`.
Set `min-block-size` and `max-block-size` on `textarea[data-auto-resize]` to bound growth.

`textarea.css` (included in `styles.css`) applies `field-sizing: content`, `block-size: auto` and
`resize: none` inside `@supports (field-sizing: content)` in the `lu.core` layer.

## Keyboard and focus

The browser's multiline text-field keyboard: `Enter` inserts a newline, `Tab` moves to the next
focusable control. One tab stop.

## Without JavaScript

A native `<textarea>`: typing, line breaks, autofill, constraint validation, form reset and form
submission work with no script. With `autoResize`, browsers that support `field-sizing: content`
still resize automatically in pure CSS; older browsers stay a normal scrollable `<textarea>` with
the native resize handle. `value`, `onValueChange` and `bind:value` need an island.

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
