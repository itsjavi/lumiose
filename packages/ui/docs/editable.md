# Editable

> Inline text editing for single-line (`Editable.Input`) and multiline (`Editable.Textarea`) values. Shows a preview at rest and swaps to the native form control on click, double-click, focus, keyboard `Enter`/`Space`, or `Editable.EditTrigger`. Without JavaScript, the native `<input>` or `<textarea>` renders directly so forms remain editable and submittable.

## Examples

### Single-line inline edit

Click the title, press `Enter` or `Space` when focused, or activate the edit button. Press `Enter`
or click Save to commit, and `Escape` or Cancel to revert:

```tsx check
import { Editable } from "@lumiose/ui";

export function InlineTitleEditable() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Editable.Root
        defaultValue="Q4 Launch Plan"
        placeholder="Untitled document"
        class="lu-editable"
      >
        <Editable.Label>Document title</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Input />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Control>
      </Editable.Root>
    </div>
  );
}
```

### Multiline notes with auto-resize

Use `Editable.Textarea` with `autoResize` for multiline notes. `Enter` inserts a new line; press
`Cmd+Enter` or `Ctrl+Enter` (or click Save) to commit without vertical layout jump:

```tsx check
import { Editable } from "@lumiose/ui";

export function MultilineNotesEditable() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Editable.Root
        defaultValue={"First line of notes\nSecond line of details"}
        placeholder="Add release notes"
        autoResize
        class="lu-editable"
      >
        <Editable.Label>Release notes</Editable.Label>
        <Editable.Area>
          <Editable.Preview />
          <Editable.Textarea />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Control>
      </Editable.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<Editable.Root defaultValue="Project roadmap">
  <Editable.Label>Document title</Editable.Label>
  <Editable.Area>
    <Editable.Preview />
    <Editable.Input />
  </Editable.Area>
  <Editable.Control>
    <Editable.EditTrigger />
    <Editable.SubmitTrigger />
    <Editable.CancelTrigger />
  </Editable.Control>
</Editable.Root>
```

| Part            | Renders                                                                                                                                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`          | `<lu-editable>`, carrying `data-editing`, `data-disabled`, `data-readonly`, `data-invalid`, `data-empty`, and a hidden `<span data-hint>` with the localized `"Edit"` that describes a button `Preview`. |
| `Label`         | `<label for="…">` wired to `Editable.Input` or `Editable.Textarea`.                                                                                                                                      |
| `Area`          | `<div data-area>` holding `Editable.Preview` alongside `Editable.Input` or `Editable.Textarea`.                                                                                                          |
| `Preview`       | `<span data-preview>` showing the value or `placeholder` (with `data-placeholder`). Without an `EditTrigger`, an activatable preview is a `role="button"` tab stop, named by the label and the value.    |
| `Input`         | Native `<input type="text">` shown while editing (and always shown without JavaScript).                                                                                                                  |
| `Textarea`      | Native `<textarea>` for multiline inline editing (`Enter` adds a newline; `Cmd`/`Ctrl+Enter` commits).                                                                                                   |
| `Control`       | `<div data-control>` grouping `EditTrigger`, `SubmitTrigger`, and `CancelTrigger`.                                                                                                                       |
| `EditTrigger`   | `<button type="button">` that enters edit mode, named `"Edit"` (localized) plus the field's label, such as "Edit Document title".                                                                        |
| `SubmitTrigger` | `<button type="button">` that commits the edit (localized `"Save"` `aria-label` when empty).                                                                                                             |
| `CancelTrigger` | `<button type="button">` that cancels and reverts the edit (localized `"Cancel"` `aria-label` when empty).                                                                                               |

## Headless

```ts
import { Editable } from "@lumiose/ui"; // or "@lumiose/ui/editable"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/editable.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-editable` on `Editable.Root`:

- `Editable.Preview` matches the font, line height, and padding of `Editable.Input` and
  `Editable.Textarea` so switching into edit mode causes minimal layout jump.
- Hovering an activatable preview draws the frame its input will have (`--lu-input`) on a
  `--lu-muted` surface. A preview that is its own button (no `EditTrigger`) also shows the
  `--lu-icon-pencil` at its inline end on hover and keyboard focus, in space it keeps free so the
  text never moves. In `forced-colors: active` the frame is `CanvasText` and the pencil keeps
  `currentColor`.
- Focused `Input`, `Textarea`, and `Preview` thicken their own frame (`outline-offset: -1px`),
  matching [Input](input.md) and [Textarea](textarea.md).
- Action buttons are `36px` tall (`>= 24×24px` targets). Empty triggers paint `--lu-icon-pencil`,
  `--lu-icon-check`, and `--lu-icon-x` onto `currentColor` (`forced-color-adjust: none` in
  `forced-colors: active`). `SubmitTrigger` uses the inverted primary surface (`--lu-primary` /
  `--lu-primary-foreground`) so Save and Cancel stay distinct in monochrome and forced colours.

**With your own CSS**, give `Editable.Root` a `class` and style it through its state attributes
and part hooks:

- `[data-editing]`, `[data-disabled]`, `[data-readonly]`, `[data-invalid]`, `[data-empty]`
- `[data-label]`, `[data-area]`, `[data-preview]`, `[data-preview][role="button"]` (the preview is
  the field's button), `[data-placeholder]`, `[data-input]`,
  `[data-control]`, `button[data-action="edit"]`, `button[data-action="submit"]`,
  `button[data-action="cancel"]`
- `--lu-icon-pencil`, `--lu-icon-check`, and `--lu-icon-x` to override the default theme masks

`@lumiose/ui/editable.css` sits in `@layer lu.core`: it toggles visibility between `:not(:defined)`
(no-JS native control), resting `:defined`, and `[data-editing]`, and enables
`field-sizing: content` under `[data-auto-resize]`.

## Keyboard and focus

- **Resting, with `EditTrigger`:** the Edit button is the field's one tab stop, named "Edit" plus
  the label. `Preview` leaves the tab order and has no role: it reads as the value. A pointer
  still enters edit mode from it, as `activationMode` says (`"focus"` takes a click, since the
  preview can't take focus).
- **Resting, without `EditTrigger`:** `Preview` is the tab stop: a `role="button"` named by the
  label and the value ("Meeting name Weekly sync"), described as "Edit" (localized) and by the
  field's description and error. `Enter` or `Space` enters edit mode in every `activationMode`
  but `"none"`, including `"dblclick"` (WCAG 2.1.1), and so does a screen reader's activation.
- **Not editable:** with `activationMode="none"`, `readOnly` or `disabled`, `Preview` is plain text
  with no tab stop. `"none"` leaves `EditTrigger` as the only way in.
- `tabindex`, `role`, `aria-label`, `aria-labelledby` or `aria-describedby` you pass to `Preview`
  stay as you set them.
- **Editing:** Focus moves into `Input` or `Textarea` (selecting text when `selectOnFocus` is
  `true`). For `Editable.Input`, `Enter` commits when `submitMode` is `"enter"` or `"both"`. For
  `Editable.Textarea`, plain `Enter` inserts a newline while `Cmd+Enter` or `Ctrl+Enter` commits.
  IME composition (`isComposing` or `keyCode === 229`) is respected so committing an IME candidate
  never submits prematurely.
- **Cancel & dialog isolation:** While editing, `Escape` calls `preventDefault()` and
  `stopPropagation()` so an enclosing `<dialog>` stays open, reverts to the pre-edit value, and
  returns focus to the field's tab stop (`EditTrigger`, or the button `Preview`) with
  `preventScroll: true`. Saving with `Enter` returns focus there too. Clicking `CancelTrigger`
  or `SubmitTrigger` is guarded against premature blur commits across macOS Safari and Firefox.

## Without JavaScript

Before the script runs (or with JavaScript disabled), `@lumiose/ui/editable.css` hides
`Preview`, `EditTrigger`, `SubmitTrigger`, and `CancelTrigger` and displays `Editable.Input` or
`Editable.Textarea` directly so forms always remain editable and submittable. The actions keep
their space. The default theme gives the native editor the preview’s resting appearance until
you hover over it or focus it.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-editable).

> **Browser support:**
>
> - **Custom elements and `:has()`**: every supported browser.
> - **`field-sizing: content`** (for `autoResize`): Chrome and Edge 123, Firefox 152, Safari 26.2. Earlier browsers use the sizing script.

## Related

- [Input](input.md): standalone native single-line text field.
- [Textarea](textarea.md): standalone native multiline text field with `autoResize`.
- [Field](field.md): label, description, and validation errors around form controls.

## API

### Editable.Root

| Prop               | Type                                         | Default   |                                                                                                        |
| ------------------ | -------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------ |
| `value`            | `string`                                     |           | Sets the text value when it changes. Pair with `onValueChange`.                                        |
| `defaultValue`     | `string`                                     | `""`      | Initial text value when `value` is left out; a form reset returns to it.                               |
| `onValueChange`    | `(value: string) => void`                    |           | Called on every edit, revert, or form reset.                                                           |
| `bind:value`       | `Signal<string>`                             |           | Stands in for `value` and `onValueChange`.                                                             |
| `editing`          | `boolean`                                    |           | Controls edit mode (`true` = editing, `false` = preview). Pair with `onEditingChange`.                 |
| `defaultEditing`   | `boolean`                                    | `false`   | Whether the field starts in edit mode when `editing` is left out.                                      |
| `onEditingChange`  | `(editing: boolean) => void`                 |           | Called when entering or exiting edit mode (`editingchange` DOM event).                                 |
| `bind:editing`     | `Signal<boolean>`                            |           | Stands in for `editing` and `onEditingChange`.                                                         |
| `onValueCommitted` | `(value: string) => void`                    |           | Called when an edit is committed (`valuecommitted` DOM event).                                         |
| `onValueRevert`    | `(value: string) => void`                    |           | Called when an edit is cancelled (`valuerevert` DOM event).                                            |
| `activationMode`   | `"click" \| "dblclick" \| "focus" \| "none"` | `"click"` | How `Preview` enters edit mode. `Enter`/`Space` on focused `Preview` always activates unless `"none"`. |
| `submitMode`       | `"both" \| "enter" \| "blur" \| "none"`      | `"both"`  | How edits commit (`Enter` / `Cmd+Enter` / `Ctrl+Enter`, blur outside, both, or triggers only).         |
| `selectOnFocus`    | `boolean`                                    | `true`    | Selects the input text when entering edit mode.                                                        |
| `autoResize`       | `boolean`                                    | `false`   | Sizes `Input` or `Textarea` to fit content (`field-sizing: content` with JS fallback).                 |
| `placeholder`      | `string`                                     |           | Placeholder text shown in `Preview` (`data-placeholder`) and on the control when empty.                |
| `maxLength`        | `number`                                     |           | Maximum character length on `Input` or `Textarea`.                                                     |
| `disabled`         | `boolean`                                    | `false`   | Disables editing and form submission. Inherits from `Field.Root` and `<fieldset disabled>`.            |
| `readOnly`         | `boolean`                                    | `false`   | Keeps the value readable and submittable without allowing edits.                                       |
| `required`         | `boolean`                                    | `false`   | Marks `Input` or `Textarea` as required for native form validation.                                    |
| `name`             | `string`                                     |           | Form field name. Overrides an enclosing `Field.Root`.                                                  |
| `form`             | `string`                                     |           | Associates the control with a `<form>` by `id`.                                                        |
| `id`               | `string`                                     |           | `id` for `Input`/`Textarea` and `Editable.Label`'s `for`. Overrides an enclosing `Field.Root`.         |
| `lang`             | `string`                                     | page      | BCP 47 tag. Edit, Save and Cancel labels use the page's language by default.                           |

### Editable.Input and Editable.Textarea

Native `<input type="text">` and `<textarea>` controls wired to `Editable.Root`, `Field.Root`,
and `Form` (including `Form`'s failed-action value refill and native form reset). Every native
prop passes through except the ones owned by `Root` (`value`, `id`, `name`, `form`, `required`,
`readonly`).

### Editable.EditTrigger, Editable.SubmitTrigger and Editable.CancelTrigger

Native `<button type="button">` elements. Leave children empty to paint the default theme's
`--lu-icon-pencil`, `--lu-icon-check`, and `--lu-icon-x` SVG masks and apply localized default
`aria-label` text (`"Edit"`, `"Save"`, `"Cancel"`). Pass custom text or icon children to override.
`EditTrigger` adds the field's label to its name (`aria-labelledby` pointing at itself and the
label), so "Edit" reads as "Edit Document title", or "Rename Document title" with `Rename` as its
text. An `aria-label` or `aria-labelledby` you pass replaces both.
