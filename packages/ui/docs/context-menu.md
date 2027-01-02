# Context Menu

> Context Menu offers actions for the item you right-click or long-press. With focus in the area, press Shift+F10 or the ContextMenu key.

## Examples

```sh
npx lumiose ui add context-menu
```

```tsx check
import { ContextMenu } from "#/components/ui/context-menu.tsx";

export function FileActions() {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger
        class="file"
        role="group"
        tabindex={0}
        aria-label="report.pdf"
        style={{
          padding: "0.75rem 1.25rem",
          border: "1px dashed var(--lu-input)",
          "font-size": "0.875rem",
        }}
      >
        Right-click report.pdf
      </ContextMenu.Trigger>
      <ContextMenu.Popup aria-label="File actions">
        <ContextMenu.Item>Rename</ContextMenu.Item>
        <ContextMenu.Item>Duplicate</ContextMenu.Item>
        <ContextMenu.Separator />
        <ContextMenu.SubmenuRoot>
          <ContextMenu.SubmenuTrigger>Move to</ContextMenu.SubmenuTrigger>
          <ContextMenu.Popup>
            <ContextMenu.Item>Archive</ContextMenu.Item>
            <ContextMenu.Item>Trash</ContextMenu.Item>
          </ContextMenu.Popup>
        </ContextMenu.SubmenuRoot>
      </ContextMenu.Popup>
    </ContextMenu.Root>
  );
}
```

### Bind gallery options to signals

```tsx check
import { ContextMenu } from "#/components/ui/context-menu.tsx";
import { signal } from "lumiose";

export function GalleryOptions() {
  const grid = signal(true);
  const sort = signal("name");
  return (
    <>
      <ContextMenu.Root>
        <ContextMenu.Trigger class="gallery" role="group" tabindex={0} aria-label="Gallery">
          Right-click the gallery
        </ContextMenu.Trigger>
        <ContextMenu.Popup aria-label="View options">
          <ContextMenu.CheckboxItem bind:checked={grid}>Show the grid</ContextMenu.CheckboxItem>
          <ContextMenu.RadioGroup bind:value={sort}>
            <ContextMenu.GroupLabel>Sort by</ContextMenu.GroupLabel>
            <ContextMenu.RadioItem value="name">Name</ContextMenu.RadioItem>
            <ContextMenu.RadioItem value="date">Date</ContextMenu.RadioItem>
          </ContextMenu.RadioGroup>
        </ContextMenu.Popup>
      </ContextMenu.Root>
      <p>
        {grid() ? "Grid" : "No grid"}, sorted by {sort()}
      </p>
    </>
  );
}
```

## Anatomy

```tsx
<ContextMenu.Root>
  <ContextMenu.Trigger role="group" tabindex={0} aria-label="Files">
    Right-click a file
  </ContextMenu.Trigger>
  <ContextMenu.Popup aria-label="File actions">
    <ContextMenu.Item />
    <ContextMenu.LinkItem />
    <ContextMenu.CheckboxItem />
    <ContextMenu.Separator />
    <ContextMenu.Group>
      <ContextMenu.GroupLabel />
      <ContextMenu.Item />
    </ContextMenu.Group>
    <ContextMenu.RadioGroup>
      <ContextMenu.GroupLabel />
      <ContextMenu.RadioItem />
    </ContextMenu.RadioGroup>
    <ContextMenu.SubmenuRoot>
      <ContextMenu.SubmenuTrigger />
      <ContextMenu.Popup>…</ContextMenu.Popup>
    </ContextMenu.SubmenuRoot>
  </ContextMenu.Popup>
</ContextMenu.Root>
```

| Part                      | Renders                                                                                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`                    | `<lu-context-menu>`, an element with no box (`display: contents`) around the area and the menu; it opens the menu.                                               |
| `Trigger`                 | `<div>`: the area whose right-click, long press or keys open the menu.                                                                                           |
| `Popup`                   | Menu's `<lu-menu>` with its `<div role="menu" popover="auto" data-side="…" data-align="…">`, anchored to a zero-size `<span aria-hidden="true">` at the pointer. |
| `Item` … `SubmenuTrigger` | Menu's parts, as [Menu](menu.md#anatomy) renders them.                                                                                                           |

Give the top-level `Popup` its own `aria-label` to name the actions it contains.
Inside a `SubmenuRoot`, the popup takes its name from the submenu trigger.

## Headless

```ts
import { ContextMenu } from "@lumiose/ui"; // or "@lumiose/ui/context-menu"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/context-menu.css` entry includes Menu's layout and suppresses the iOS callout over the area.

The `lu.core` layer sets `-webkit-touch-callout: none` to suppress link previews on long press.
While a finger is down in the area, `Root` has `data-pressing` and the layer turns off text
selection in the area and the menu, so the long press opens the menu without selecting a word.
`Root` exposes the pointer position in pixels as `--lu-context-x` and `--lu-context-y`.

Style `:popover-open`, `[data-side]`, `[data-highlighted]`, `[aria-checked]` and
`[aria-disabled]` as in [Menu](menu.md#headless). The [theme](themed-components.md#import-uicss)
uses `lu-menu` on each `Popup` for the surface, items, marks, separators and group labels.
Style the trigger area yourself.

## Keyboard and focus

- Shift+F10 or ContextMenu opens the menu at the bottom of the focused element
  and focuses the first item. If the element extends off screen, the menu opens
  at the viewport edge and flips to fit.
  Right-click or hold one finger still for 500 ms (less than 10px movement) to focus
  the popup. Right-click elsewhere in the area to move it. Right-clicks inside it do nothing.
- The innermost enabled area handles all three gestures. Keep important commands
  available elsewhere too (WCAG 2.5.1).
- [Menu’s keys](menu.md#keyboard-and-focus) apply, including arrows, Home, End and
  typeahead. Enter or Space runs an item. Checkboxes and radio items stay open.
- Escape closes one level. Tab or Shift+Tab closes the menu. Focus returns to its
  previous position unless an outside click focused another control.

## Without JavaScript, and the client script

A right-click shows the browser's own menu. The custom popup stays hidden.
`open`, `onOpenChange` and `bind:open` need an island.

> **Script:** 6.83 kB Brotli in total. Context Menu adds 1.09 kB to Menu.
> The [element](how-it-works.md#lu-context-menu) and Menu load once per page
> without the Lumiose runtime, also in islands.

> **Browser support:**
>
> - **CSS anchor positioning**: Chrome and Edge 125, Firefox 147, Safari 26. Elsewhere the script
>   places the popup at the pointer.
> - **Long press**: iOS fires no `contextmenu` on one, so the script times it; Android's
>   `contextmenu` after a long press is ignored. Lifting the finger runs no item: iOS would
>   otherwise click the item that opened under it.
> - **The ContextMenu key and Shift+F10**: Windows and Linux keyboards; on macOS, only Shift+F10
>   where the keyboard has F10.

## Related

- [Menu](menu.md): the same popup and items, opened by a button.
- [UI components](README.md): the approach, styling and the other components.

## API

### ContextMenu.Root

| Prop           | Type                      | Default |                                                                                                                                                            |
| -------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                 |         | Opens or closes the menu when it changes, in the browser, where it last opened (the window's top start corner at first). Server HTML always starts closed. |
| `onOpenChange` | `(open: boolean) => void` |         | Runs after any open or close, including changes to `open`.                                                                                                 |
| `bind:open`    | `Signal<boolean>`         |         | Combines `open` and `onOpenChange`.                                                                                                                        |
| `disabled`     | `boolean`                 | `false` | The area keeps the browser's own menu.                                                                                                                     |

### ContextMenu.Popup

Menu's [popup props](menu.md#menupopup), from the pointer: `side` (default `"bottom"`), `align`
(default `"start"`), `sideOffset` (default `0`: the popup's corner at the pointer) and
`alignOffset`. It flips when it does not fit.

### The other parts

Each part takes the props of the element it renders (`class`, `style`, `aria-*`, `data-*`, event
handlers, `ref`) and passes them through.

- To open the menu from the keyboard, focus `Trigger` or a control inside it.
  For a standalone area, use `role="group"`, `tabindex={0}` and an `aria-label` that names
  the area. A plain `<div>` does not support an accessible name. If the area already
  contains focusable controls, you can leave the wrapper out of the tab order.
- **The items**: Menu's `Item`, `LinkItem`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Group`,
  `GroupLabel`, `Separator`, `SubmenuRoot` and `SubmenuTrigger`, with
  [Menu's props](menu.md#api): `disabled`, `label`, `closeOnClick`, `checked` and
  `onCheckedChange`, `value` and `onValueChange`, and `bind:`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `SubmenuTrigger`, `Item`, `CheckboxItem`, `RadioItem` | — | A function that forwards props to the native button. |
| `nativeButton` | `SubmenuTrigger`, `Item`, `CheckboxItem`, `RadioItem` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `LinkItem` | — | A function that forwards props to the native link. |
| `render` | `Trigger`, `Popup`, `Group`, `GroupLabel`, `RadioGroup`, `Separator` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
