# Editable

> Use Editable to edit a title or a multiline note in place. Save the change or cancel to restore the previous text.

## Examples

```sh
npx lumiose ui add editable
```

```tsx check
import { Editable } from "#/components/ui/editable.tsx";

export function InlineTitleEditable() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Editable.Root defaultValue="Q4 Launch Plan" placeholder="Untitled document">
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

### Grow a note as you type

Press Enter for a new line. Save with Cmd+Enter or Ctrl+Enter.

```tsx check
import { Editable } from "#/components/ui/editable.tsx";

export function MultilineNotesEditable() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Editable.Root
        defaultValue={"First line of notes\nSecond line of details"}
        placeholder="Add release notes"
        autoResize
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
The optional `@lumiose/ui/editable.css` entry in `lu.core` switches parts with
`:not(:defined)`, `:defined` and `[data-editing]`. It enables `field-sizing: content`
for `[data-auto-resize]`. Style the parts by their attributes.

- Root states include `[data-disabled]`, `[data-readonly]`, `[data-invalid]` and `[data-empty]`.
- Target `[data-label]`, `[data-area]`, `[data-preview]`, `[data-placeholder]`, `[data-input]`
  and `[data-control]`.
- Select `button[data-action="edit"]`, `button[data-action="submit"]` or `button[data-action="cancel"]`.

The [theme](themed-components.md#import-uicss) uses `lu-editable` on `Root`. The preview and editor share font, line height
and padding. Focus thickens the frame with `outline-offset: -1px`.

- Hovering an editable preview shows a `--lu-input` frame on `--lu-muted`.
  `[data-preview][role="button"]` reserves space at the inline end for a pencil
  on hover or focus. Forced colours use `CanvasText` with a `currentColor` pencil.
- Buttons are 36px tall with at least 24 × 24px targets. Empty buttons use
  `--lu-icon-pencil`, `--lu-icon-check` and `--lu-icon-x` masks in `currentColor`
  with `forced-color-adjust: none`. Save inverts `--lu-primary` and
  `--lu-primary-foreground` to distinguish it from Cancel even in monochrome.

## Keyboard and focus

With `EditTrigger`, Tab stops on Edit. The preview reads as text without a role
but accepts pointer activation. In `focus` mode click it. With `activationMode="none"`
only Edit works. Disabled and read-only previews are plain text.

Without Edit, an active preview is the tab stop. Its description includes the localized
Edit hint, field description and error. Enter, Space and screen reader activation work
even in `dblclick` mode (WCAG 2.1.1). Explicit `tabindex`, `role`, `aria-label`,
`aria-labelledby` and `aria-describedby` take precedence.

Editing focuses the control and selects its text by default. In `enter` or `both` mode
Enter saves a single line. Use Cmd+Enter or Ctrl+Enter for multiple lines.
Selecting an IME candidate never submits. Escape restores the original text and
leaves enclosing dialogs open. Keyboard save and cancel return focus to the tab stop
without scrolling.

## Without JavaScript

Forms remain editable and submittable through the native input or textarea. The preview and buttons
stay hidden with space reserved for actions. The theme matches the resting preview
until hover or focus. See [How it works](how-it-works.md#lu-editable) for events.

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

| Prop               | Type                                         | Default   |                                                                                                |
| ------------------ | -------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| `value`            | `string`                                     |           | Current text. Pair with `onValueChange`.                                                       |
| `defaultValue`     | `string`                                     | `""`      | Initial and reset text.                                                                        |
| `onValueChange`    | `(value: string) => void`                    |           | Called on every edit, revert, or form reset.                                                   |
| `bind:value`       | `Signal<string>`                             |           | Stands in for `value` and `onValueChange`.                                                     |
| `editing`          | `boolean`                                    |           | Show the editor when true. Pair with `onEditingChange`.                                        |
| `defaultEditing`   | `boolean`                                    | `false`   | Start in edit mode when uncontrolled.                                                          |
| `onEditingChange`  | `(editing: boolean) => void`                 |           | Called when entering or exiting edit mode.                                                     |
| `bind:editing`     | `Signal<boolean>`                            |           | Stands in for `editing` and `onEditingChange`.                                                 |
| `onValueCommitted` | `(value: string) => void`                    |           | Called when an edit is committed.                                                              |
| `onValueRevert`    | `(value: string) => void`                    |           | Called when an edit is cancelled.                                                              |
| `activationMode`   | `"click" \| "dblclick" \| "focus" \| "none"` | `"click"` | How to activate the preview. Keyboard activation works except with `"none"`.                   |
| `submitMode`       | `"both" \| "enter" \| "blur" \| "none"`      | `"both"`  | Save by keyboard, on blur outside, either way or only with triggers.                           |
| `selectOnFocus`    | `boolean`                                    | `true`    | Selects the input text when entering edit mode.                                                |
| `autoResize`       | `boolean`                                    | `false`   | Fit the editor to its content using CSS with a script fallback.                                |
| `placeholder`      | `string`                                     |           | Empty text for the preview and control.                                                        |
| `maxLength`        | `number`                                     |           | Maximum character length on `Input` or `Textarea`.                                             |
| `disabled`         | `boolean`                                    | `false`   | Disables editing and form submission. Inherits from `Field.Root` and `<fieldset disabled>`.    |
| `readOnly`         | `boolean`                                    | `false`   | Keeps the value readable and submittable without allowing edits.                               |
| `required`         | `boolean`                                    | `false`   | Marks `Input` or `Textarea` as required for native form validation.                            |
| `name`             | `string`                                     |           | Form field name. Overrides an enclosing `Field.Root`.                                          |
| `form`             | `string`                                     |           | Associates the control with a `<form>` by `id`.                                                |
| `id`               | `string`                                     |           | `id` for `Input`/`Textarea` and `Editable.Label`'s `for`. Overrides an enclosing `Field.Root`. |
| `lang`             | `string`                                     | page      | BCP 47 tag. Edit, Save and Cancel labels use the page's language by default.                   |

### Editable.Input and Editable.Textarea

Native `<input type="text">` and `<textarea>` controls wired to `Editable.Root`, `Field.Root`,
and `Form` (including `Form`'s failed-action value refill and native form reset). Every native
prop passes through except the ones owned by `Root` (`value`, `id`, `name`, `form`, `required`,
`readonly`).

### Editable.EditTrigger, Editable.SubmitTrigger and Editable.CancelTrigger

Empty buttons use the theme's icons and localized Edit, Save and Cancel labels.
Pass text or an icon to replace them. `EditTrigger` names itself and the label
through `aria-labelledby`, so “Rename” becomes “Rename Document title”.
An `aria-label` or `aria-labelledby` you pass replaces both.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `EditTrigger`, `SubmitTrigger`, `CancelTrigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `EditTrigger`, `SubmitTrigger`, `CancelTrigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Area`, `Control`, `Preview` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
