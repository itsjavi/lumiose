# Drawer

> Drawer slides a modal panel in from a window edge. Swipe it back toward that edge, press Escape or use the close button to dismiss it.

## Examples

```sh
npx lumiose ui add drawer
```

```tsx check
import { Drawer } from "#/components/ui/drawer.tsx";

export function FiltersSheet() {
  return (
    <Drawer.Root>
      <Drawer.Trigger>Filters</Drawer.Trigger>
      <Drawer.Popup>
        <Drawer.Title>Filters</Drawer.Title>
        <Drawer.Description>Swipe down, or press Done, to close.</Drawer.Description>
        <footer role="none">
          <Drawer.Close variant="primary">Done</Drawer.Close>
        </footer>
      </Drawer.Popup>
    </Drawer.Root>
  );
}
```

### Open a side drawer from a button

In an island, `bind:open={open}` is short for `open={open()}`
plus `onOpenChange={(next) => open.set(next)}`, and the signal follows a swipe too.

```tsx check
import { Drawer } from "#/components/ui/drawer.tsx";
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function NavigationDrawer() {
  const open = signal(false);
  return (
    <>
      <Button type="button" onClick={() => open.set(true)}>
        Menu
      </Button>
      <Drawer.Root bind:open={open} swipeDirection="left">
        <Drawer.Popup>
          <Drawer.Title>Menu</Drawer.Title>
          <Drawer.Description>Swipe left to close.</Drawer.Description>
          <Drawer.Close>Close</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Root>
      <p>{open() ? "The menu is open" : "The menu is closed"}</p>
    </>
  );
}
```

## Anatomy

```tsx
<Drawer.Root>
  <Drawer.Trigger />
  <Drawer.Popup>
    <Drawer.Title />
    <Drawer.Description />
    <Drawer.Content />
    <Drawer.Close />
  </Drawer.Popup>
</Drawer.Root>
```

| Part          | Renders                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------- |
| `Root`        | No element. Holds the state and the ids the other parts share, as `Dialog.Root`.                                    |
| `Trigger`     | `<button type="button" command="show-modal" commandfor="…" aria-haspopup="dialog" aria-expanded="…">`, as Dialog's. |
| `Popup`       | `<dialog closedby="any" data-swipe-direction="…">`, labelled by its `Title` and described by its `Description`.     |
| `Content`     | `<div>` around the drawer's content, which may scroll.                                                              |
| `Title`       | `<h2>`, which names the drawer.                                                                                     |
| `Description` | `<p>`, which describes it.                                                                                          |
| `Close`       | `<button type="button" command="close" commandfor="…">`, as Dialog's.                                               |

`Trigger`, `Title`, `Description` and `Close` are [Dialog's](dialog.md#anatomy). A drawer is
modal: the page behind it is inert, and focus stays inside.

## Headless

```ts
import { Drawer } from "@lumiose/ui"; // or "@lumiose/ui/drawer"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/drawer.css` entry puts the dialog against its edge and locks the page's scroll.

The `lu.core` rules stretch `dialog[data-swipe-direction]` along its edge and prevent
text selection during a swipe. With classic scrollbars, the drawer ends at the gutter
[Dialog reserves](how-it-works.md#native-dialogs) on overflowing pages to prevent shifts.
On pages that fit, it spans the window. Firefox keeps the gutter without JavaScript.

Style `class`, `[data-swipe-direction]`, `dialog[open]` and `::backdrop`. As in Base UI,
`[data-swiping]` exposes `--lu-drawer-swipe-movement-x` and `--lu-drawer-swipe-movement-y`
in pixels toward the edge. `--lu-drawer-swipe-progress` runs from 0 to 1 for the backdrop.
`[data-swipe-dismiss]` holds the direction until the drawer exits.

The [theme](themed-components.md#import-uicss) uses `lu-button` on `Trigger` and `Close`
(`variant="primary"`, `"secondary"` or `"destructive"`). `lu-drawer` on `Popup` rounds the inner corners
with `--lu-radius`, adds a bottom sheet handle and styles the title, description and
`<footer role="none">`. The backdrop fades as the panel slides, following a swipe
and continuing from the release point.

```css
.drawer {
  translate: var(--lu-drawer-swipe-movement-x, 0) var(--lu-drawer-swipe-movement-y, 0);
  transition:
    translate 250ms ease-out,
    overlay 250ms allow-discrete,
    display 250ms allow-discrete;
}
.drawer[data-swiping] {
  transition: none;
}
.drawer[data-swipe-direction="down"]:not([open]) {
  translate: 0 100%;
}
@starting-style {
  .drawer[data-swipe-direction="down"][open] {
    translate: 0 100%;
  }
}
```

## Keyboard and focus

- Enter or Space opens the drawer. Focus moves to `autofocus`, the first tab stop or
  the drawer. Touch skips the tab stop. With the script, `<Drawer.Popup autofocus>`
  focuses the drawer itself as in Base UI.
- Tab and Shift+Tab stay inside. Escape closes the top drawer. Closing always returns
  focus to the trigger, even after a swipe.
- Swipe at least 40% of the drawer’s size or flick quickly toward its edge.
  A shorter drag springs back. Offer a visible close button alongside Escape and
  backdrop clicks so dragging is optional (WCAG 2.5.7).

## Without JavaScript, and the client script

As in [Dialog](dialog.md#without-javascript-and-the-client-script), the trigger,
the close buttons, Escape and outside clicks work in server HTML. CSS places the panel at its edge.
`open`, `onOpenChange` and `bind:open` need an island.

> **Script:** 3.23 kB Brotli in total. Drawer adds 1.58 kB to Dialog.
> Both load once without the Lumiose runtime, also in islands. Drawer shares animation code
> with Toast and tracks pointer events for mouse and pen. Touch events take over from
> scrolling only when a swipe starts.

> **Browser support:**
>
> - **`<dialog>`, invoker commands, `closedby` and scroll timelines**: as for
>   [Dialog](dialog.md#examples).
> - **Exit animations** that keep the drawer in the top layer (`overlay`) are Chromium-only.
>   Elsewhere it leaves the top layer as soon as it starts closing.

## Related

- [Dialog](dialog.md): the same parts, centred.
- [UI components](README.md): the approach, styling and the other components.

## API

### Drawer.Root

| Prop             | Type                                  | Default  |                                                                                                                |
| ---------------- | ------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `open`           | `boolean`                             |          | Controls the drawer in the browser. Server HTML starts closed.                                                 |
| `onOpenChange`   | `(open: boolean) => void`             |          | Runs after any open or close, including changes to `open`.                                                     |
| `bind:open`      | `Signal<boolean>`                     |          | Combines `open` and `onOpenChange`.                                                                            |
| `swipeDirection` | `"down" \| "up" \| "left" \| "right"` | `"down"` | The direction a swipe closes the drawer in, and the window's edge it sits against: `"down"` is a bottom sheet. |

### The other parts

Each part takes the props of the element it renders (`class`, `style`, `aria-*`, `data-*`, event
handlers, `ref`) and passes them through, as Dialog's do ([Dialog: API](dialog.md#api)).
Close buttons pass their `value` to the dialog.

- **`Popup`** accepts `on:close` and `closedby`. Set `closedby="closerequest"` to keep a click
  outside from closing it.
- **`Content`**: a swipe that starts in content that can still scroll toward the drawer's edge
  scrolls it instead, until it reaches its end. When it scrolls, make it focusable for the
  keyboard: `tabindex={0}` with `role="region"` and an `aria-label`.
- **`[data-swipe-ignore]`** on any element inside keeps swipes from starting on it, as on buttons,
  links and fields. The toasts' region has it, so a toast's swipe never swipes a drawer it sits in.
- A swipe starts only in the drawer's box: a drag that starts on the backdrop does nothing. A
  mouse or pen drag in `Content` selects its text and never swipes (a touch swipe still does).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Close` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `Close` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Content`, `Title`, `Description` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Drawer.** No snap points, swipe area to open from the edge,
indented backgrounds, virtual keyboard provider, detached triggers (`createHandle`) or
non-modal drawers.
