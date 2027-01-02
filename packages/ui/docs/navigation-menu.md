# Navigation Menu

> Navigation Menu groups site links into panels. Visitors can open one panel at a time by clicking, hovering or using the keyboard.

## Examples

```sh
npx lumiose ui add navigation-menu
```

```tsx check
import { NavigationMenu } from "#/components/ui/navigation-menu.tsx";

export function MainNavigation() {
  return (
    <NavigationMenu.Root aria-label="Main">
      <NavigationMenu.List>
        <NavigationMenu.Item>
          <NavigationMenu.Trigger>
            Products <NavigationMenu.Icon />
          </NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <ul>
              <li>
                <NavigationMenu.Link href="#analytics">Analytics</NavigationMenu.Link>
              </li>
              <li>
                <NavigationMenu.Link href="#automation">Automation</NavigationMenu.Link>
              </li>
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Trigger>
            Learn <NavigationMenu.Icon />
          </NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <ul>
              <li>
                <NavigationMenu.Link href="#guides">Guides</NavigationMenu.Link>
              </li>
              <li>
                <NavigationMenu.Link href="#blog">Blog</NavigationMenu.Link>
              </li>
            </ul>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Link href="#pricing" active>
            Pricing
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
}
```

### Track the open panel in an island

```tsx check
import { NavigationMenu } from "#/components/ui/navigation-menu.tsx";
import { signal } from "lumiose";

export function SiteNavigation() {
  const open = signal<string | null>(null);
  return (
    <>
      <NavigationMenu.Root aria-label="Site" bind:value={open}>
        <NavigationMenu.List>
          <NavigationMenu.Item value="docs">
            <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <NavigationMenu.Link href="#start">Getting started</NavigationMenu.Link>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
          <NavigationMenu.Item value="community">
            <NavigationMenu.Trigger>Community</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <NavigationMenu.Link href="#forum">Forum</NavigationMenu.Link>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        </NavigationMenu.List>
      </NavigationMenu.Root>
      <p>Open: {open() ?? "none"}</p>
    </>
  );
}
```

## Anatomy

```tsx
<NavigationMenu.Root>
  <NavigationMenu.List>
    <NavigationMenu.Item>
      <NavigationMenu.Trigger>
        <NavigationMenu.Icon />
      </NavigationMenu.Trigger>
      <NavigationMenu.Content>
        <NavigationMenu.Link />
      </NavigationMenu.Content>
    </NavigationMenu.Item>
    <NavigationMenu.Item>
      <NavigationMenu.Link />
    </NavigationMenu.Item>
  </NavigationMenu.List>
</NavigationMenu.Root>
```

| Part      | Renders                                                                                                    |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `Root`    | `<nav data-orientation="…">` inside `<lu-navigation-menu>`, an element with no box; a `<div>` when nested. |
| `List`    | `<ul>` of the items.                                                                                       |
| `Item`    | `<li data-value="…">`: a trigger with its content, or a link.                                              |
| `Trigger` | `<button type="button" popovertarget="…">`; `aria-expanded` follows its content where the script runs.     |
| `Icon`    | `<span aria-hidden="true">` inside the trigger, such as a chevron.                                         |
| `Content` | `<div popover="auto" data-side="…" data-align="…">` of links, anchored to its trigger.                     |
| `Link`    | `<a>`; `aria-current="page"` and `data-active` when `active`.                                              |

Give `Root` an `aria-label` ("Main") when the page has more than one `<nav>`. A `Root` inside a
`Content` is a nested menu: a `<div>`, inside its parent's landmark. Focus, the pointer or a click
in it keep its parent's content open.

## Headless

```ts
import { NavigationMenu } from "@lumiose/ui"; // or "@lumiose/ui/navigation-menu"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/navigation-menu.css` entry places each content next to its trigger.

The `lu.core` rules share [Popover’s](popover.md#headless) and Menu’s CSS anchor placement
and flips. Style `class`, `[aria-expanded="true"]` on triggers, `[aria-current="page"]` and
`[data-active]` on links, and `:popover-open`, `[data-side]` and `[data-align]` on panels.
`[data-activation-direction]` gives the new trigger’s position relative to the previous
one (`left`, `right`, `up`, `down`). It’s absent on first open.

The [theme](themed-components.md#import-uicss) uses `lu-navigation-menu` on `Root`.
Triggers and links form a row or vertical column of 36px targets. The current page
has an underline and a decorative `--lu-accent` square. Open triggers fill and their
icons turn. Panels fade and slide in. Links in the panel use `--lu-highlight-foreground`
on `--lu-highlight` on hover or focus.

```css
.panel {
  transition:
    opacity 150ms,
    translate 150ms,
    overlay 150ms allow-discrete,
    display 150ms allow-discrete;
}
.panel:not(:popover-open) {
  opacity: 0;
}
@starting-style {
  .panel[data-activation-direction="right"]:popover-open {
    translate: 1rem 0;
  }
}
```

## Keyboard and focus

Follow the WAI-ARIA disclosure navigation pattern. Links keep their native roles and behaviour.

- Tab and Shift+Tab visit each trigger and link. Tab from an open trigger enters its panel.
  Moving focus outside the item closes the panel.
- Enter, Space or a click toggles the panel. Escape closes it and refocuses its trigger.
- Right and Left move between top-level items (reversed in RTL). Use Down and Up
  when vertical. Home and End go to the first and last items.
- Down on a trigger opens on its first link (Right when vertical).
  Down and Up move between panel links.
- Hover waits for `delay` unless another panel is open. Crossing another trigger on
  the way to a panel gives you 300 ms to reach it. Leaving starts `closeDelay`
  unless a click pinned the panel.
- A main-button press outside or opening another layer closes the panel.
  Right-clicks and presses in a toast leave it open.

## Without JavaScript, and the client script

Links work and each trigger opens its content with `popovertarget`.
The native auto popover closes the others.
Escape or an outside click dismisses it. `value`, `onValueChange` and `bind:value` need an island.

> **Script:** 5.01 kB Brotli.
> The [navigation element](how-it-works.md#lu-navigation-menu) adds hover, arrow keys and
> focus dismissal once per page without the Lumiose runtime, also in islands.

> **Browser support:**
>
> - **Popovers and `popovertarget`**: every current browser.
> - **CSS anchor positioning**: Chrome and Edge 125, Firefox 147, Safari 26. Elsewhere the script
>   places the contents next to their triggers.
> - **Exit animations** that keep a content in the top layer (`overlay`) are Chromium-only.

## Related

- [Menubar](menubar.md): a bar of application menus, with the menu roles.
- [Popover](popover.md): one popup anchored to its trigger.
- [UI components](README.md): the approach, styling and the other components.

## API

### NavigationMenu.Root

| Prop            | Type                              | Default        |                                                                                                                     |
| --------------- | --------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- |
| `value`         | `string \| null`                  |                | The `value` of the item whose content is open, or `null`; opens or closes them when it changes, in the browser.     |
| `defaultValue`  | `string \| null`                  | `null`         | The item open at first, in the browser, when `value` is left out.                                                   |
| `onValueChange` | `(value: string \| null) => void` |                | Called after a content opens (its item's `value`) or the open one closes (`null`), whatever did it.                 |
| `bind:value`    | `Signal<string \| null>`          |                | Combines `value` and `onValueChange`.                                                                               |
| `delay`         | `number`                          | `50`           | How long the pointer rests on a trigger before its content opens, in milliseconds.                                  |
| `closeDelay`    | `number`                          | `50`           | How long after the pointer leaves an item its content closes, in milliseconds (300 while it heads for the content). |
| `orientation`   | `"horizontal" \| "vertical"`      | `"horizontal"` | Which way the items run: vertical moves with Arrow Up and Down and places contents at the inline end.               |

Server HTML always starts closed: a popover only opens from its trigger or script.

### NavigationMenu.Item

| Prop    | Type     | Default        |                                         |
| ------- | -------- | -------------- | --------------------------------------- |
| `value` | `string` | a generated id | The value `Root`'s `value` names it by. |

### NavigationMenu.Content

| Prop          | Type                                                                       | Default                                   |                                                 |
| ------------- | -------------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| `side`        | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` | `"bottom"` (`"inline-end"` when vertical) | The trigger's side it goes on; it flips to fit. |
| `align`       | `"start" \| "center" \| "end"`                                             | `"center"` (`"start"` when vertical)      | How it aligns with the trigger along that side. |
| `sideOffset`  | `number`                                                                   |                                           | The gap to the trigger, in CSS pixels.          |
| `alignOffset` | `number`                                                                   |                                           | A shift along the side, in CSS pixels.          |

### NavigationMenu.Link

| Prop           | Type      | Default |                                                                               |
| -------------- | --------- | ------- | ----------------------------------------------------------------------------- |
| `active`       | `boolean` | `false` | The link to the current page: `aria-current="page"`.                          |
| `closeOnClick` | `boolean` | `false` | Whether following it closes the open content (every level, in a nested menu). |

### The other parts

Each part takes the props of the element it renders (`class`, `style`, `aria-*`, `data-*`, event
handlers) and passes them through: `href` and `target` on a `Link`, `disabled` and `id` on a
`Trigger`. A `Content` keeps its own `id`, which its trigger points at (see [Ids](README.md#ids)).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Link` | — | A function that forwards props to the native link. |
| `render` | `Icon`, `Content` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's NavigationMenu.** Each `Content` is its own popover in the top layer,
anchored to its trigger: there is no shared `Viewport`, `Popup`, `Positioner`, `Portal`,
`Backdrop` or `Arrow`, and so no `--popup-width` and `--popup-height` to animate one box between
contents. `data-activation-direction` lets a content slide in from where the previous one was. No
`actionsRef`, `onOpenChangeComplete`, `keepMounted`.
