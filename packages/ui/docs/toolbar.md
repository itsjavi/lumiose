# Toolbar

> Toolbar groups buttons, links, inputs and toggles into one tab stop. Use the arrow keys to move between controls.

## Examples

```sh
npx lumiose ui add toolbar
```

```tsx check
import { Toolbar } from "#/components/ui/toolbar.tsx";
import { Toggle } from "#/components/ui/toggle.tsx";
import { ToggleGroup } from "#/components/ui/toggle-group.tsx";

export function FormattingToolbar() {
  return (
    <Toolbar.Root aria-label="Formatting">
      <ToggleGroup aria-label="Text style" multiple>
        <Toggle value="bold">Bold</Toggle>
        <Toggle value="italic">Italic</Toggle>
      </ToggleGroup>
      <Toolbar.Separator />
      <Toolbar.Button>Undo</Toolbar.Button>
      <Toolbar.Button disabled>Redo</Toolbar.Button>
      <Toolbar.Link href="/help">Help</Toolbar.Link>
    </Toolbar.Root>
  );
}
```

For the text styles, add [Toggle Group](toggle-group.md) and [Toggle](toggle.md) with `npx lumiose ui add toggle-group toggle`.

## Anatomy

```tsx
<Toolbar.Root>
  <Toolbar.Button />
  <Toolbar.Link />
  <Toolbar.Separator />
  <Toolbar.Group>
    <Toolbar.Button />
  </Toolbar.Group>
  <Toolbar.Input />
</Toolbar.Root>
```

| Part        | Renders                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------------- |
| `Root`      | `<lu-toolbar role="toolbar" aria-orientation data-orientation>`                                    |
| `Button`    | A [Button](button.md): `<button type="button">`, `aria-disabled` when disabled (still focusable)   |
| `Link`      | `<a>`                                                                                              |
| `Input`     | A native `<input>`. Disabled text fields stay focusable and read-only by default.                  |
| `Group`     | `<div role="group">`                                                                               |
| `Separator` | A [Separator](separator.md), `<hr>`, across the toolbar: vertical in a row, horizontal in a column |

Every item gets `data-orientation`. Name the toolbar with `aria-label` or `aria-labelledby`.

## Headless

```ts
import { Toolbar } from "@lumiose/ui"; // or "@lumiose/ui/toolbar"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/toolbar.css` makes `Root` a block like Base UI's `<div>`.

Use `class`, `[data-orientation]`, `[role="group"]`, `hr`, `[aria-disabled="true"]` and `:focus-visible`.
The [theme](themed-components.md#import-uicss) uses `lu-toolbar` on `Root` for a bordered row or vertical column that wraps
on narrow screens. Groups form rows, separators are 1px rules and underlined links use `--lu-link` and match button height.
Use `lu-button`, `lu-input`, `lu-toggle-group` and `lu-toggle` on their respective controls.

## Keyboard and focus

Follow the [toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/).

- Tab and Shift+Tab enter and leave. Focus starts on the first item and usually returns to
  the last focused item. [How focus moves](how-it-works.md#lu-toolbar) covers exceptions.
- Left and Right move along a row (reversed in RTL), Up and Down along a column.
  Arrows wrap unless `loopFocus={false}`. Home and End reach the first and last item.
- Enter activates a link. Enter or Space presses a button or toggle. In a column, Right
  (Left in RTL) opens a menu beside its trigger.

Arrows select text on entry. Left and Right move the caret until a boundary, then leave the field.
In a row they leave immediately for `email`, `number` and other types without a readable caret
position. Shift+Left and Shift+Right select text. Text and number fields keep Home and End,
numbers and selects keep Up and Down, and sliders keep all arrows.
Base UI suggests at most one input, last.

## Without JavaScript, and the element's script

Tab reaches each focusable item individually. Disabled checkboxes and radios start natively disabled,
so they cannot toggle and submit nothing. The theme dims `:disabled` and `[aria-disabled="true"]` alike.

> **Script:** 1.52 kB Brotli.
> With Button's script, it adds arrow navigation, sets one tab stop and makes disabled
> checkboxes and radios focusable when `focusableWhenDisabled` is true.

> **Browser support:** Custom elements and `role="toolbar"`: every supported browser and screen reader.

## Related

- [Toggle Group](toggle-group.md): toggles that share a value, in or out of a toolbar.
- [Button](button.md): the items' button, focusable when disabled.
- [Separator](separator.md): the line between groups.
- [Menu](menu.md): a menu opened from a toolbar button.

## API

### Toolbar.Root

| Prop          | Type                         | Default        |                                                                        |
| ------------- | ---------------------------- | -------------- | ---------------------------------------------------------------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | A row moved through with Left and Right, or a column with Up and Down. |
| `loopFocus`   | `boolean`                    | `true`         | The arrow keys go from the last item to the first, and back.           |
| `disabled`    | `boolean`                    | `false`        | Disables every item but links; they stay focusable.                    |

### Toolbar.Button, Toolbar.Input and Toolbar.Group

| Prop                    | On                | Type      | Default |                                                  |
| ----------------------- | ----------------- | --------- | ------- | ------------------------------------------------ |
| `disabled`              | all               | `boolean` | `false` | Disables the item (a Group: its items).          |
| `focusableWhenDisabled` | `Button`, `Input` | `boolean` | `true`  | Disabled items stay focusable (`aria-disabled`). |

Native props pass through. The themed button also accepts `variant="primary"`, `"secondary"` or `"destructive"`.

A nested `ToggleGroup` manages presses while Toolbar handles focus and arrows. Menu and Popover
triggers are items too. A disabled root or group keeps toggles and triggers focusable with
`aria-disabled="true"` but blocks activation even without JavaScript (triggers lose `popovertarget`).
In a vertical toolbar, menus open at the inline end as in a vertical [Menubar](menubar.md).
Controls inside popups keep their own tab stops.

`Toolbar.Input` accepts all native input types. Hidden inputs stay out of the focus order.
For disabled text and number fields, the browser enforces `readonly`. For checkboxes and radios,
the script keeps the input focusable and cancels activation. A checked input still contributes
its value to the form. Set `focusableWhenDisabled={false}` to skip the input and omit its value
from the form. Use this setting for types such as `range`, `file` and `color` that ignore `readonly`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Button` | — | A function that forwards props to the native button. |
| `nativeButton` | `Button` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Link` | — | A function that forwards props to the native link. |
| `render` | `Group` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Toolbar.** Put other triggers
(`Menu.Trigger`, `Popover.Trigger`) in the toolbar directly. Disabled items are `aria-disabled`
rather than `data-disabled` and `data-focusable`.
