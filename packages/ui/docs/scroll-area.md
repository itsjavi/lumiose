# Scroll Area

> Scroll Area adds custom scrollbars to a scrolling region. Use it to follow a live feed until the reader scrolls up.

## Examples

```sh
npx lumiose ui add scroll-area
```

```tsx check
import { ScrollArea } from "#/components/ui/scroll-area.tsx";

const RELEASES = ["1.4.0", "1.3.2", "1.3.1", "1.3.0", "1.2.0", "1.1.0", "1.0.0"];

export function ReleaseList() {
  return (
    <ScrollArea.Root style={{ "inline-size": "14rem", "block-size": "9rem" }}>
      <ScrollArea.Viewport role="region" aria-label="Releases">
        <ScrollArea.Content>
          <ul style={{ margin: "0", padding: "0", "list-style": "none" }}>
            {RELEASES.map((release) => (
              <li style={{ "padding-block": "0.25rem" }}>v{release}</li>
            ))}
          </ul>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar>
        <ScrollArea.Thumb />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
```

### Follow a live feed

Scroll up to pause `stickToBottom`. Scroll back down or press **Jump to latest** to resume.
Add the [themed button](themed-components.md#add-components) with `npx lumiose ui add button`.

```tsx check
import { ScrollArea } from "#/components/ui/scroll-area.tsx";
import { Button } from "#/components/ui/button.tsx";
import { onCleanup, signal } from "lumiose";

export function StreamingFeed() {
  const lines = signal(Array.from({ length: 8 }, (_, i) => `Line ${i + 1}: connected`));
  const streaming = signal(false);
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    clearInterval(timer);
    timer = undefined;
    streaming.set(false);
  };
  const toggle = () => {
    if (streaming()) return stop();
    streaming.set(true);
    timer = setInterval(() => {
      lines.set([...lines(), `Line ${lines().length + 1}: chunk received`]);
    }, 350);
  };
  onCleanup(stop);

  return (
    <div style={{ display: "grid", gap: "0.5rem", "max-inline-size": "100%" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
        <Button onClick={toggle}>{streaming() ? "Stop stream" : "Start stream"}</Button>
        <Button onClick={() => lines.set([...lines(), `Line ${lines().length + 1}: appended`])}>
          Append line
        </Button>
      </div>
      <ScrollArea.Root
        stickToBottom
        style={{ "inline-size": "min(18rem, 100%)", "block-size": "10rem" }}
      >
        <ScrollArea.Viewport role="region" aria-label="Live feed">
          <ScrollArea.Content>
            <ol style={{ margin: "0", "padding-inline-start": "1.25rem" }}>
              {lines().map((line) => (
                <li style={{ "padding-block": "0.125rem" }}>{line}</li>
              ))}
            </ol>
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        <ScrollArea.JumpToBottom>Jump to latest</ScrollArea.JumpToBottom>
      </ScrollArea.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<ScrollArea.Root>
  <ScrollArea.Viewport>
    <ScrollArea.Content />
  </ScrollArea.Viewport>
  <ScrollArea.Scrollbar>
    <ScrollArea.Thumb />
  </ScrollArea.Scrollbar>
  <ScrollArea.Scrollbar orientation="horizontal">
    <ScrollArea.Thumb />
  </ScrollArea.Scrollbar>
  <ScrollArea.Corner />
  <ScrollArea.JumpToBottom />
</ScrollArea.Root>
```

| Part           | Renders                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| `Root`         | `<lu-scroll-area>`: give it a size (a height or a max height); the viewport fills it                      |
| `Viewport`     | `<div tabindex="0" data-viewport>`: scrolls natively; `tabindex="-1"` while nothing overflows             |
| `Content`      | `<div>`, at least as wide as what it holds                                                                |
| `Scrollbar`    | `<div aria-hidden="true" data-scrollbar data-orientation>` over an edge; hidden while its axis fits       |
| `Thumb`        | `<div data-thumb>`, sized and moved by the script                                                         |
| `Corner`       | `<div data-corner hidden>`, where the scrollbars meet, shown while both axes overflow                     |
| `JumpToBottom` | `<button command="--scroll-to-bottom">`, hidden while `data-at-bottom` is set; scrolls back to the bottom |

## Headless

```ts
import { ScrollArea } from "@lumiose/ui"; // or "@lumiose/ui/scroll-area"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/scroll-area.css` (0.58 kB brotli) fills `Root` with `Viewport`. Once `:defined`,
custom scrollbars replace native ones, overlaying the edges with room for `Corner`.

Use `class` and the [part attributes](#anatomy), including `[data-scrollbar]`, `[data-thumb]`
and `[data-jump-to-bottom]`.

- `Root` and `Viewport` expose `data-has-overflow-x`, `data-has-overflow-y` and
  `data-overflow-x-start` (also `-x-end`, `-y-start` and `-y-end`). For fades, read the
  pixel distances on `Viewport` from `--lu-scroll-area-overflow-x-start`,
  `--lu-scroll-area-overflow-x-end`, `--lu-scroll-area-overflow-y-start` and
  `--lu-scroll-area-overflow-y-end` (registered with `inherits: false` so scrolling does not
  restyle descendants; pass `inherit` on a child or pseudo-element that needs them).
- `Root` has `[data-scrolling]`, `[data-at-bottom]`, `--lu-scroll-area-corner-width` and
  `--lu-scroll-area-corner-height`.
- Scrollbars use `[data-orientation]`, `[data-hovering]` and `[data-scrolling]`.
  Thumbs use `--lu-scroll-area-thumb-height` or `--lu-scroll-area-thumb-width`.

The [theme](themed-components.md#import-uicss) adds `lu-scroll-area` to `Root` for a bordered, padded box with an inward focus ring.
Thumbs (`--lu-muted-foreground`, 7:1) show on hover, scroll and focus. Each target is at least
24×24px, extending 16px into the content. The 10px track has wheel, keyboard and thumb
alternatives (WCAG 2.5.8).

`JumpToBottom` floats without shifting content. Leave it empty for `--lu-icon-arrow-down`
or supply text for a pill. Fade and movement respect reduced motion.

## Keyboard and focus

- Tab reaches the overflowing viewport, then the jump button if visible. Focusable children
  take focus and scroll into view. Focus can leave freely.
- Arrows scroll a line. Page Up, Page Down and Space scroll a page. Home and End reach
  the top and bottom. Scrolling up pauses following. Reaching the bottom resumes it.
- Activating `JumpToBottom` by keyboard returns focus to the viewport before the button hides.

## Without JavaScript, and the element's script

The viewport scrolls with its native scrollbars, keyboard, wheel, touch and find-in-page.
It keeps `tabindex="0"` even when everything fits. `JumpToBottom` stays hidden.
With `stickToBottom`, supporting browsers start at the last line. Others start at the top.

Use `scrollbar-color`, `scrollbar-width` and `scrollbar-gutter` for native colour, thickness
and space. Custom shapes, overlays and hover-only visibility need the script.

> **Script:** 3.36 kB Brotli.
> The [element](how-it-works.md#lu-scroll-area) adds draggable thumbs, track presses,
> overflow state and live following. It scrolls to the end if needed and respects positions
> restored by Back and Forward.

> **Browser support:** Chrome and Edge 133 and later use
> [`scroll-initial-target`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-initial-target)
> to start at the end. Without JavaScript, browsers that align overflowing content to the end,
> including WebKit 26.6, also start there. With JavaScript, Firefox and Safari scroll to the end
> on upgrade.
>
> `scrollbar-width: none` and `::-webkit-scrollbar`, ResizeObserver, MutationObserver and pointer
> capture work in every supported browser. Invoker commands (`command="--scroll-to-bottom"`) fall
> back to a click listener where `HTMLButtonElement.prototype.command` is unavailable.

## Related

- [Dialog](dialog.md): a modal whose long content scrolls in a Scroll Area.
- [Combobox](combobox.md) and [Select](select.md): lists that scroll on their own.

## API

### ScrollArea.Root

| Prop                    | Type                          | Default |                                                                                                |
| ----------------------- | ----------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `overflowEdgeThreshold` | `number`                      | `0`     | How many px of content past an edge before `data-overflow-*-start` or `-end` applies.          |
| `stickToBottom`         | `boolean`                     | `false` | Pins the viewport to the bottom as content grows; pauses as soon as the user scrolls up.       |
| `stickThreshold`        | `number`                      | `24`    | How many px from the bottom still count as at the bottom for `stickToBottom`/`data-at-bottom`. |
| `onAtBottomChange`      | `(atBottom: boolean) => void` | —       | Called when whether the viewport is within `stickThreshold` of the bottom changes.             |

### ScrollArea.Scrollbar

| Prop          | Type                         | Default      |                                                             |
| ------------- | ---------------------------- | ------------ | ----------------------------------------------------------- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | The edge and axis: the inline end, or the bottom.           |
| `keepMounted` | `boolean`                    | `false`      | Keeps the scrollbar shown while its axis does not overflow. |

### The other parts

Pass native props to each part. Name `Viewport` with `aria-label` and add `role="region"` for
a section people should find. Pointer scrollbars are `aria-hidden`.

`JumpToBottom` targets its root. Set `lang` on the root or button to override the page
language (“Jump to bottom” in English), or pass text or an icon. An external button can
[send the same command](how-it-works.md#lu-scroll-area).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `JumpToBottom` | — | A function that forwards props to the native button. |
| `nativeButton` | `JumpToBottom` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Viewport`, `Content`, `Scrollbar`, `Thumb`, `Corner` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's ScrollArea.** The custom properties are `--lu-scroll-area-*` (Base
UI's `--scroll-area-*`); the viewport is focusable while it overflows; `stickToBottom` and
`JumpToBottom` are additions for streaming feeds.
