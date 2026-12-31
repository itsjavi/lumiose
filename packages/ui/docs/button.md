# Button

> Button runs an action when pressed. It submits a form only with `type="submit"`.

## Examples

```sh
npx lumiose ui add button
```

```tsx check
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function SavingButton() {
  const saving = signal(false);
  return (
    <Button
      variant="primary"
      disabled={saving()}
      focusableWhenDisabled
      style={{ "min-inline-size": "6rem" }}
      onClick={() => {
        saving.set(true);
        setTimeout(() => saving.set(false), 1500);
      }}
    >
      {saving() ? "Saving…" : "Save"}
    </Button>
  );
}
```

In an island, `focusableWhenDisabled` keeps focus on Save while the request runs.

## Anatomy

```tsx
<Button>Save</Button>
```

| Part     | Renders                                                                       |
| -------- | ----------------------------------------------------------------------------- |
| `Button` | `<button type="button">`; `aria-disabled="true"` with `focusableWhenDisabled` |

## Headless

```ts
import { Button } from "@lumiose/ui"; // or "@lumiose/ui/button"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Button needs no structural rules and has no `button.css`.

Style `:hover`, `:focus-visible`, `:disabled` and `[aria-disabled="true"]`.
The [theme](themed-components.md#import-uicss) uses `lu-button` for a square-cornered, outlined 36px button with a focus ring.
Hovering or pressing turns the surface grey. Disabled buttons fade.

`data-variant="primary"` and `data-variant="destructive"` fill the button with `--lu-primary`
and `--lu-destructive`. Both default to the text colour. [Set the latter](theming.md#the-default-theme)
to make destructive actions red.

## Keyboard and focus

Enter or Space presses the button. Tab skips disabled buttons unless `focusableWhenDisabled` is set.

## Without JavaScript, and the client script

Native actions, submit and reset work. Use `disabled` alone on a server page.
With `focusableWhenDisabled`, the button gets `aria-disabled`. Without the script, such a button still acts.

> **Script:** 0.23 kB Brotli.
> Like Base UI, it cancels clicks, Enter and Space on focusable disabled UI buttons without
> a custom `role`. It also keeps `pointerdown`, `mousedown`, Enter and Space from target and
> bubble handlers. Capture listeners still see them. Tab and toolbar arrows pass through.

> **Browser support:** Native `<button>`: every browser.

## Related

- [Toggle](toggle.md): a button that stays pressed.
- [Form](form.md): a form whose submit button is a Button.
- [Dialog](dialog.md): a Button with `command="show-modal"` opens a dialog without JavaScript.

## API

### Button

| Prop                    | Type      | Default    |                                                                                                                     |
| ----------------------- | --------- | ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `type`                  | `string`  | `"button"` | `"submit"` or `"reset"` to act on its form.                                                                         |
| `disabled`              | `boolean` | `false`    | Natively disabled: out of the tab order, its clicks ignored.                                                        |
| `focusableWhenDisabled` | `boolean` | `false`    | With `disabled`: it stays focusable as `aria-disabled="true"`, and its clicks, presses, Enter and Space do nothing. |

The themed button takes `variant="primary"` or `"destructive"`. Native props pass through, including `name`, `value`, `form`, `command`, `commandfor`,
`popovertarget`, `id`, `class`, `aria-*`, `onClick`.

**Differences from Base UI's Button.** It is always a `<button>`: no `nativeButton` or `render`. For
a link that looks like a button, style an `<a>` with the same class.
