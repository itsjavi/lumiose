# Switch

> Switch turns a setting on or off. A screen reader announces a switch, and a form submits its value when on.

## Examples

```sh
npx lumiose ui add switch
```

Add `label` with `npx lumiose ui add label` to space the text beside the switch.

```tsx check
import { Label } from "#/components/ui/label.tsx";
import { Switch } from "#/components/ui/switch.tsx";

export function EmailUpdates() {
  return (
    <Label>
      <Switch.Root name="updates" defaultChecked />
      Email updates
    </Label>
  );
}
```

> **Browser support:** Every supported browser and screen reader understands `role="switch"`
> on a checkbox. Only Safari supports `<input switch>`.

### Follow a setting in an island

```tsx check
import { Label } from "#/components/ui/label.tsx";
import { Switch } from "#/components/ui/switch.tsx";
import { signal } from "lumiose";

export function AirplaneMode() {
  const on = signal(false);
  return (
    <div>
      <Label>
        <Switch.Root name="airplane" bind:checked={on} />
        Airplane mode
      </Label>
      <p>{on() ? "Radios off." : "Radios on."}</p>
    </div>
  );
}
```

## Anatomy

```tsx
<label>
  <Switch.Root /> Label
</label>
```

| Part   | Renders                                                                |
| ------ | ---------------------------------------------------------------------- |
| `Root` | `<input type="checkbox" role="switch">`; `aria-readonly` if read-only. |

## Headless

```ts
import { Switch } from "@lumiose/ui"; // or "@lumiose/ui/switch"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Switch needs no structural rules and has no `switch.css`.

Style `:checked`, `:disabled`, `:focus-visible`, `[aria-readonly="true"]` and
`[aria-invalid="true"]`. Draw a track and thumb with `appearance: none` and `::before`.

The [theme](themed-components.md#import-uicss) uses `lu-switch` on `Root` for a focus ring
and a 40 × 24px square-cornered track. When off, the track is outlined and the 16px thumb
uses the text colour. When on, the track fills with `--lu-selection` and the thumb moves
to the other side and takes `--lu-selection-foreground`. These default to the primary pair.

## Keyboard and focus

Tab stops once. Space or a label click toggles the switch unless it is read-only.
Enter leaves it unchanged.

## Without JavaScript, and the client script

Native toggling, submission, `required`, reset and `disabled` work without a script.
An off switch submits nothing.

> **Script:** 1.31 kB Brotli, shared with [Checkbox](checkbox.md#without-javascript-and-the-client-script).
> It adds `readOnly` and `uncheckedValue`.

## Related

- [Checkbox](checkbox.md): a choice to confirm, submitted with a form.
- [Field](field.md): a description and errors for a switch.

## API

### Switch.Root

| Prop              | Type                         | Default |                                                                                     |
| ----------------- | ---------------------------- | ------- | ----------------------------------------------------------------------------------- |
| `checked`         | `boolean`                    |         | Turns it on or off when it changes. Pair it with `onCheckedChange`.                 |
| `defaultChecked`  | `boolean`                    | `false` | Whether it starts on; a form reset goes back to it.                                 |
| `onCheckedChange` | `(checked: boolean) => void` |         | Called after the user turns it on or off.                                           |
| `bind:checked`    | `Signal<boolean>`            |         | Stands in for `checked` and `onCheckedChange`.                                      |
| `value`           | `string`                     | `"on"`  | What it submits when on.                                                            |
| `readOnly`        | `boolean`                    | `false` | It cannot be toggled, but stays focusable and is submitted.                         |
| `uncheckedValue`  | `string`                     |         | What it submits when off (by the script); by default an off switch submits nothing. |

Other input props pass through, including `name`, `required`, `disabled`, `form`, `id`, `class`,
`aria-*` and events. Your `on:change` runs before `onCheckedChange` on the same event.
[Field](field.md) connects its label to the switch's `id` or generates one.

**Differences from Base UI's Switch.** The switch is the input itself. There is no
`Switch.Thumb`, `nativeButton` or `inputRef`.
