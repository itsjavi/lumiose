# Menu

> Menu opens a list of actions and links from a button. Group related commands in submenus or let people change settings with checkboxes and radio items.

## Examples

```sh
npx lumiose ui add menu
```

```tsx check
import { Menu } from "#/components/ui/menu.tsx";

export function ProjectMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger>Project</Menu.Trigger>
      <Menu.Popup>
        <Menu.LinkItem href="/settings">Settings</Menu.LinkItem>
        <Menu.LinkItem href="/members">Members</Menu.LinkItem>
        <Menu.Separator />
        <Menu.SubmenuRoot>
          <Menu.SubmenuTrigger>Export</Menu.SubmenuTrigger>
          <Menu.Popup>
            <Menu.LinkItem href="/export.csv" download>
              CSV
            </Menu.LinkItem>
            <Menu.LinkItem href="/export.json" download>
              JSON
            </Menu.LinkItem>
          </Menu.Popup>
        </Menu.SubmenuRoot>
      </Menu.Popup>
    </Menu.Root>
  );
}
```

### Change editor settings

In an island, `bind:checked={wrap}` combines `checked={wrap()}` and
`onCheckedChange={(next) => wrap.set(next)}`. Use `bind:value` the same way on a radio group.

```tsx check
import { Menu } from "#/components/ui/menu.tsx";
import { signal } from "lumiose";

export function EditorMenu() {
  const formatted = signal(0);
  const wrap = signal(true);
  const indent = signal("spaces");
  return (
    <>
      <Menu.Root>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Popup align="end">
          <Menu.Item onClick={() => formatted.set(formatted() + 1)}>Format document</Menu.Item>
          <Menu.Item disabled>Fold all</Menu.Item>
          <Menu.Separator />
          <Menu.CheckboxItem bind:checked={wrap}>Wrap lines</Menu.CheckboxItem>
          <Menu.RadioGroup bind:value={indent}>
            <Menu.GroupLabel>Indent with</Menu.GroupLabel>
            <Menu.RadioItem value="spaces">Spaces</Menu.RadioItem>
            <Menu.RadioItem value="tabs">Tabs</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Root>
      <p>
        Formatted {formatted()} times, lines {wrap() ? "wrap" : "do not wrap"}, indent with{" "}
        {indent()}.
      </p>
    </>
  );
}
```

## Anatomy

```tsx
<Menu.Root>
  <Menu.Trigger />
  <Menu.Popup>
    <Menu.Item />
    <Menu.LinkItem />
    <Menu.CheckboxItem />
    <Menu.Separator />
    <Menu.Group>
      <Menu.GroupLabel />
      <Menu.Item />
    </Menu.Group>
    <Menu.RadioGroup>
      <Menu.GroupLabel />
      <Menu.RadioItem />
    </Menu.RadioGroup>
    <Menu.SubmenuRoot>
      <Menu.SubmenuTrigger />
      <Menu.Popup>…</Menu.Popup>
    </Menu.SubmenuRoot>
  </Menu.Popup>
</Menu.Root>
```

| Part             | Renders                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`           | `<lu-menu>`, an element with no box (`display: contents`) that holds the menu's state and adds the keyboard contract.                                |
| `Trigger`        | `<button type="button" popovertarget="…" aria-haspopup="menu">`; `aria-expanded` follows the menu once the script runs.                              |
| `Popup`          | `<div role="menu" popover="auto" tabindex="-1" data-side="…" data-align="…">`, labelled by its trigger; `popover="manual"` once the script opens it. |
| `Item`           | `<button type="button" role="menuitem">`: a command.                                                                                                 |
| `LinkItem`       | `<a role="menuitem">`: a link.                                                                                                                       |
| `CheckboxItem`   | `<button type="button" role="menuitemcheckbox" aria-checked="…">`                                                                                    |
| `Separator`      | `<div role="separator">`                                                                                                                             |
| `Group`          | `<div role="group">`, labelled by its `GroupLabel`.                                                                                                  |
| `GroupLabel`     | `<div role="presentation">`, which names its `Group` or `RadioGroup`.                                                                                |
| `RadioGroup`     | `<div role="group">` of radio items, one of them checked.                                                                                            |
| `RadioItem`      | `<button type="button" role="menuitemradio" value="…" aria-checked="…">`                                                                             |
| `SubmenuRoot`    | `<lu-menu>` for a submenu, inside a `Popup`.                                                                                                         |
| `SubmenuTrigger` | `<button type="button" role="menuitem" popovertarget="…" aria-haspopup="menu">`: an item of the parent menu.                                         |

Put items, groups and separators inside `Popup`, radio items in `RadioGroup`.
Nest `SubmenuRoot` with its own trigger and popup inside a parent `Popup` at any depth.

## Headless

```ts
import { Menu } from "@lumiose/ui"; // or "@lumiose/ui/menu"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/menu.css` entry places the popup next to its trigger and stacks the items.

In `lu.core`, popups and groups use a single grid column with flex items.
Style `class` and the following states.

- Use `:popover-open`, `data-side` and `data-align` on popups. The script sets
  `data-anchor-hidden` when the trigger scrolls out of view. Triggers have
  `[aria-expanded="true"]` while open. `sideOffset` and `alignOffset` set `--lu-side-offset` and `--lu-align-offset`.
- Items expose `[data-highlighted]` for pointer or keyboard focus, `:focus-visible`,
  `[aria-disabled="true"]` and `[aria-checked="true"]`.
- Target separators with `[role="separator"]`, groups with `[role="group"]` and labels
  with `[role="presentation"]`.

The [theme](themed-components.md#import-uicss) uses `lu-menu` on every `Popup`.
[Shared item styles](themed-components.md#the-components) in `items.css` invert the
focused row edge to edge, dim disabled items and style marks, separators and group labels.
The popup uses `--lu-` colours, submenu arrows, a fade and a 4px gap. Outside a Menubar,
`Trigger` uses `lu-button` and accepts `variant="primary"`, `"secondary"` or `"destructive"`.

```css
.menu {
  min-inline-size: 10rem;
  padding: 0.25rem;
  border: 1px solid #d4d4d8;
  border-radius: 0.5rem;
  box-shadow: 0 10px 30px -10px rgb(0 0 0 / 0.35);
  --lu-side-offset: 4px;
}
.menu [role^="menuitem"] {
  padding: 0.375rem 0.5rem;
  border: 0;
  border-radius: 0.25rem;
  background: none;
  font: inherit;
}
.menu [data-highlighted]:not([aria-disabled="true"]) {
  background: var(--lu-highlight, var(--lu-primary));
  color: var(--lu-highlight-foreground, var(--lu-primary-foreground));
}
.menu [aria-disabled="true"] {
  color: var(--lu-muted-foreground);
}
.menu [aria-checked="true"]::before {
  content: "";
  inline-size: 0.875rem;
  block-size: 0.875rem;
  mask: var(--lu-icon-check) center / contain no-repeat;
  background: currentColor;
}
```

## Keyboard and focus

Follow the [Menu Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
and Base UI where it leaves a choice.

- Enter, Space or Down opens on the first enabled item. Up opens on the last.
  Up and Down move between items and wrap by default. Home and End go to the ends.
- Type a prefix to jump to the next match. Keys within 750 ms combine, including Space.
  Disabled items stay reachable by arrows and typeahead.
- Enter or Space activates an item, including a link. Commands close all menus before
  `onClick` so a dialog can return focus to the trigger. Checkboxes and radios stay open.
- Right opens a submenu on its first item, or a menu in a vertical Toolbar or Menubar.
  Left closes a submenu and refocuses its trigger. Reverse these keys in RTL.
- Escape closes one level. Tab and Shift+Tab close all levels. Focus returns to the
  trigger without scrolling, then Tab moves on. An outside control you click keeps focus.
- Press the trigger with the mouse to open. Release on an item to run it or outside to
  close. Pointer opening focuses the popup until a key or hover highlights an item.
  Leaving the items clears the highlight.
- Hover a submenu trigger for 100 ms to open it. Crossing other items toward the submenu
  keeps it open. Clicking the parent closes its submenus. A main-button click outside
  closes everything. Right and middle clicks and a second finger leave it open.

## Without JavaScript, and the client script

`popovertarget` opens the menu. Escape and any outside click close it. Tab visits
each item and links work. Escape inside a submenu leaves focus on the page, so Tab
starts over from the top. Commands need JavaScript. Use `open`, `onOpenChange`,
`bind:open`, `bind:checked` and `bind:value` in an island.

> **Script:** 5.74 kB Brotli.
> The [menu element](how-it-works.md#lu-menu) adds focus, keys, pointer handling,
> selection and dismissal once per page without the Lumiose runtime, also in islands.

> **Browser support:**
>
> - **Popovers and `popovertarget`**: Chrome and Edge 114, Firefox 125, Safari 17.
> - **CSS anchor positioning** places the popup: Chrome and Edge 125, Firefox 147, Safari 26
>   (partial support, full support in Safari 27). Elsewhere the client script places the popup with the same sides,
>   alignment, offsets and flips; without JavaScript it shows where the browser shows any popover,
>   in the middle of the viewport, and still works. Safari 27.0 places a submenu a page scroll away
>   from its trigger, out of view on a scrolled page: there the script places submenus too.
> - **`showPopover({ source })`**, which ties a popup the script opens to its trigger: Chrome 137, Firefox 144, Safari 26. Older browsers open it the same way.
> - **`CloseWatcher`**, for the Android back gesture on a menu opened by a click, a tap or a key:
>   Chrome 126, Firefox 149. Escape is handled on its own in every browser, one layer at a time.
> - **Exit animations** that keep the popup in the top layer while it fades (`overlay`) are
>   Chromium-only.

## Related

- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Dialog](dialog.md): a menu item can open one; focus returns to the menu's trigger when it
  closes.
- [Islands](https://lumiose.dev/docs/concepts/islands/): running a component in the
  browser, for `open`, `onOpenChange` and the `bind:` props.
- [JSX](https://lumiose.dev/docs/concepts/jsx/): `bind:`, native events with `on:` and
  `ref`.

## API

### Menu.Root

| Prop           | Type                      | Default |                                                              |
| -------------- | ------------------------- | ------- | ------------------------------------------------------------ |
| `open`         | `boolean`                 |         | Controls the menu in the browser. Server HTML starts closed. |
| `onOpenChange` | `(open: boolean) => void` |         | Runs after any open or close, including changes to `open`.   |
| `bind:open`    | `Signal<boolean>`         |         | Combines `open` and `onOpenChange`.                          |
| `loopFocus`    | `boolean`                 | `true`  | Wraps arrows at either end.                                  |

Without `open`, `onOpenChange` or `bind:open` the menu keeps its own state. A menu opened from the
server HTML before its island hydrated stays open, and `onOpenChange(true)` tells the signal.
`Menu.SubmenuRoot` takes the same props, for its submenu.

### Menu.Popup

| Prop          | Type                                                                       | Default                                 |                                                                      |
| ------------- | -------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------- |
| `side`        | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` | `"bottom"`, `"inline-end"` in a submenu | The trigger's side the popup goes on. It flips when it does not fit. |
| `align`       | `"start" \| "center" \| "end"`                                             | `"start"`                               | How the popup aligns with the trigger along that side.               |
| `sideOffset`  | `number`                                                                   |                                         | Gap from the trigger in CSS pixels.                                  |
| `alignOffset` | `number`                                                                   |                                         | Shift away from the aligned edge in CSS pixels.                      |

### Menu.Item

| Prop           | Type                          | Default |                                                                                              |
| -------------- | ----------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `onClick`      | `(event: MouseEvent) => void` |         | Runs on click, Enter or Space after closing and restoring focus by default.                  |
| `disabled`     | `boolean`                     | `false` | Unavailable (`aria-disabled`): the arrows and typeahead still reach it, but it does not run. |
| `label`        | `string`                      |         | Overrides the item text for typeahead.                                                       |
| `closeOnClick` | `boolean`                     | `true`  | Whether running the item closes the menu.                                                    |

### Menu.LinkItem

| Prop           | Type      | Default |                                                                                                   |
| -------------- | --------- | ------- | ------------------------------------------------------------------------------------------------- |
| `href`         | `string`  |         | Where the link goes. A Ctrl, Cmd or Shift click, or a link with `download`, leaves the menu open. |
| `label`        | `string`  |         | Text for typeahead.                                                                               |
| `closeOnClick` | `boolean` | `true`  | Closes on navigation because layout menus survive client navigation. Base UI defaults to open.    |

### Menu.CheckboxItem

| Prop              | Type                         | Default |                                                                              |
| ----------------- | ---------------------------- | ------- | ---------------------------------------------------------------------------- |
| `checked`         | `boolean`                    |         | Checks or unchecks the item when it changes. Pair it with `onCheckedChange`. |
| `defaultChecked`  | `boolean`                    | `false` | Whether it starts checked when `checked` is left out.                        |
| `onCheckedChange` | `(checked: boolean) => void` |         | Called after a click, Enter or Space checks or unchecks it.                  |
| `bind:checked`    | `Signal<boolean>`            |         | Combines `checked` and `onCheckedChange`.                                    |
| `disabled`        | `boolean`                    | `false` | Unavailable: it can be highlighted, but it does not toggle.                  |
| `label`           | `string`                     |         | Text for typeahead.                                                          |
| `closeOnClick`    | `boolean`                    | `false` | Whether toggling it closes the menu.                                         |

### Menu.RadioGroup

| Prop            | Type                      | Default |                                                           |
| --------------- | ------------------------- | ------- | --------------------------------------------------------- |
| `value`         | `string`                  |         | Checks the matching item. Pair with `onValueChange`.      |
| `defaultValue`  | `string`                  |         | The radio item checked at first when `value` is left out. |
| `onValueChange` | `(value: string) => void` |         | Reports the item checked by click, Enter or Space.        |
| `bind:value`    | `Signal<string>`          |         | Combines `value` and `onValueChange`.                     |

### Menu.RadioItem

| Prop           | Type      | Default |                                                            |
| -------------- | --------- | ------- | ---------------------------------------------------------- |
| `value`        | `string`  |         | Required: the value its group takes when it is checked.    |
| `disabled`     | `boolean` | `false` | Unavailable: it can be highlighted, but it is not checked. |
| `label`        | `string`  |         | Text for typeahead.                                        |
| `closeOnClick` | `boolean` | `false` | Whether checking it closes the menu.                       |

### Menu.SubmenuTrigger

| Prop       | Type      | Default |                                                                    |
| ---------- | --------- | ------- | ------------------------------------------------------------------ |
| `disabled` | `boolean` | `false` | Unavailable: it can be highlighted, but its submenu does not open. |
| `label`    | `string`  |         | The text typeahead matches in the parent menu.                     |

### The other parts

Native props pass through, including `class`, `style`, `aria-*`, `data-*`, events and `ref`.
Override `type`, `tabindex`, `aria-labelledby`, `data-side` or `data-align`. Your styles
follow the anchor. Parts keep their roles, anchor, `popovertarget` and [id links](README.md#ids)
between triggers and popups and between labels and groups.

- `Trigger` accepts `disabled`. The browser infers `aria-expanded` until the script sets it.
- `Group` and `RadioGroup` use `aria-labelledby` while `GroupLabel` renders.
  Otherwise provide `aria-label`.
- `Separator` accepts `aria-orientation` and defaults to horizontal.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `SubmenuTrigger`, `Item`, `CheckboxItem`, `RadioItem` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `SubmenuTrigger`, `Item`, `CheckboxItem`, `RadioItem` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `LinkItem` | — | A function that forwards props to the native link. |
| `render` | `Popup`, `Group`, `GroupLabel`, `RadioGroup`, `Separator` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Menu.** The top layer and CSS anchors replace `Portal`,
`Positioner`, `Backdrop` and `Arrow`. Set placement on `Popup`. Pages scroll under open
menus, popups follow their triggers and outside presses reach the page. Native buttons
respond to Enter and Space without script. Use `[aria-checked="true"]` for indicators.
Only submenus open on hover and the 100 ms delay is fixed. No `modal`, `openOnHover`,
`closeParentOnClick`, detached `handle` or `payload`, `actionsRef`.
