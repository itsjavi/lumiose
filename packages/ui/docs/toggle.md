# Toggle

> Use a toggle button for an action with two states, such as pin, bold or mute. Keep its label the same in both states.

## Examples

```sh
npx lumiose ui add toggle
```

```tsx check
import { Toggle } from "#/components/ui/toggle.tsx";
import { signal } from "lumiose";

export function PinToggle() {
  const pinned = signal(false);
  return (
    <div
      style={{
        display: "flex",
        "align-items": "center",
        gap: "0.75rem",
        "inline-size": "13.5rem",
      }}
    >
      <Toggle bind:pressed={pinned}>Pin</Toggle>
      <span>{pinned() ? "Pinned to the top." : "Not pinned."}</span>
    </div>
  );
}
```

Give an icon-only toggle an `aria-label` that names the action ("Bold"), not its state.

## Anatomy

```tsx
<Toggle aria-label="Bold">B</Toggle>
```

| Part     | Renders                                                     |
| -------- | ----------------------------------------------------------- |
| `Toggle` | `<button type="button" aria-pressed="true">` (or `"false"`) |

## Headless

```ts
import { Toggle } from "@lumiose/ui"; // or "@lumiose/ui/toggle"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Toggle needs no structural rules.

Style `[aria-pressed="true"]`, `:hover`, `:focus-visible` and `:disabled`.
The [theme](themed-components.md#import-uicss) uses `lu-toggle` for a bordered 36px button. A pressed toggle uses
`--lu-selection-foreground` on `--lu-selection`. These default to the primary pair.

## Keyboard and focus

Tab stops once per button. Enter or Space presses or releases it.
In a Toggle Group, use the group's arrow keys.

## Without JavaScript

Server HTML shows `aria-pressed`. Changing it needs an island for a standalone toggle.
A [Toggle Group](toggle-group.md) handles presses on server pages with its own script.
For form submission use [Checkbox](checkbox.md) or [Switch](switch.md).

> **Browser support:** `aria-pressed` on a native button: every browser and screen reader.

## Related

- [Toggle Group](toggle-group.md): toggles that share one value, one or several pressed.
- [Switch](switch.md): an on/off setting submitted with a form.
- [Button](button.md): a plain button.

## API

### Toggle

| Prop              | Type                         | Default |                                                                         |
| ----------------- | ---------------------------- | ------- | ----------------------------------------------------------------------- |
| `pressed`         | `boolean`                    |         | Presses or releases it when it changes. Pair it with `onPressedChange`. |
| `defaultPressed`  | `boolean`                    | `false` | Whether it starts pressed.                                              |
| `onPressedChange` | `(pressed: boolean) => void` |         | Called after the user presses or releases it.                           |
| `bind:pressed`    | `Signal<boolean>`            |         | Stands in for `pressed` and `onPressedChange`.                          |
| `value`           | `string`                     |         | Its identity in a Toggle Group's `value`.                               |

Every other native button prop passes through: `disabled`, `id`, `class`, `aria-label`, `aria-*`,
`onClick` (`type` is always `"button"`). An `on:click` you pass runs before the press; outside a
group, `event.preventDefault()` in it cancels the press.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Toggle` | — | A function that forwards props to the native button. |
| `nativeButton` | `Toggle` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |

**Differences from Base UI's Toggle.** `onPressedChange` gets the new
state only; in a group, a `pressedchange` listener can cancel the press with
`event.preventDefault()`.
