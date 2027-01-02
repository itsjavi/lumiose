# Tooltip

> Tooltip describes a control on hover or keyboard focus. Screen readers can announce the tip even when it’s hidden.

## Examples

```sh
npx lumiose ui add tooltip
```

```tsx check
import { Tooltip } from "#/components/ui/tooltip.tsx";

export function BoldButton() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger aria-label="Bold">B</Tooltip.Trigger>
      <Tooltip.Popup>Bold (Ctrl+B)</Tooltip.Popup>
    </Tooltip.Root>
  );
}
```

### Describe a link

The link keeps its destination and takes one tab stop. Its description is in the HTML.

```tsx check
import { Tooltip } from "#/components/ui/tooltip.tsx";

export function CompositionLink() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render="a" href="/ui/composition/">
        Composing components
      </Tooltip.Trigger>
      <Tooltip.Popup>Learn how to share a trigger</Tooltip.Popup>
    </Tooltip.Root>
  );
}
```

## Anatomy

```tsx
<Tooltip.Root>
  <Tooltip.Trigger />
  <Tooltip.Popup />
</Tooltip.Root>
```

| Part      | Renders                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| `Root`    | No element. Holds the ids the parts share.                                                                  |
| `Trigger` | `<button type="button" aria-describedby="…">`, with an `anchor-name` in its `style`.                        |
| `Popup`   | `<span popover="hint" role="tooltip" data-side="…" data-align="…">`: a `<span>`, so it fits in a paragraph. |

The tip always describes the trigger. Give an icon-only trigger its own name with
`aria-label`, as in Base UI.

## Headless

```ts
import { Tooltip } from "@lumiose/ui"; // or "@lumiose/ui/tooltip"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/tooltip.css` entry places the tip next to its trigger.

Style `class`, `:popover-open`, `[data-side]` and `[data-align]`. Adjust `--lu-side-offset`
and `--lu-align-offset` as for [Popover](popover.md#headless), which shares the placement CSS.

The [theme](themed-components.md#import-uicss) uses `lu-tooltip` on `Popup` for inverted
colours, a 6px gap and a fade. A custom trigger keeps its own appearance unless you
pass a button variant. The default trigger uses `lu-button` and accepts `variant="primary"`,
`"secondary"` or `"destructive"`.

## Keyboard and focus

Follow the [tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/).
Opening works as in Base UI and Zag.

- Tab opens the tip immediately on keyboard focus (`:focus-visible`). Touch and mouse
  focus leave it closed. Blur or scrolling around the trigger closes it.
- Escape closes only the tip. Enter, Space or a click activates the trigger and closes
  the tip unless `closeOnClick={false}`.
- A mouse or pen hover waits for `delay`. Only one tip opens at a time. Moving to another
  trigger while a tip is open or within 400 ms of closing skips the delay.
- A press cancels a pending tip or dismisses an open one. The pointer can cross the gap
  onto the tip. Leaving both starts `closeDelay` (WCAG 1.4.13).

A tooltip keeps its parent popover open. In a modal dialog put it inside `Popup`,
since the rest of the page is inert.

## Without JavaScript, and the client script

Screen readers still announce the description, though the tip never shows.
In an island, `bind:open` keeps a signal in sync.

> **Script:** 3.04 kB Brotli, once per page without the Lumiose runtime, also in islands.
> It opens and closes every tip and shares fallback placement with Popover and Menu.

> **Browser support:**
>
> - **`popover="hint"`**: Chrome and Edge from 133 (complete in 151), Firefox from 149 (complete in
>   153). Safari reads it as `popover="manual"`: the client script does the same work there.
> - **CSS anchor positioning**: Chrome and Edge 125, Firefox 147, Safari 26. Elsewhere the client
>   script places the tip.

## Related

- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Popover](popover.md): a popup with interactive content, opened by a click.

## API

Use `<Tooltip.Trigger render="a" href="/docs">Docs</Tooltip.Trigger>` for a link.
It keeps its destination and accessible description without JavaScript. A function can
forward the same props to a router link or one action such as a menu trigger.

### Tooltip.Root

| Prop                    | Type                      | Default |                                                                                                                                                                                                      |
| ----------------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`                  | `boolean`                 |         | Opens or closes the tip when it changes, in the browser.                                                                                                                                             |
| `onOpenChange`          | `(open: boolean) => void` |         | Runs after any open or close, including changes to `open`.                                                                                                                                           |
| `bind:open`             | `Signal<boolean>`         |         | Combines `open` and `onOpenChange`.                                                                                                                                                                  |
| `disabled`              | `boolean`                 | `false` | Hover and focus do not open the tip, and turning it on closes an open tip.                                                                                                                           |
| `disableHoverablePopup` | `boolean`                 | `false` | Closes the tip as soon as the pointer leaves the trigger, instead of letting it move onto the tip. WCAG 1.4.13 asks for hoverable content: use it only for tips that cover something the user needs. |

### Tooltip.Trigger

| Prop           | Type      | Default |                                                                        |
| -------------- | --------- | ------- | ---------------------------------------------------------------------- |
| `delay`        | `number`  | `600`   | How long the pointer rests on the trigger before the tip opens, in ms. |
| `closeDelay`   | `number`  | `0`     | How long the tip stays after the pointer leaves, in ms.                |
| `closeOnClick` | `boolean` | `true`  | A click (or Enter, or Space) on the trigger closes the tip.            |

The trigger takes a `<button>`'s props too; an `aria-describedby` you pass is kept, after the tip.
These props reach the client script as attributes of the trigger: `data-tooltip-delay`,
`data-tooltip-close-delay`, `data-tooltip-close-on-click="false"`, and `data-trigger-disabled` from `Root`'s
`disabled`.

### Tooltip.Popup

The placement props of [Popover.Popup](popover.md#popoverpopup): `side` (default `"top"`),
`align`, `sideOffset` and `alignOffset`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Popup` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Tooltip.** Every tip shares the 400 ms delay rule without
a `Provider`. Native `popover="hint"` (or `"manual"`) and CSS anchors replace `Portal`,
`Positioner`, `Viewport` and `Arrow`. Server HTML already sets `aria-describedby`.
No `trackCursorAxis`, detached `handle` or `payload`, `actionsRef`, `onOpenChangeComplete`.
