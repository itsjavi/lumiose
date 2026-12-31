# Toolbar

> A toolbar groups native buttons, links, inputs and [Toggle Group](toggle-group.md) toggles into one tab stop. Use the arrow keys, Home and End to move between them. The keys follow the toolbar's orientation and text direction, as in Base UI and the APG toolbar pattern.

## Examples

```tsx check
import { Toggle, ToggleGroup, Toolbar } from "@lumiose/ui";

export function FormattingToolbar() {
  return (
    <Toolbar.Root aria-label="Formatting" class="lu-toolbar">
      <ToggleGroup aria-label="Text style" multiple class="lu-toggle-group">
        <Toggle value="bold" class="lu-toggle">
          Bold
        </Toggle>
        <Toggle value="italic" class="lu-toggle">
          Italic
        </Toggle>
      </ToggleGroup>
      <Toolbar.Separator />
      <Toolbar.Button class="lu-button">Undo</Toolbar.Button>
      <Toolbar.Button class="lu-button" disabled>
        Redo
      </Toolbar.Button>
      <Toolbar.Link href="/help">Help</Toolbar.Link>
    </Toolbar.Root>
  );
}
```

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

Every item gets `data-orientation`; the script gives the tab stop `tabindex="0"` and the other
items `"-1"`. Name the toolbar with `aria-label` or `aria-labelledby`.

## Headless

```ts
import { Toolbar } from "@lumiose/ui"; // or "@lumiose/ui/toolbar"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/toolbar.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-toolbar` on `Root`: a bordered row (a column when vertical)
that wraps on narrow screens, groups in rows, separators as 1px lines across it, links as tall as
the buttons. Style the items with their own classes (`lu-button`, `lu-toggle`, `lu-input`).

**With your own CSS**, style the parts through `class`, `[data-orientation]`, `[role="group"]`,
`hr` and the items' `[aria-disabled="true"]` and `:focus-visible`.

`@lumiose/ui/toolbar.css` makes `Root` a block box, as Base UI's `<div>`.

## Keyboard and focus

| Key                      | Does                                                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Tab / Shift+Tab          | Enter or leave the toolbar in either direction. Re-entry usually returns to the last focused item.                                 |
| Arrow Right / Arrow Left | In a row, move to the next or previous item, including from email and number inputs. The direction reverses in right-to-left text. |
| Shift+Left / Shift+Right | Select text in an input without leaving it.                                                                                        |
| Arrow Down / Arrow Up    | In a column: the next or previous item, looping.                                                                                   |
| Home / End               | The first or last item.                                                                                                            |
| Enter / Space            | Acts on the item: presses a button or a toggle, follows a link.                                                                    |
| Arrow Right              | In a column, on a Menu's trigger: opens the menu beside it (Left right to left).                                                   |

The first item starts with the tab stop. It takes over again if the current item disappears,
becomes hidden or is natively disabled. A toolbar revealed inside a panel has one tab stop
before focus enters. Keys already handled by an item, such as a Menu trigger, stay with it.

Moving into a text field with an arrow selects its text. Left and Right move the caret until
it reaches the start or end, then move focus out. For `email`, `number` and other fields where
the browser hides the caret position, Left and Right move focus immediately in a row. If you
Tab out of one of these fields, the next visit starts on the last command, or the first
available command if you haven't focused one yet.

Text and number fields keep Home and End. A number field or select keeps Up and Down, and a
slider keeps all four arrows. Base UI advises putting at most one input in a toolbar, last.

## Without JavaScript, and the element's script

Before JavaScript runs, Tab reaches each focusable item individually. Disabled checkboxes and
radios start natively disabled, so they cannot toggle and the form omits them. The default theme
dims them the same way before and after the script (`:disabled`, then `aria-disabled="true"`), so
the upgrade changes nothing you see. The toolbar
script (with Button's script) enables arrow navigation, sets one tab stop and
restores focusability to those inputs when `focusableWhenDisabled` is true.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-toolbar).

> **Script:** 1.50 kB Brotli.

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

Every other native prop passes through. A `ToggleGroup` inside a toolbar keeps pressing its
toggles but leaves the arrow keys and the tab stop to the toolbar; a Menu or Popover trigger inside
it is an item too. A disabled Root or Group reaches them: its toggles and triggers render
`aria-disabled="true"` and stay focusable, but press and open nothing, without JavaScript too (the
triggers lose `popovertarget`). A Menu in a vertical toolbar opens beside it, at its inline end, as
in a vertical [Menubar](menubar.md). What a Menu's or a Popover's popup holds is not the toolbar's:
its toggles and triggers keep their own tab stops.

`Toolbar.Input` accepts all native input types. Hidden inputs stay out of the focus order.
For disabled text and number fields, the browser enforces `readonly`. For checkboxes and radios,
the script keeps the input focusable and cancels activation. A checked input still contributes
its value to the form. Set `focusableWhenDisabled={false}` to skip the input and omit its value
from the form. Use this setting for types such as `range`, `file` and `color` that ignore `readonly`.

**Differences from Base UI's Toolbar.** No `render` or `nativeButton`: put other triggers
(`Menu.Trigger`, `Popover.Trigger`) in the toolbar directly. Disabled items are `aria-disabled`
rather than `data-disabled` and `data-focusable`.
