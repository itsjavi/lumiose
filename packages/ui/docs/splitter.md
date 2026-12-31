# Splitter

> Resizable and collapsible side panels following the WAI-ARIA APG Window Splitter pattern. A script adds pointer and touch dragging, keyboard resizing, RTL axis handling, and collapse/expand toggling via `Splitter.CollapseTrigger`. Panels render at their initial sizes in server HTML without JavaScript.

## Examples

A workspace with a resizable, collapsible sidebar and a toggle button in the main pane:

```tsx check
import { Splitter } from "@lumiose/ui";

export function WorkspaceSplitter() {
  return (
    <Splitter.Root defaultSizes={[32, 68]} class="lu-splitter" style="min-block-size: 10rem;">
      <Splitter.Panel id="workspace-sidebar" minSize={18} maxSize={50} collapsible>
        <p>Sidebar</p>
      </Splitter.Panel>
      <Splitter.ResizeTrigger aria-label="Resize sidebar" />
      <Splitter.Panel id="workspace-main" minSize={30}>
        <Splitter.CollapseTrigger panel="workspace-sidebar" aria-label="Toggle sidebar" />
        <p>Main content</p>
      </Splitter.Panel>
    </Splitter.Root>
  );
}
```

### Resize without dragging

To meet [WCAG 2.5.7](accessibility.md#known-gaps), give people a way to resize with taps
or clicks. In an island, these buttons change the sidebar by one percentage point.
`bind:sizes` keeps them in sync with dragging and the arrow keys.

```tsx check
import { Splitter } from "@lumiose/ui";
import { signal } from "lumiose";

export function ResizeSidebar() {
  const sizes = signal([40, 60]);
  const width = () => sizes()[0]!;
  function resize(by: number) {
    const next = Math.max(25, Math.min(60, width() + by));
    sizes.set([next, 100 - next]);
  }

  return (
    <>
      <Splitter.Root bind:sizes={sizes} class="lu-splitter">
        <Splitter.Panel role="group" aria-label="Sidebar" minSize={25} maxSize={60}>
          Sidebar
        </Splitter.Panel>
        <Splitter.ResizeTrigger />
        <Splitter.Panel>Main content</Splitter.Panel>
      </Splitter.Root>
      <button type="button" class="lu-button" disabled={width() <= 25} onClick={() => resize(-1)}>
        Narrow sidebar
      </button>
      <button type="button" class="lu-button" disabled={width() >= 60} onClick={() => resize(1)}>
        Widen sidebar
      </button>
    </>
  );
}
```

## Anatomy

```tsx
<Splitter.Root>
  <Splitter.Panel id="sidebar">
    <Splitter.CollapseTrigger panel="sidebar" />
  </Splitter.Panel>
  <Splitter.ResizeTrigger />
  <Splitter.Panel id="main" />
</Splitter.Root>
```

| Part              | Renders                                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `Root`            | `<lu-splitter data-orientation>` flex container for panels and resize handles                               |
| `Panel`           | `<div data-panel>` sized with `--lu-splitter-size`; sets `data-collapsed` and `inert` when collapsed to `0` |
| `ResizeTrigger`   | `<div role="separator" tabindex="0">` with `aria-orientation`, `aria-controls`, `aria-value*`               |
| `CollapseTrigger` | `<button type="button" command="--toggle-panel" commandfor>` targeting a panel by `id`                      |

## Headless

```ts
import { Splitter } from "@lumiose/ui"; // or "@lumiose/ui/splitter"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/splitter.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `.lu-splitter` on `Splitter.Root`. Each `ResizeTrigger` keeps a
`24px` interactive hit target (`1.5rem`) with a centered hairline and grip bar, an inward focus
ring on keyboard focus, and `forced-colors: active` system colours. An empty `CollapseTrigger`
renders a directional `--lu-icon-chevron-right` (or `--lu-icon-chevron-down` when vertical) mask
that mirrors in `[dir="rtl"]` and rotates when expanded. Transitions run only under
`@media (prefers-reduced-motion: no-preference)`.

**With your own CSS**, style parts using `class`, `[data-orientation="vertical"]`,
`[data-dragging]`, `[data-collapsed]`, `[aria-expanded="true"]`, `[aria-disabled="true"]`, and
`--lu-splitter-size`.

`@lumiose/ui/splitter.css` (0.22 kB brotli) lays out the flex container, applies
`--lu-splitter-size` to panels, hides panels collapsed to `0`, disables touch scrolling and text
selection on resize triggers, and sets `col-resize` / `row-resize` cursors.

## Keyboard and focus

| Key                                | Does                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| Tab                                | Moves focus to each enabled `ResizeTrigger` and `CollapseTrigger`.                    |
| ArrowRight / ArrowLeft             | Resizes a horizontal splitter by `step` (mirrored inside `dir="rtl"`).                |
| ArrowDown / ArrowUp                | Resizes a vertical splitter by `step`.                                                |
| Shift + Arrow / PageUp / PageDown  | Resizes by `largeStep`.                                                               |
| Home / End                         | Collapses an adjacent collapsible panel or jumps to its minimum/maximum allowed size. |
| Enter                              | Toggles collapse on the adjacent collapsible panel (preferring the preceding panel).  |
| Space / Enter (on CollapseTrigger) | Toggles the targeted panel between collapsed and its last expanded size.              |

## Without JavaScript

Without JavaScript, panels render as a flex row or column sized with `--lu-splitter-size` from
`defaultSizes` (or split evenly), with `aria-orientation`, `aria-controls`, `aria-valuenow`,
`aria-valuemin`, `aria-valuemax`, `aria-expanded`, and `inert` already set in server HTML.
The script adds pointer and touch dragging, keyboard resizing, collapse/expand
toggling (including a click fallback when invoker commands are unavailable), and live ARIA updates.

> **Script:** 3.61 kB Brotli.

> **Browser support:** Works in all modern browsers. `CollapseTrigger` uses native invoker commands
> (`command="--toggle-panel"` and `commandfor`) where supported, with an automatic click fallback in
> browsers without `HTMLButtonElement.prototype.command`.

## Related

- [Collapsible](collapsible.md): show and hide a single disclosure section.
- [Separator](separator.md): a static hairline divider between content.
- [Scroll Area](scroll-area.md): scrollable panel contents with custom scrollbars.

## API

### Splitter.Root

| Prop            | Type                         | Default        |                                                                                      |
| --------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `orientation`   | `"horizontal" \| "vertical"` | `"horizontal"` | Axis along which panels are arranged and resized.                                    |
| `sizes`         | `number[]`                   |                | Controlled panel sizes as percentages (`0`–`100`). Pair with `onSizesChange`.        |
| `defaultSizes`  | `number[]`                   | equal split    | Initial panel sizes as percentages when `sizes` is omitted.                          |
| `onSizesChange` | `(sizes: number[]) => void`  |                | Called with the updated percentage sizes after a drag, key press or collapse toggle. |
| `bind:sizes`    | `Signal<number[]>`           |                | Stands in for `sizes` and `onSizesChange`.                                           |
| `step`          | `number`                     | `5`            | Percentage step for arrow keys on a `ResizeTrigger`.                                 |
| `largeStep`     | `number`                     | `10`           | Percentage step for Shift+Arrow, PageUp and PageDown.                                |
| `disabled`      | `boolean`                    | `false`        | Disables resizing on every `ResizeTrigger` in this splitter.                         |

Every other prop passes through to `<lu-splitter>`: `id`, `class`, `style`, `dir`.

### Splitter.Panel

| Prop                | Type                           | Default |                                                                                              |
| ------------------- | ------------------------------ | ------- | -------------------------------------------------------------------------------------------- |
| `id`                | `string`                       |         | Panel identifier, used as the DOM `id` and targeted by `CollapseTrigger`'s `panel` prop.     |
| `minSize`           | `number`                       | `0`     | Minimum size as a percentage (`0`–`100`) while expanded.                                     |
| `maxSize`           | `number`                       | `100`   | Maximum size as a percentage (`0`–`100`).                                                    |
| `collapsible`       | `boolean`                      | `false` | Allows collapsing via `CollapseTrigger`, Enter on an adjacent handle, or drag past midpoint. |
| `collapsedSize`     | `number`                       | `0`     | Size as a percentage (`0`–`100`) when collapsed.                                             |
| `collapsed`         | `boolean`                      |         | Controlled collapsed state. Pair with `onCollapsedChange`.                                   |
| `defaultCollapsed`  | `boolean`                      | `false` | Initial collapsed state when `collapsed` is omitted.                                         |
| `onCollapsedChange` | `(collapsed: boolean) => void` |         | Called when the panel collapses (`true`) or expands (`false`).                               |
| `bind:collapsed`    | `Signal<boolean>`              |         | Stands in for `collapsed` and `onCollapsedChange`.                                           |

### Splitter.ResizeTrigger

| Prop       | Type      | Default   |                                                                          |
| ---------- | --------- | --------- | ------------------------------------------------------------------------ |
| `disabled` | `boolean` | `false`   | Disables resizing on this handle and removes it from the tab order.      |
| `children` | `Element` | grip mark | Optional custom handle content; omitted, the default theme draws a grip. |

`ResizeTrigger` takes `<div>` props except `role`. Its default name uses the preceding panel's
`aria-labelledby` or `aria-label` (for example, “Resize Sidebar”). An unnamed panel gets its
position instead (“Resize panel 1”). The action and fallback name use the page's language.
Override it with `lang` on `Root` or the handle, or set `aria-label` or `aria-labelledby` on
the handle to supply the whole name.

The handle's `aria-orientation` is perpendicular to `Root`'s `orientation`. It is `"vertical"`
for side-by-side panels and `"horizontal"` for stacked panels.

### Splitter.CollapseTrigger

| Prop       | Type      | Default      |                                                                                   |
| ---------- | --------- | ------------ | --------------------------------------------------------------------------------- |
| `panel`    | `string`  | required     | The `id` of the `Splitter.Panel` to collapse or expand.                           |
| `children` | `Element` | chevron icon | Optional custom button label or icon; omitted, the default theme draws a chevron. |

`CollapseTrigger` takes `<button>` props except `type`. It can be placed inside the target panel,
inside another panel, inside `Splitter.Root`, or elsewhere on the page. When `children` and
`aria-label`/`aria-labelledby` are omitted, the label uses the page's language (`"Toggle panel"` in
English). Set `lang` on `Root` or the button to override it.

### Events

The element `Root` renders fires `sizeschange` when the user changes the panels' sizes, and each
panel `<div>` fires `collapsedchange` when it collapses or expands; neither bubbles. The element's
`sizes` property and its methods are in [How it works](how-it-works.md#lu-splitter).
