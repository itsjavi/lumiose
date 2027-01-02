# Preview Card

> Preview Card shows a link’s destination on hover or keyboard focus. Keep the same information on the linked page so everyone can reach it.

## Examples

```sh
npx lumiose ui add preview-card
```

```tsx check
import { PreviewCard } from "#/components/ui/preview-card.tsx";

export function SignalsLink() {
  return (
    <PreviewCard.Root>
      <p>
        Lumiose components update through{" "}
        <PreviewCard.Trigger href="/docs/concepts/signals/">signals</PreviewCard.Trigger>.
      </p>
      <PreviewCard.Popup>
        <strong>Signals</strong>
        <p>Values that update whatever reads them.</p>
      </PreviewCard.Popup>
    </PreviewCard.Root>
  );
}
```

### Use a router link

Forward the trigger props to Lumiose’s `Link`. It renders a single anchor that can
navigate before JavaScript loads.

```tsx check
import { PreviewCard } from "#/components/ui/preview-card.tsx";
import { Link } from "lumiose/router";

export function RoutingPreview() {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        render={(props) => <Link {...props} href="/docs/reference/router/" />}
      >
        Router reference
      </PreviewCard.Trigger>
      <PreviewCard.Popup>
        <strong>Client navigation</strong>
        <p>Prefetch routes and keep the current page marked.</p>
      </PreviewCard.Popup>
    </PreviewCard.Root>
  );
}
```

## Anatomy

```tsx
<PreviewCard.Root>
  <p>
    … <PreviewCard.Trigger href="…" /> …
  </p>
  <PreviewCard.Popup />
</PreviewCard.Root>
```

| Part      | Renders                                                                                                    |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `Root`    | No element. Holds the ids the other parts share.                                                           |
| `Trigger` | `<a href data-preview-card="…">`, with an `anchor-name` in its `style`; `data-popup-open` while it is open |
| `Popup`   | `<div popover="manual" data-side data-align>`, placed next to the link                                     |

Put `Popup` after the link’s paragraph. A paragraph cannot contain the card’s `<div>`.
Wrap both in `Root`.

## Headless

```ts
import { PreviewCard } from "@lumiose/ui"; // or "@lumiose/ui/preview-card"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/preview-card.css` entry places the card next to its link.

Style `class`, `:popover-open`, `[data-side]`, `[data-align]` and the link’s `[data-popup-open]`.
Set `--lu-side-offset` and `--lu-align-offset` for the shared [Popover](popover.md#headless)
and Tooltip placement rules (`placement.css`).

The [theme](themed-components.md#import-uicss) uses `lu-preview-card` on `Popup` for a
popover surface 8px from the link. It fades unless the user prefers reduced motion.

## Keyboard and focus

- Tab to the link to open the card after `delay`. Focus stays on the link, its invoker.
  Tab again to enter the card. Leaving both closes it.
- Enter or a tap follows the link. Touch skips the preview.
- Escape closes the card without moving the pointer. Focus inside returns to the link.
  An outside press also closes it, as in Popover and Menu.
- Hover opens the card after `delay`. Cross the gap onto the card to keep it open.
  Leaving both starts `closeDelay` (WCAG 1.4.13).

## Without JavaScript, and the client script

The link works and the card never opens. Use `bind:open` in an island to follow the card.

> **Script:** 4.37 kB Brotli, once per page without the Lumiose runtime, also in islands.
> It sets `data-popup-open` and shares hover and focus timing, dismissal and placement with Popover.

> **Browser support:** Popover and CSS anchor positioning as in [Popover](popover.md#without-javascript-and-the-client-script): the script places
> the card where anchor positioning is missing.

## Related

- [Popover](popover.md): a popup a click opens, or a hover with `openOnHover`.
- [Tooltip](tooltip.md): a short text tip on hover or focus.

## API

### PreviewCard.Root

| Prop           | Type                      | Default |                                                            |
| -------------- | ------------------------- | ------- | ---------------------------------------------------------- |
| `open`         | `boolean`                 |         | Opens or closes the card when it changes, in the browser.  |
| `onOpenChange` | `(open: boolean) => void` |         | Runs after any open or close, including changes to `open`. |
| `bind:open`    | `Signal<boolean>`         |         | Combines `open` and `onOpenChange`.                        |

### PreviewCard.Trigger

| Prop         | Type     | Default |                                                                                |
| ------------ | -------- | ------- | ------------------------------------------------------------------------------ |
| `delay`      | `number` | `600`   | How long the pointer or focus rests on the link before the card opens, in ms.  |
| `closeDelay` | `number` | `300`   | How long the card stays after the pointer leaves the link and the card, in ms. |

Every other `<a>` prop passes through: `href`, `target`, `class`, `aria-*`.

### PreviewCard.Popup

`side`, `align`, `sideOffset` and `alignOffset`, as on [Popover.Popup](popover.md#popoverpopup);
every other `<div>` prop passes through.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger` | — | A function that forwards props to the native link. |
| `render` | `Popup` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's PreviewCard.** The top layer and CSS anchors replace `Portal`,
`Positioner` and `Viewport`. Style `.lu-preview-card::backdrop` directly. Use `::before` with
`data-side` for a pointer. As in Popover and Tooltip, a shift to fit gives no arrow offset.
There are no `Backdrop`, `Arrow`, detached triggers (`handle`, `payload`) or `actionsRef`.
Each link has its own `Root` and card in server HTML. In an island, use one signal per link for the payload.
