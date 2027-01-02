# Marquee

> Marquee scrolls a row of logos, announcements or updates at a steady speed. Readers can pause it or scroll it by hand with reduced motion.

## Examples

```sh
npx lumiose ui add marquee
```

```tsx check
import { Marquee } from "#/components/ui/marquee.tsx";
import { Badge } from "#/components/ui/badge.tsx";

const PARTNERS = ["Northwind", "Contoso", "Tailspin", "Fabrikam", "Adventure"];

export function PartnerMarquee() {
  return (
    <div style={{ "inline-size": "min(22rem, 100%)" }}>
      <Marquee.Root autoFill speed={45} spacing="0.75rem">
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            {PARTNERS.map((name) => (
              <Marquee.Item>
                <Badge variant="outline">{name}</Badge>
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

Add the [badges](themed-components.md#add-components) with `npx lumiose ui add badge`. Hover to pause without changing the button state.

### Pause a strip of links

Without `Toggle`, the first Tab reveals a Pause button. Click or tap outside a link to pause or resume.

```tsx check
import { Marquee } from "#/components/ui/marquee.tsx";

const NEWS = [
  { title: "Release 2.8", href: "#release" },
  { title: "Status page", href: "#status" },
  { title: "Roadmap", href: "#roadmap" },
];

export function NewsMarquee() {
  return (
    <div style={{ "inline-size": "min(22rem, 100%)" }}>
      <Marquee.Root speed={40}>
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

### Follow a vertical ticker

Set `side="top"` or `"bottom"` and bind the pause state to a signal in an island.

```tsx check
import { Marquee } from "#/components/ui/marquee.tsx";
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
<Marquee.Root>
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
The optional `@lumiose/ui/marquee.css` in `lu.core` lays out the grid and flex track,
provides native scrolling and animates the track with `translate3d` on the compositor.

Style `class`, `[data-orientation]`, `[data-side]` and `[data-reverse]` on `Root`.
Target `[data-viewport]`, `[data-content]`, `[data-clone]`, `[data-item]`, `[data-edge]`,
`button[data-toggle]` and `button[data-focus-toggle]`. Motion starts only after `:defined`.

`[data-paused]` covers any pause, including interaction, being off screen, `[data-reduced-motion]` and `[data-complete]`.
`[data-user-paused]` marks an explicit or controlled pause. Use `--lu-marquee-spacing`,
`--lu-marquee-duration` and `--lu-marquee-loops`.

The [theme](themed-components.md#import-uicss) adds `lu-marquee` to `Root`. The `--lu-background` fades mirror in RTL.
The bordered 36×36px (2.25rem) toggle exceeds the 24×24px target. An empty toggle (`:empty`) uses
`--lu-icon-pause` or `--lu-icon-play`, never mirrored. In forced colours, fades disappear
and masks keep `currentColor` with `forced-color-adjust: none`.
The keyboard-only button adds the action label beside the same icon.

## Keyboard and focus

- Tab reaches the original controls once. By default, focusing or hovering inside the
  viewport pauses motion. A focused link moves just enough to clear the fades so its ring
  shows and it can be clicked. Focusing a pause button leaves playback unchanged.
- Enter or Space activates Pause or Play. Without `Toggle`, `pauseOnClick` provides a
  keyboard button before the viewport that shows only on focus. With `pauseOnClick={false}`,
  include `Toggle` for a lasting pause (WCAG 2.2.2).
- Clicking or tapping the strip also fires `onPausedChange`. Links and controls keep their
  actions. [Copies and gestures](how-it-works.md#lu-marquee) have exceptions.

## Without JavaScript

The viewport holds one natively scrollable flex strip (`overflow-x: auto` or `overflow-y: auto`).
Both buttons and the fades stay hidden until `:defined`. The toggle keeps its space.

With reduced motion the strip uses the full width before and after upgrade. No copies,
fades or buttons show. Clicking the strip does nothing.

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

Set `side="start"` or `"end"` along the inline axis, or the block axis for a vertical strip.
Fades hide without JavaScript, in forced colours and with reduced motion.

### Marquee.Toggle

Override the localized “Pause” and “Play” names with `pauseLabel` and `playLabel`.
The accessible name changes with the action, so the button omits `aria-pressed`.
Leave it empty for the theme icons.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Toggle` | — | A function that forwards props to the native button. |
| `nativeButton` | `Toggle` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Viewport`, `Content`, `Item`, `Edge` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
