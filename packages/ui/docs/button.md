# Button

> A native `<button>`, after Base UI's Button. It is `type="button"` unless you say otherwise, so it submits a form only when asked to. Disabled it leaves the tab order; with `focusableWhenDisabled` it stays focusable as `aria-disabled="true"` (a loading state keeps focus where it was) and a tiny script cancels its clicks.

## Examples

A save button that keeps focus while it saves, in an island:

```tsx check
import { Button } from "@lumiose/ui";
import { signal } from "lumiose";

export function SavingButton() {
  const saving = signal(false);
  return (
    <Button
      class="lu-button"
      data-variant="primary"
      disabled={saving()}
      focusableWhenDisabled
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
[Per-component entries](installation.md#import-the-stylesheets) are optional.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-button` on it (`data-variant="primary"` or
`data-variant="destructive"` for the others): a 36px tall, square, outlined button with a focus ring, a grey
surface while hovered or pressed, faded when `:disabled` or `[aria-disabled="true"]`. The two
variants are filled with the text colour (`--lu-primary`, `--lu-destructive`): the theme has no red,
so set `--lu-destructive` for one ([Theming](theming.md#the-default-theme)).

**With your own CSS**, style the button and its states: `:hover`, `:focus-visible`, `:disabled`,
`[aria-disabled="true"]`.

Button ships no stylesheet: it needs none to work.

## Keyboard and focus

| Key           | Does                                                                          |
| ------------- | ----------------------------------------------------------------------------- |
| Enter / Space | Presses it, unless it is disabled.                                            |
| Tab           | Moves on. A disabled button is skipped, unless it is focusable when disabled. |

## Without JavaScript, and the client script

A native button: it works, submits and resets with no script. The client script
only cancels the clicks, Enter and Space of its own `aria-disabled` buttons (ones rendered by
`@lumiose/ui` without a `role` of their own), and keeps their presses (`pointerdown`, `mousedown`)
and Enter and Space keys from their handlers and ancestors' bubbling ones, as Base UI does;
listeners that capture still see them, and the other keys (Tab, a toolbar's arrows) go on. Without
it such a button still acts, so a server page that disables a button until something happens should
use `disabled` alone.

> **Script:** 0.23 kB Brotli.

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

Every other native prop passes through: `name`, `value`, `form`, `command`, `commandfor`,
`popovertarget`, `id`, `class`, `aria-*`, `onClick`.

**Differences from Base UI's Button.** It is always a `<button>`: no `nativeButton` or `render`. For
a link that looks like a button, style an `<a>` with the same class.
