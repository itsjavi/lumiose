# Toggle Group

> Group toggle buttons to choose one text alignment or apply several text styles at once.

## Examples

```sh
npx lumiose ui add toggle-group
```

```tsx check
import { Toggle } from "#/components/ui/toggle.tsx";
import { ToggleGroup } from "#/components/ui/toggle-group.tsx";
import { signal } from "lumiose";

export function TextAlignment() {
  const align = signal<string[]>(["left"]);
  return (
    <div style={{ display: "grid", gap: "0.5rem", "justify-items": "center" }}>
      <ToggleGroup aria-label="Text alignment" bind:value={align}>
        <Toggle value="left">Left</Toggle>
        <Toggle value="center">Center</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>
      <p>Aligned: {align()[0] ?? "none"}.</p>
    </div>
  );
}
```

## Anatomy

```tsx
<ToggleGroup aria-label="Alignment">
  <Toggle value="left">Left</Toggle>
  <Toggle value="center">Center</Toggle>
</ToggleGroup>
```

| Part          | Renders                                                                |
| ------------- | ---------------------------------------------------------------------- |
| `ToggleGroup` | `<lu-toggle-group role="group" data-orientation>`; `multiple` if set   |
| `Toggle`      | `<button aria-pressed value>`; the group's tab stop has `tabindex="0"` |

## Headless

```ts
import { Toggle, ToggleGroup } from "@lumiose/ui"; // or "@lumiose/ui/toggle" and "@lumiose/ui/toggle-group"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Toggle Group needs no structural rules.

Style `[data-orientation]` and `[multiple]` on the group, and `[aria-pressed="true"]`,
`:focus-visible` and `:disabled` on its buttons. The [theme](themed-components.md#import-uicss) uses `lu-toggle-group`
and `lu-toggle` to space buttons in a row or, with `data-orientation="vertical"`, a column.

## Keyboard and focus

Tab enters on the last focused toggle, initially the first pressed or first enabled.
The group keeps one tab stop even when it starts in a hidden panel.
Tab again leaves. Arrows move focus without pressing, skipping disabled toggles.
Use Left and Right horizontally (reversed in RTL), Up and Down vertically.
Arrows wrap unless `loopFocus={false}`. Home and End focus the first and last enabled
buttons. Space or Enter presses or releases.

A [Toolbar](toolbar.md) takes over the tab stop and arrow keys. The group still handles presses.

## Without JavaScript, and the element's script

Server HTML sets `aria-pressed` and one tab stop. Toggles show their state but do not change. The [script](how-it-works.md#lu-toggle-group)
moves focus and changes state on server pages and in islands. To submit values use
[Checkbox Group](checkbox-group.md) or [Radio Group](radio-group.md).

> **Script:** 1.05 kB Brotli.

> **Browser support:** Custom elements and `aria-pressed`: every supported browser.

## Related

- [Toggle](toggle.md): one toggle, on its own or in a group.
- [Radio Group](radio-group.md): one choice submitted with a form.
- [Tabs](tabs.md): toggles that switch panels.

## API

### ToggleGroup

| Prop            | Type                           | Default        |                                                                            |
| --------------- | ------------------------------ | -------------- | -------------------------------------------------------------------------- |
| `value`         | `string[]`                     |                | The pressed toggles. Pair it with `onValueChange`, which updates it.       |
| `defaultValue`  | `string[]`                     | `[]`           | The toggles pressed at first.                                              |
| `onValueChange` | `(value: string[]) => void`    |                | Called after the user presses or releases a toggle.                        |
| `bind:value`    | `Signal<string[]>`             |                | Stands in for `value` and `onValueChange`.                                 |
| `multiple`      | `boolean`                      | `false`        | Several toggles can be pressed; otherwise pressing one releases the other. |
| `orientation`   | `"horizontal"` \| `"vertical"` | `"horizontal"` | Which arrow keys move focus.                                               |
| `loopFocus`     | `boolean`                      | `true`         | The arrow keys go from the last toggle to the first, and back.             |
| `disabled`      | `boolean`                      | `false`        | Disables every toggle.                                                     |

Every other prop passes through to `<lu-toggle-group>`: `aria-label`, `aria-labelledby`, `id`,
`class`. Name the group with one of the first two.

With `value`, the group restores your selection after a press until `onValueChange` updates
it. Ignore an empty array to keep one pressed. Reapplying the same selection does nothing.

Each toggle's `value` identifies it. Its `onPressedChange` runs after a successful press,
before `onValueChange`. See [cancelling a press](how-it-works.md#lu-toggle-group).

**Differences from Base UI's ToggleGroup.** No `render`. Focus follows `tabindex` on the toggles
(roving), as Base UI does; disabled toggles are natively `disabled`, so focus skips them.
