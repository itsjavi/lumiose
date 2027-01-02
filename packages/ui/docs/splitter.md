# Splitter

> Splitter lets people resize adjacent panels and collapse a panel to make room for the others.

## Examples

```sh
npx lumiose ui add splitter
```

```tsx check
import { Splitter } from "#/components/ui/splitter.tsx";

export function WorkspaceSplitter() {
  return (
    <Splitter.Root defaultSizes={[32, 68]} style="min-block-size: 10rem;">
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

For [WCAG 2.5.7](accessibility.md#known-gaps), offer taps or clicks too.
These [buttons](button.md) change the sidebar by one percentage point in an island.
`bind:sizes` follows dragging and arrow keys. Add Button with `npx lumiose ui add button`.

```tsx check
import { Splitter } from "#/components/ui/splitter.tsx";
import { Button } from "#/components/ui/button.tsx";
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
      <Splitter.Root bind:sizes={sizes}>
        <Splitter.Panel role="group" aria-label="Sidebar" minSize={25} maxSize={60}>
          Sidebar
        </Splitter.Panel>
        <Splitter.ResizeTrigger />
        <Splitter.Panel>Main content</Splitter.Panel>
      </Splitter.Root>
      <Button disabled={width() <= 25} onClick={() => resize(-1)}>
        Narrow sidebar
      </Button>
      <Button disabled={width() >= 60} onClick={() => resize(1)}>
        Widen sidebar
      </Button>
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
The optional `@lumiose/ui/splitter.css` (0.22 kB brotli) sizes flex panels with `--lu-splitter-size`,
hides panels collapsed to zero and prevents scrolling and text selection on handles.
Handles use `col-resize` or `row-resize` cursors.

Use `class`, `[data-orientation="vertical"]`, `[data-dragging]`, `[data-collapsed]`,
`[aria-expanded="true"]` and `[aria-disabled="true"]`.

The [theme](themed-components.md#import-uicss) styles `.lu-splitter` on `Root`. Handles have a 24px (1.5rem) target, centred
hairline and grip, inward focus ring and system colours in forced colours.
Empty collapse buttons use `--lu-icon-chevron-right` or, when vertical, `--lu-icon-chevron-down`.
The chevron mirrors in `[dir="rtl"]` and rotates on expansion. Transitions respect reduced motion.

## Keyboard and focus

Follow the [window splitter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/).

- Tab reaches enabled handles and collapse buttons.
- Left and Right resize by `step` horizontally (reversed in RTL), Up and Down vertically.
  Shift+Arrow, Page Up and Page Down resize by `largeStep`.
- Home and End collapse an adjacent collapsible panel or jump to its minimum or maximum.
- Enter on a handle toggles an adjacent collapsible panel, preferring the preceding one.
  Enter or Space on a collapse button toggles its target, restoring the last expanded size.

## Without JavaScript

In server HTML, panels render as a flex row or column at `defaultSizes` or equal sizes. The panels
keep their configured sizes when the script loads, including under strict CSP. Server HTML includes
`aria-orientation`, `aria-controls`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`,
`aria-expanded` and `inert` where applicable.

> **Script:** 3.61 kB Brotli.
> The [element](how-it-works.md#lu-splitter) adds pointer and touch dragging, keyboard resizing,
> collapse controls and live ARIA updates.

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

Pass `<div>` props except `role`. Handles are perpendicular to the layout, vertical between
side-by-side panels and horizontal between stacked ones. The name uses the preceding panel's
`aria-labelledby` or `aria-label` (“Resize Sidebar”) or its position (“Resize panel 1”).
Set `lang` on `Root` or the handle to override the page language, or name the handle
with `aria-label` or `aria-labelledby`.

### Splitter.CollapseTrigger

| Prop       | Type      | Default      |                                                                                   |
| ---------- | --------- | ------------ | --------------------------------------------------------------------------------- |
| `panel`    | `string`  | required     | The `id` of the `Splitter.Panel` to collapse or expand.                           |
| `children` | `Element` | chevron icon | Optional custom button label or icon; omitted, the default theme draws a chevron. |

Pass `<button>` props except `type`. Place it in either panel, anywhere in `Root` or elsewhere
on the page. Without children, `aria-label` or `aria-labelledby`, it uses “Toggle panel” in
the page language. Override it with `lang` on `Root` or the button.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `CollapseTrigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `CollapseTrigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Panel`, `ResizeTrigger` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
