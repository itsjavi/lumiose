# Marquee

> Accessible infinite-scroll strip for logo rows, tickers, and announcements. Uses constant-speed compositor scrolling (`transform: translate3d`) with `aria-hidden="true"` and `inert` clones, off-screen and interaction pausing, a click or tap to pause, `prefers-reduced-motion: reduce` native scroll fallback, and a WCAG 2.2.2 Pause/Play button.

## Examples

### Announcement strip with edge fades and toggle

A horizontal strip with `autoFill`, logical edge fades, and a built-in `Marquee.Toggle` button.
Hovering the viewport pauses the motion without toggling the button state:

```tsx check
import { Marquee } from "@lumiose/ui";

const PARTNERS = ["Northwind", "Contoso", "Tailspin", "Fabrikam", "Adventure"];

export function PartnerMarquee() {
  return (
    <div style={{ "inline-size": "min(22rem, 100%)" }}>
      <Marquee.Root autoFill speed={45} spacing="0.75rem" class="lu-marquee">
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            {PARTNERS.map((name) => (
              <Marquee.Item>
                <span class="lu-badge" data-variant="outline">
                  {name}
                </span>
              </Marquee.Item>
            ))}
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
        <Marquee.Toggle />
      </Marquee.Root>
    </div>
  );
}
```

### Links without a Toggle

With the default `pauseOnClick`, a click or tap on the strip pauses it until the next one, and
keyboard users reach a Pause button first, shown while it has focus. Links keep working:

```tsx check
import { Marquee } from "@lumiose/ui";

const NEWS = [
  { title: "Release 2.8", href: "#release" },
  { title: "Status page", href: "#status" },
  { title: "Roadmap", href: "#roadmap" },
];

export function NewsMarquee() {
  return (
    <div style={{ "inline-size": "min(22rem, 100%)" }}>
      <Marquee.Root speed={40} class="lu-marquee">
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>News:</Marquee.Item>
            {NEWS.map((item) => (
              <Marquee.Item>
                <a href={item.href}>{item.title}</a>
              </Marquee.Item>
            ))}
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
      </Marquee.Root>
    </div>
  );
}
```

### Vertical ticker with `bind:paused`

Set `side="top"` (or `"bottom"`) for a vertical marquee and bind its pause state to a signal:

```tsx check
import { Marquee } from "@lumiose/ui";
import { signal } from "lumiose";

const UPDATES = [
  "EU-Central: 99.99% uptime",
  "US-East: latency 14 ms",
  "AP-Tokyo: deploy v2.8 live",
];

export function StatusTickerMarquee() {
  const paused = signal(false);
  return (
    <div style={{ display: "grid", gap: "0.5rem", "inline-size": "min(20rem, 100%)" }}>
      <Marquee.Root
        side="top"
        speed={30}
        spacing="0.5rem"
        autoFill
        bind:paused={paused}
        class="lu-marquee"
        style={{ "block-size": "6.5rem" }}
      >
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            {UPDATES.map((line) => (
              <Marquee.Item>{line}</Marquee.Item>
            ))}
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
        <Marquee.Toggle />
      </Marquee.Root>
      <p style={{ margin: 0, "font-size": "0.8125rem" }}>
        State: {paused() ? "Paused" : "Running"}
      </p>
    </div>
  );
}
```

## Anatomy

```tsx
<Marquee.Root class="lu-marquee">
  <Marquee.Edge side="start" />
  <Marquee.Viewport>
    <Marquee.Content>
      <Marquee.Item>Acme</Marquee.Item>
      <Marquee.Item>Globex</Marquee.Item>
      <Marquee.Item>Initech</Marquee.Item>
    </Marquee.Content>
  </Marquee.Viewport>
  <Marquee.Edge side="end" />
  <Marquee.Toggle />
</Marquee.Root>
```

| Part       | Renders                                                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`     | `<lu-marquee>`, carrying `data-orientation`, `data-side`, `data-reverse`, `data-paused`, `data-user-paused`, `data-complete`. With `pauseOnClick`, its first child is a `<button type="button" data-focus-toggle>` shown only while it has focus. |
| `Viewport` | `<div data-viewport>` overflow container that scrolls natively without JavaScript or under `prefers-reduced-motion: reduce`.                                                                                                                      |
| `Content`  | `<div data-content>` flex track cloned by the script with `data-clone`, `aria-hidden="true"`, and `inert`.                                                                                                                                        |
| `Item`     | `<div data-item>` individual item wrapper inside `Marquee.Content`.                                                                                                                                                                               |
| `Edge`     | `<div data-edge data-side="start \| end" aria-hidden="true">` decorative fade mask at a logical viewport edge.                                                                                                                                    |
| `Toggle`   | `<button type="button" data-toggle>` WCAG 2.2.2 Pause/Play button with localized labels (no `aria-pressed`).                                                                                                                                      |

## Headless

```ts
import { Marquee } from "@lumiose/ui"; // or "@lumiose/ui/marquee"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/marquee.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-marquee` on `Marquee.Root`:

- `Marquee.Edge` paints a `--lu-background` fade mask at logical start/end edges (mirrored in RTL,
  hidden in `forced-colors: active` and under reduced motion).
- `Marquee.Toggle` is a `36×36px` (`2.25rem`) bordered button (`>= 24×24px` WCAG target). When
  `:empty`, it paints `--lu-icon-pause` while running and `--lu-icon-play` (never RTL-mirrored)
  while paused (`[data-user-paused]`), using `forced-color-adjust: none; background: currentColor`
  in `forced-colors: active`.
- The Pause/Play button Root renders for `pauseOnClick` looks like the Toggle, with its label
  (`"Pause"` or `"Play"`) written beside the icon.

**With your own CSS**, give `Marquee.Root` a `class` and style it through its state attributes,
parts, and CSS variables:

- State attributes: `[data-orientation="horizontal" | "vertical"]`,
  `[data-side="start" | "end" | "top" | "bottom"]`, `[data-reverse]`, `[data-paused]` (any active
  pause: user, hover, focus, off-screen, reduced motion, or loop complete), `[data-user-paused]`
  (explicit user or controlled pause), `[data-reduced-motion]`, `[data-complete]`
- Part hooks: `[data-viewport]`, `[data-content]`, `[data-clone]`, `[data-item]`,
  `[data-edge][data-side="start" | "end"]`, `button[data-toggle]`, `button[data-focus-toggle]`
- Custom properties: `--lu-marquee-spacing`, `--lu-marquee-duration`, `--lu-marquee-loops`,
  `--lu-icon-pause`, `--lu-icon-play`

`@lumiose/ui/marquee.css` sits in `@layer lu.core`: it handles the flex/grid layout, native scroll
fallback before `:defined` and under `prefers-reduced-motion: reduce`, hides `Marquee.Toggle`
before `:defined`, and drives the compositor-only `translate3d` keyframe animation. It also clips
`button[data-focus-toggle]` until it has focus, then gives it a grid column before the viewport,
and hides it when the Root holds a `Marquee.Toggle`.

## Keyboard and focus

- **Inert clones:** Cloned loop tracks always carry `aria-hidden="true"` and `inert`, and any
  cloned `id` attributes are stripped. Screen readers read each item once and `Tab` never enters
  duplicated controls.
- **Pause on focus:** When `pauseOnInteraction` is `true` (default), focusing an interactive link
  or button inside `Marquee.Viewport` pauses the track until focus leaves, while focusing
  `Marquee.Toggle` itself does not block immediate Play/Pause clicks.
- **The focused link stays in view:** When keyboard focus lands on a link in a paused strip, the
  strip shifts by the least distance that brings the link inside the viewport, clear of the edge
  fades, so its focus ring shows and a click reaches it.
- **Pause on click or tap:** With `pauseOnClick` (default), a click or tap on the strip pauses it
  until the next click or tap, and fires `onPausedChange` like the Toggle. Clicks on links,
  buttons, form fields, labels, `[tabindex]` and elements with a widget role do what they always
  do, and so does a drag, the second click of a double-click, or a click on a copy's link. A click
  that resumes the strip under the pointer lets it move until the pointer leaves.
- **Pause button for keyboard users:** With `pauseOnClick` and no `Marquee.Toggle`, Root renders a
  Pause/Play button first in the strip's tab order. It stays clipped until it has focus, like a
  skip link, then shows before the viewport; screen readers announce a button named "Pause" or
  "Play" in the Root's `lang`. Its focus does not pause the strip.
- **Pause/Play toggle (WCAG 2.2.2):** `Marquee.Toggle` is a native `<button type="button">`
  reachable by `Tab` and activated with `Enter` or `Space`. Its accessible name swaps between
  localized `"Pause"` and `"Play"` without setting `aria-pressed`. With the default `pauseOnClick`,
  a strip without a Toggle still has a lasting pause for pointer, touch and keyboard users; with
  `pauseOnClick={false}`, add a `Marquee.Toggle` so WCAG 2.2.2 is met.
- **Reduced motion & off-screen pausing:** `IntersectionObserver` pauses the marquee whenever it is
  scrolled out of view. Under `prefers-reduced-motion: reduce`, the animation stops, clones are
  removed/hidden, and `Marquee.Viewport` becomes natively scrollable so no items are cut off.
  With nothing moving, the Toggle and the focus-revealed Pause button are hidden and a click does
  not pause.

## Without JavaScript

Before the script runs (or with JavaScript disabled), `@lumiose/ui/marquee.css` hides
`Marquee.Toggle`, the focus-revealed Pause button and `Marquee.Edge` and leaves `Marquee.Viewport` as a clean single-copy
natively scrollable flex strip (`overflow-x: auto` or `overflow-y: auto`) with all items accessible.
The toggle keeps its space so the strip stays in place on upgrade. With reduced motion the strip
uses the full width in both states.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-marquee).

> **Browser support:**
>
> - **Custom elements, `ResizeObserver`, `IntersectionObserver`, and `inert`**: every supported
>   browser (Chrome 102+, Safari 15.5+, Firefox 112+).

## Related

- [Scroll Area](scroll-area.md): scrollable container with custom scrollbars.
- [Spinner](spinner.md): inline loading indicator respecting reduced motion.

## API

### Marquee.Root

| Prop                 | Type                                    | Default   |                                                                                                                                                                                                           |
| -------------------- | --------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `side`               | `"start" \| "end" \| "top" \| "bottom"` | `"start"` | Direction the strip scrolls toward. `"start"`/`"end"` follow RTL; `"top"`/`"bottom"` set vertical mode.                                                                                                   |
| `speed`              | `number`                                | `50`      | Constant scroll speed in pixels per second, measured via `ResizeObserver`.                                                                                                                                |
| `spacing`            | `string`                                | `"1rem"`  | CSS gap between items and between loop copies (`--lu-marquee-spacing`).                                                                                                                                   |
| `autoFill`           | `boolean`                               | `false`   | Clones enough copies so short tracks fill the viewport without empty gaps.                                                                                                                                |
| `reverse`            | `boolean`                               | `false`   | Reverses the scroll direction.                                                                                                                                                                            |
| `paused`             | `boolean`                               |           | Controls the paused state when it changes. Pair with `onPausedChange` (or use `bind:paused`).                                                                                                             |
| `defaultPaused`      | `boolean`                               | `false`   | Initial paused state when `paused` is left out.                                                                                                                                                           |
| `onPausedChange`     | `(paused: boolean) => void`             |           | Called when the user pauses or resumes (`pausedchange` DOM event).                                                                                                                                        |
| `bind:paused`        | `Signal<boolean>`                       |           | Stands in for `paused` and `onPausedChange`.                                                                                                                                                              |
| `pauseOnInteraction` | `boolean`                               | `true`    | Pauses while the viewport is hovered or an item inside it has focus.                                                                                                                                      |
| `pauseOnClick`       | `boolean`                               | `true`    | A click or tap on the strip, outside links and other controls, pauses or resumes it until the next one. Without `Marquee.Toggle`, also renders a Pause/Play button that shows when it has keyboard focus. |
| `loopCount`          | `number`                                | `0`       | Finite number of iterations before stopping (`0` loops indefinitely). A new count runs again.                                                                                                             |
| `onLoopComplete`     | `() => void`                            |           | Called when a finite `loopCount` completes (`loopcomplete` DOM event).                                                                                                                                    |
| `lang`               | `string`                                | page      | BCP 47 tag. Pause and play labels use the page's language by default.                                                                                                                                     |

### Marquee.Edge

Decorative `<div data-edge="" data-side={side} aria-hidden="true">` fade mask. Requires
`side: "start" | "end"` (logical inline-start/end when horizontal, block-start/end when vertical).
Hidden automatically without JavaScript, under `prefers-reduced-motion: reduce`, and in
`forced-colors: active`.

### Marquee.Toggle

Native `<button type="button" data-toggle="">` satisfying WCAG 2.2.2 (Pause, Stop, Hide). Accepts
optional `pauseLabel` and `playLabel` overrides; otherwise resolves localized `"Pause"` / `"Play"`
from `lang`. Does not set `aria-pressed` because the accessible name itself swaps between actions.
Leave children empty to render the default theme's `--lu-icon-pause` and `--lu-icon-play` masks.
A Toggle replaces the Pause/Play button Root renders for keyboard users with `pauseOnClick`.
