# Menubar

> Menubar groups application menus such as File, Edit and View into one tab stop. Use the arrow keys to switch menus.

## Examples

```sh
npx lumiose ui add menubar
```

```tsx check
import { Menu } from "#/components/ui/menu.tsx";
import { Menubar } from "#/components/ui/menubar.tsx";

export function EditorMenus() {
  return (
    <Menubar aria-label="Editor">
      <Menu.Root>
        <Menu.Trigger>File</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>New file</Menu.Item>
          <Menu.Item>Open…</Menu.Item>
          <Menu.SubmenuRoot>
            <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
            <Menu.Popup>
              <Menu.Item>Email</Menu.Item>
              <Menu.Item>Copy link</Menu.Item>
            </Menu.Popup>
          </Menu.SubmenuRoot>
        </Menu.Popup>
      </Menu.Root>
      <Menu.Root>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>Undo</Menu.Item>
          <Menu.Item>Redo</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
      <Menu.Root>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Popup>
          <Menu.RadioGroup defaultValue="100">
            <Menu.GroupLabel>Zoom</Menu.GroupLabel>
            <Menu.RadioItem value="75">75%</Menu.RadioItem>
            <Menu.RadioItem value="100">100%</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Root>
    </Menubar>
  );
}
```

### Show save status and word wrap

```tsx check
import { Menu } from "#/components/ui/menu.tsx";
import { Menubar } from "#/components/ui/menubar.tsx";
import { signal } from "lumiose";

export function DocumentMenus() {
  const wrap = signal(false);
  const status = signal("Not saved yet");
  return (
    <>
      <Menubar aria-label="Document">
        <Menu.Root>
          <Menu.Trigger>File</Menu.Trigger>
          <Menu.Popup>
            <Menu.Item onClick={() => status.set("Saved")}>Save</Menu.Item>
          </Menu.Popup>
        </Menu.Root>
        <Menu.Root>
          <Menu.Trigger>Edit</Menu.Trigger>
          <Menu.Popup>
            <Menu.CheckboxItem bind:checked={wrap}>Word wrap</Menu.CheckboxItem>
          </Menu.Popup>
        </Menu.Root>
      </Menubar>
      <p>
        {status()}; word wrap is {wrap() ? "on" : "off"}
      </p>
    </>
  );
}
```

## Anatomy

```tsx
<Menubar>
  <Menu.Root>
    <Menu.Trigger />
    <Menu.Popup>
      <Menu.Item />
      <Menu.SubmenuRoot>
        <Menu.SubmenuTrigger />
        <Menu.Popup>…</Menu.Popup>
      </Menu.SubmenuRoot>
    </Menu.Popup>
  </Menu.Root>
  <Menu.Root>…</Menu.Root>
</Menubar>
```

| Part                       | Renders                                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `Menubar`                  | `<lu-menubar role="menubar" aria-orientation="…" data-orientation="…">`: a row of the menus (a column when vertical). |
| `Menu.Root` inside it      | Menu's `<lu-menu>`, with `role="none"`.                                                                               |
| `Menu.Trigger` inside it   | Menu's `<button popovertarget="…">`, with `role="menuitem"`: an item of the bar.                                      |
| `Menu.Popup` and the items | As in [Menu](menu.md#anatomy).                                                                                        |

Give the bar an `aria-label`. Each `Menu.Trigger` is an item in the WAI-ARIA menubar pattern.

## Headless

```ts
import { Menu, Menubar } from "@lumiose/ui"; // or "@lumiose/ui/menu" and "@lumiose/ui/menubar"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/menubar.css` entry includes Menu's layout and the bar's row or column.

In `lu.core`, the bar is a flex row or a column when vertical. Style `class`,
`[data-orientation]` and `[data-has-submenu-open]` on the bar. Use a class on `Menu.Trigger`
or `[role="menubar"] > [role="none"] > [role="menuitem"]`. The open trigger has
`[aria-expanded="true"]`.

The [theme](themed-components.md#import-uicss) uses `lu-menubar` on `Menubar`
and `lu-menu` on each [Menu.Popup](menu.md#headless). The open trigger uses
`--lu-highlight-foreground` on `--lu-highlight`. The others get an inset focus ring.

## Keyboard and focus

| Key                            | Does                                                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Tab, Shift+Tab                 | Enter and leave the bar, which is one tab stop: the item focused last (the first, if that one goes, is disabled or hidden).      |
| Arrow Right, Arrow Left        | On an item: the next or previous item (Down and Up when vertical; swapped right to left). An open menu follows to the next item. |
| Home, End                      | The first or last item.                                                                                                          |
| A letter                       | The next item whose label starts with it.                                                                                        |
| Arrow Down, Enter, Space       | Open the item's menu on its first item (Arrow Up: the last one). Vertical: the arrow that points at the popup opens it.          |
| Arrow Right, Arrow Left (menu) | On an item that opens no submenu: close the menu and open the next or previous one. Vertical: the arrow pointing back closes it. |
| Escape                         | Closes the menu (a submenu first) and returns to its item.                                                                       |

- **The pointer**: a click opens or closes a menu; once one is open, hovering another item opens
  its menu instead. Inside a menu, Menu's rules apply: hover highlights, submenus open on hover.
- **Focus** returns to the item when its menu closes, as in Menu. Disabled triggers are skipped.

## Without JavaScript, and the client script

Without the script, every trigger is a tab stop. Enter, Space or a click opens its menu through
`popovertarget`. The browser handles outside clicks and Escape.

> **Script:** 6.87 kB Brotli in total. Menubar adds 1.12 kB to Menu.
> The [bar](how-it-works.md#lu-menubar) and Menu load once per page without the
> Lumiose runtime, also in islands.

> **Browser support:** As for [Menu](menu.md#without-javascript-and-the-client-script): popovers everywhere current, CSS anchor positioning in
> Chrome and Edge 125, Firefox 147, Safari 26 (elsewhere the script places the popups).

## Related

- [Menu](menu.md): one menu, opened by a button.
- [Navigation Menu](navigation-menu.md): site navigation with panels of links.
- [UI components](README.md): the approach, styling and the other components.

## API

### Menubar

| Prop          | Type                         | Default        |                                                                                                                                                     |
| ------------- | ---------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Which way the items run. Vertical: Arrow Up and Down move between them, the arrow that points at a popup opens it, and popups go at the inline end. |
| `loopFocus`   | `boolean`                    | `true`         | Whether the arrows wrap from the last item to the first and back.                                                                                   |

Every other prop passes through to `<lu-menubar>`: `class`, `style`, `aria-label`, `data-*`.

### The menus

Each `Menu.Root` keeps [Menu's props](menu.md#api): `open`, `onOpenChange` and `bind:open` per
menu, and its items' `bind:checked` and `bind:value`. `disabled` on a `Menu.Trigger` takes the menu
out of the bar: no focus, no opening.

**Differences from Base UI's Menubar.** No `modal` (the page stays scrollable and usable while a
menu is open) and no `disabled` on the bar: disable each trigger instead. No `render`.
