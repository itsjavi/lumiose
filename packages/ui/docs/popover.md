# Popover

> Popover opens a panel next to a button and keeps the rest of the page usable. Set `modal` to keep interaction inside the panel.

## Examples

```sh
npx lumiose ui add popover
```

```tsx check
import { Popover } from "#/components/ui/popover.tsx";

export function Notifications() {
  return (
    <Popover.Root>
      <Popover.Trigger>Notifications</Popover.Trigger>
      <Popover.Popup align="start">
        <Popover.Title>Notifications</Popover.Title>
        <Popover.Description>You are all caught up.</Popover.Description>
        <footer role="none">
          <Popover.Close>Close</Popover.Close>
        </footer>
      </Popover.Popup>
    </Popover.Root>
  );
}
```

### Follow the open state

In an island, `bind:open={open}` combines `open={open()}` and
`onOpenChange={(next) => open.set(next)}`. Opening from a signal still uses the
trigger as the anchor and invoker.

```tsx check
import { Popover } from "#/components/ui/popover.tsx";
import { signal } from "lumiose";

export function Filters() {
  const open = signal(false);
  return (
    <>
      <Popover.Root bind:open={open}>
        <Popover.Trigger>Filters</Popover.Trigger>
        <Popover.Popup side="right" sideOffset={8}>
          <Popover.Title>Filters</Popover.Title>
        </Popover.Popup>
      </Popover.Root>
      <p>{open() ? "Choosing filters…" : "All items"}</p>
    </>
  );
}
```

### Open a profile on hover

```tsx check
import { Popover } from "#/components/ui/popover.tsx";

export function HoverProfile() {
  return (
    <Popover.Root>
      <Popover.Trigger openOnHover delay={200}>
        Ada Lovelace
      </Popover.Trigger>
      <Popover.Popup sideOffset={8}>
        <Popover.Title>Ada Lovelace</Popover.Title>
        <Popover.Description>Wrote the first published program.</Popover.Description>
      </Popover.Popup>
    </Popover.Root>
  );
}
```

### Edit a name in a modal popover

Add the text field with `npx lumiose ui add input`.

```tsx check
import { Popover } from "#/components/ui/popover.tsx";
import { Input } from "#/components/ui/input.tsx";

export function RenameFile() {
  return (
    <Popover.Root modal>
      <Popover.Trigger>Rename</Popover.Trigger>
      <Popover.Popup align="start" sideOffset={8}>
        <Popover.Title>Rename the file</Popover.Title>
        <label>
          Name <Input value="report.pdf" />
        </label>
        <footer role="none">
          <Popover.Close variant="primary">Done</Popover.Close>
        </footer>
      </Popover.Popup>
    </Popover.Root>
  );
}
```

## Anatomy

```tsx
<Popover.Root>
  <Popover.Trigger />
  <Popover.Popup>
    <Popover.Title />
    <Popover.Description />
    <Popover.Close />
  </Popover.Popup>
</Popover.Root>
```

| Part          | Renders                                                                                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`        | No element. Holds the state and the ids the other parts share.                                                                                                              |
| `Trigger`     | `<button type="button" popovertarget="…" aria-haspopup="dialog">`, with an `anchor-name` in its `style`.                                                                    |
| `Popup`       | `<div popover="auto" role="dialog" data-side="…" data-align="…">`, labelled by its `Title` and described by its `Description`; `popover="manual"` once the script opens it. |
| `Title`       | `<h2>`, which names the popup.                                                                                                                                              |
| `Description` | `<p>`, which describes it.                                                                                                                                                  |
| `Close`       | `<button type="button" popovertarget="…" popovertargetaction="hide">`.                                                                                                      |

With `modal`, the `Trigger` is a `<button command="show-modal" commandfor="…">`, the `Popup` a
`<dialog closedby="any" data-side="…" data-align="…">` and the `Close` a
`<button command="close" commandfor="…">`.

As in Base UI the dialog is non-modal by default. A nested `Popover.Root` opens on top.

## Headless

```ts
import { Popover } from "@lumiose/ui"; // or "@lumiose/ui/popover"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/popover.css` entry places the popup next to its trigger.

It shares Tooltip’s `lu.core` rules for CSS anchor positioning, flips and
`position-visibility: anchors-visible`.

Style `class`, `:popover-open` (modal `[open]`), `[aria-expanded]` on the trigger and
`::backdrop` (transparent by default for modals). A flip preserves the requested
`data-side` and `data-align`. Use `[data-side]` and `[data-align]` for styling. Props override `--lu-side-offset` and
`--lu-align-offset`.

The [theme](themed-components.md#import-uicss) uses `lu-popover` on `Popup` for a 4px gap,
a fade and `--lu-` colours. It styles the title, description and `<footer role="none">`.
`Trigger` and `Close` use `lu-button` with optional `variant="primary"`, `"secondary"` or `"destructive"`.

```css
.popover {
  --lu-side-offset: 6px;
  padding: 0.75rem;
  border: 1px solid #d4d4d8;
  border-radius: 0.5rem;
  box-shadow: 0 10px 30px -10px rgb(0 0 0 / 0.35);
}
```

## Keyboard and focus

- Enter or Space toggles the popup. Focus moves to the first tab stop, respecting
  checked radios and roving focus. The popup itself takes focus on touch or when it has no tab stops.
- Tab past the popup closes it and moves on from the trigger, even if it comes last.
  Shift+Tab back to the trigger or moving into a toast keeps it open.
- Escape closes one layer, even inside a dialog, unless it ends input composition.
  A main-button press outside or opening an unrelated popover closes it too.
  Right-clicks, second touches and presses in nested popovers leave it open.
- Closing by any means closes nested popovers, menus and dialogs. Focus returns to
  the trigger without scrolling unless another control received the outside click.
- Hover leaves focus alone, including on close unless focus entered the popup.
  Escape works with the pointer still on the popup (WCAG 1.4.13).
- `modal` keeps Tab and Shift+Tab inside. Put popovers inside a modal dialog’s `Popup`
  since everything outside is inert. `modal="trap-focus"` only loops focus. A radio
  group or roving toolbar counts as one stop. Scrolling and outside presses still
  reach the page, and an outside press closes the popup.

## Without JavaScript, and the client script

Native buttons, Escape, any outside press and CSS placement work in server HTML.
Modals use invoker commands and `closedby` with [Dialog’s fallback](how-it-works.md#native-dialogs).
`open`, `onOpenChange` and `bind:open` need an island.

The script handles focus, `aria-expanded` and manual dismissal, including Android’s back
gesture. Menu, Combobox and Tooltip share dismissal or placement code. Fallback placement
accounts for CSS `zoom` on the popup and ancestors and updates on scroll and resize.
Opening on hover needs JavaScript. Only `openOnHover` loads [Preview Card’s](preview-card.md) hover timing.

> **Script:** 4.24 kB Brotli. `openOnHover` adds 0.96 kB.
> The modules load once per page without the Lumiose runtime, also in islands.

> **Browser support:**
>
> - **Popover and `popovertarget`**: every current browser (Baseline 2024).
> - **Invoker commands and `closedby`** (a modal popover): Chrome and Edge 135, Firefox 144, Safari 26.2 for
>   commands; Chrome 134 and Firefox 141 for `closedby`. Elsewhere Dialog's script stands in.
> - **CSS anchor positioning**: Chrome and Edge 125, Firefox 147, Safari 26. Elsewhere the client
>   script places the popup; without JavaScript there it opens in the middle of the viewport.
>   Safari 27.0 places a popup whose trigger is in a fixed box (a dialog, another popover) a page
>   scroll away on a scrolled page: there the script places it too.
> - Safari and Firefox do not follow a trigger moved by a CSS `transform`.

## Related

- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Tooltip](tooltip.md): a short tip on hover or focus, with the same placement props.
- [Dialog](dialog.md): a modal popup.

## API

### Popover.Root

| Prop           | Type                      | Default |                                                                                                                                                                      |
| -------------- | ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                 |         | Controls the popover in the browser. Server HTML starts closed.                                                                                                      |
| `onOpenChange` | `(open: boolean) => void` |         | Runs after any open or close, including changes to `open`.                                                                                                           |
| `bind:open`    | `Signal<boolean>`         |         | Combines `open` and `onOpenChange`.                                                                                                                                  |
| `modal`        | `boolean \| "trap-focus"` | `false` | A modal popover: the page behind it is inert and does not scroll, focus stays inside, and a press outside or Escape closes it. `"trap-focus"` only keeps Tab inside. |

### Popover.Trigger

| Prop          | Type      | Default |                                                                                                                                                          |
| ------------- | --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openOnHover` | `boolean` | `false` | A mouse or pen resting on the trigger opens the popover too, and it closes once the pointer has left the trigger and the popup. Not for a modal popover. |
| `delay`       | `number`  | `300`   | With `openOnHover`: how long the pointer rests on the trigger before the popover opens, in ms.                                                           |
| `closeDelay`  | `number`  | `0`     | With `openOnHover`: how long the popover stays open after the pointer leaves, in ms (at least 100 ms to cross the gap to the popup).                     |

Click after hovering to keep the popup open until dismissed. A tap, Enter or Space still
opens it. The pointer can cross the gap at any speed inside the triangle between its
exit point and the popup’s near edge (Base UI’s safe polygon). Stopping or turning
away lets the popup close.

### Popover.Popup

| Prop          | Type                                                                       | Default    |                                                                                                |
| ------------- | -------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `side`        | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` | `"bottom"` | The trigger's side the popup goes on. `inline-start` and `inline-end` follow `dir`.            |
| `align`       | `"start" \| "center" \| "end"`                                             | `"center"` | How the popup lines up with the trigger along that side.                                       |
| `sideOffset`  | `number`                                                                   | `0`        | Gap from the trigger in CSS pixels.                                                            |
| `alignOffset` | `number`                                                                   | `0`        | A shift along the side, in CSS pixels: away from the aligned edge, or right/down when centred. |

If the popup cannot fit, it flips. If neither left nor right fits, it tries below or above.
A tall popup scrolls in the available space below, or above if less than 8rem remains
below. Without CSS anchors the script sets `--lu-available-height` for the theme’s height
limits. Scrolling the trigger out of the page or a scroller hides the popup until it
returns. The fallback sets `data-anchor-hidden`.

### The other parts

Each part takes the props of the element it renders (`class`, `style`, `aria-*`, `data-*`, event
handlers, `ref`) and passes them through. Your props override the defaults (`type`,
`aria-haspopup`, `role`, `aria-labelledby`, `aria-describedby`). A `Title`'s or a `Description`'s
`id` names it, and the popup points at it; the `Popup` keeps its own `id`, which its trigger points
at (see [Ids](README.md#ids)), and `popover` and `popovertarget` stay the parts' own. A `style` you pass keeps the anchor name.

- **`Trigger`**: `aria-expanded` comes from the browser for `popovertarget`, and from the client
  script once it runs.
- **`Popup`**: native events work as on any popover: `on:toggle` and `on:beforetoggle`. A popup
  without a `Title` needs an `aria-label`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Close` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `Close` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Title`, `Description` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Popover.** No `Portal`, `Positioner`, `Backdrop`, `Viewport`, or
`Arrow` parts: the top layer and CSS anchor positioning replace them, and placement props (`side`,
`align`, `sideOffset`, `alignOffset`) sit directly on `Popup`. Style a modal popover's backdrop
through `::backdrop`, and any arrow pointer with a CSS pseudo-element matching `data-side`. There
are no detached triggers (`handle`/`payload`), `actionsRef`, `initialFocus`, `finalFocus`,
`onOpenChangeComplete` props.
