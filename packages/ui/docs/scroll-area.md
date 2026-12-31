# Scroll Area

> A scrolling region with custom scrollbars laid over native scrolling, after Base UI's ScrollArea. The viewport scrolls natively (the wheel, touch, the keyboard, find-in-page), is focusable while it overflows, and traps nothing; without JavaScript its native scrollbars show. A script hides them and draws its own, which show on hover, while scrolling and while focused, take a thumb drag and a track press, expose overflow and `data-at-bottom`, and can follow streaming content with `stickToBottom`.

## Examples

```tsx check
import { ScrollArea } from "@lumiose/ui";

const RELEASES = ["1.4.0", "1.3.2", "1.3.1", "1.3.0", "1.2.0", "1.1.0", "1.0.0"];

export function ReleaseList() {
  return (
    <ScrollArea.Root
      class="lu-scroll-area"
      style={{ "inline-size": "14rem", "block-size": "9rem" }}
    >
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

### Stick to bottom

Enable `stickToBottom` for streaming chats and live logs. Scroll up to pause following; click
**Jump to latest** or scroll back to the bottom to resume.

```tsx check
import { ScrollArea } from "@lumiose/ui";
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
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button type="button" class="lu-button" onClick={toggle}>
          {streaming() ? "Stop stream" : "Start stream"}
        </button>
        <button
          type="button"
          class="lu-button"
          onClick={() => lines.set([...lines(), `Line ${lines().length + 1}: appended`])}
        >
          Append line
        </button>
      </div>
      <ScrollArea.Root
        class="lu-scroll-area"
        stickToBottom
        style={{ "inline-size": "18rem", "block-size": "10rem" }}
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
The optional `@lumiose/ui/scroll-area.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-scroll-area` on `Root`: a bordered box, padded content, 10px
scrollbars whose thumbs (`--lu-muted-foreground`, 7:1) show while the pointer is over the
area, while it scrolls and while it has focus, and an inward focus ring on the viewport. Each
thumb takes presses over 24 by 24 px at least (WCAG 2.5.8), reaching 16px into the content; the
track stays 10px, which the wheel, the keyboard and the thumb stand in for.

`ScrollArea.JumpToBottom` floats above the bottom edge so showing or hiding it never shifts layout.
Leave it empty for the `--lu-icon-arrow-down` icon button, or pass text for a pill button. Its
opacity and translate transitions respect `prefers-reduced-motion: reduce`.

**With your own CSS**, style the parts through `class`, `[data-scrollbar]`, `[data-thumb]`,
`[data-orientation]`, `[data-hovering]`, `[data-scrolling]`, `[data-at-bottom]`,
`[data-jump-to-bottom]` and the overflow attributes and custom properties above; a fade at an
edge reads `--lu-scroll-area-overflow-y-end`.

`@lumiose/ui/scroll-area.css` (0.51 kB brotli) fills the root with the viewport, hides the native
scrollbar once the script runs (`:defined`) and the custom ones until then, places the scrollbars
over the edges leaving room for the corner, places `JumpToBottom` over the bottom edge without
layout shift, and sizes the thumbs from the custom properties.

## Keyboard and focus

| Key                         | Does                                                                |
| --------------------------- | ------------------------------------------------------------------- |
| Tab                         | Onto the viewport while it overflows, then `JumpToBottom` if shown. |
| Arrow keys                  | Scroll a line; upward keys pause `stickToBottom`.                   |
| Page Up / Page Down / Space | Scroll a page; upward keys pause `stickToBottom`.                   |
| Home / End                  | The top (pauses `stickToBottom`) or the bottom (resumes it).        |

The keys are the browser's own scrolling of the focused viewport. A focusable child (a link) takes
focus first, and the viewport scrolls it into view. Activating `JumpToBottom` from the keyboard
returns focus to the viewport so it is never lost when the button hides.

## Without JavaScript, and the element's script

The viewport scrolls with its native scrollbars, from the keyboard too. It keeps its
`tabindex="0"` then, so an area that does not overflow is a tab stop with nothing to scroll: one
reason to name it. `JumpToBottom` stays hidden until the script runs.

With `stickToBottom`, the viewport starts at the last line where the browser supports
[initial scrolling](#without-javascript-and-the-elements-script). Other browsers start at the top. The script scrolls
to the end if needed and preserves a position restored on Back or Forward.

The script hides the native scrollbars and runs the custom ones: thumbs sized and moved on every scroll and
resize (a ResizeObserver follows content that grows), dragging and track presses, the wheel over
a scrollbar (which scrolls the viewport, and the page once the viewport is at its end), hover and
scrolling states, the overflow attributes and variables, the corner, right to left, and
stick-to-bottom tracking (a MutationObserver and ResizeObserver follow content while pausing
immediately on wheel, touch, keyboard or thumb scrolling upward).

> **Script:** 3.11 kB Brotli.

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

Each part passes the props of its element through. Give the `Viewport` an `aria-label`, and
`role="region"` when it holds a section people should find: it is a tab stop while it overflows
(and in server HTML before the script, which cannot know whether it will). The scrollbars are
`aria-hidden` pointer conveniences, since the viewport itself scrolls from the keyboard.

`ScrollArea.JumpToBottom` renders a button wired to the root with `command="--scroll-to-bottom"`
and `commandfor`. Leave it empty for the default theme's arrow icon, or pass text or your own icon.
The default label uses the page's language (`"Jump to bottom"` in English). Set `lang` on
`Root` or the button to override it. An external button can also invoke the same command by setting
`command="--scroll-to-bottom"` and `commandfor` to the root's `id`.

**Data attributes and CSS variables.** On Root and Viewport: `data-has-overflow-x`,
`data-has-overflow-y`, `data-overflow-x-start`, `-x-end`, `-y-start`, `-y-end`, `data-scrolling`
(Root), `data-at-bottom` (Root, while within `stickThreshold` of the bottom). On the Viewport:
`--lu-scroll-area-overflow-x-start` (and `-x-end`, `-y-start`, `-y-end`), the px of content past
each edge, for fades. On the Scrollbars: `data-orientation`, `data-hovering`, `data-scrolling`,
and `--lu-scroll-area-thumb-height` (or `-width`). On Root: `--lu-scroll-area-corner-width` and
`-height`.

**From a script.** The element `Root` renders fires `atbottomchange` and has a
`scrollToBottom()` method ([How it works](how-it-works.md#lu-scroll-area)).

**What CSS can do alone.** `scrollbar-color`, `scrollbar-width` and `scrollbar-gutter` recolour
and thin the native scrollbar in every current browser, with no script; they cannot shape it, lay
it over the content, or show it only on hover. Style the native scrollbar that way for pages
without JavaScript; the custom scrollbars take over once the script runs.

**Differences from Base UI's ScrollArea.** The custom properties are `--lu-scroll-area-*` (Base
UI's `--scroll-area-*`); the viewport is focusable while it overflows; `stickToBottom` and
`JumpToBottom` are additions for streaming feeds; no `render`.
