# Dialog

> Dialog opens a modal window and keeps focus inside it. With `role="alertdialog"`, clicking outside leaves the confirmation open.

## Examples

```sh
npx lumiose ui add dialog
```

```tsx check
import { Dialog } from "#/components/ui/dialog.tsx";

export function DeleteProject() {
  return (
    <Dialog.Root role="alertdialog">
      <Dialog.Trigger>Delete project…</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title>Delete project?</Dialog.Title>
        <Dialog.Description>This removes the project and its deployments.</Dialog.Description>
        <footer role="none">
          <Dialog.Close value="cancel">Cancel</Dialog.Close>
          <Dialog.Close variant="destructive" value="delete">
            Delete
          </Dialog.Close>
        </footer>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
```

> **Browser support:** Invoker commands (`command` and `commandfor`) work in Chrome and Edge 135, Firefox 144, Safari 26.2.
> Older browsers need the script for the buttons. Outside clicks need `closedby`
> (Chrome 134 and Firefox 141, Safari Technology Preview) or the script. Otherwise use Escape.

### Edit profile

In an island, an outside button can open the dialog. The signal follows every close. `bind:open={open}` is short for `open={open()}` plus
`onOpenChange={(next) => open.set(next)}`.

```tsx check
import { Dialog } from "#/components/ui/dialog.tsx";
import { Button } from "#/components/ui/button.tsx";
import { signal } from "lumiose";

export function EditProfile() {
  const open = signal(false);
  const saved = signal("");
  return (
    <>
      <Button type="button" onClick={() => open.set(true)}>
        Edit profile
      </Button>
      <Dialog.Root bind:open={open}>
        <Dialog.Popup on:close={(event) => saved.set(event.currentTarget.returnValue)}>
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.Description>Your name as others see it.</Dialog.Description>
          <footer role="none">
            <Dialog.Close variant="primary" value="save">
              Save
            </Dialog.Close>
          </footer>
        </Dialog.Popup>
      </Dialog.Root>
      <p>{open() ? "Editing…" : `Last answer: ${saved() || "none"}`}</p>
    </>
  );
}
```

## Anatomy

```tsx
<Dialog.Root>
  <Dialog.Trigger />
  <Dialog.Popup>
    <Dialog.Title />
    <Dialog.Description />
    <Dialog.Close />
  </Dialog.Popup>
</Dialog.Root>
```

| Part          | Renders                                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Root`        | No element. Holds the state and the ids the other parts share.                                                                |
| `Trigger`     | `<button type="button" command="show-modal" commandfor="…" aria-haspopup="dialog" aria-expanded="…">`                         |
| `Popup`       | `<dialog closedby="…">`, labelled by its `Title` and described by its `Description`; `role="alertdialog"` for an alert dialog |
| `Title`       | `<h2>`, which names the dialog.                                                                                               |
| `Description` | `<p>`, which describes it.                                                                                                    |
| `Close`       | `<button type="button" command="close" commandfor="…">`: its `value` becomes the dialog's `returnValue`.                      |

The trigger can sit anywhere inside `Root`, and a popup may have several close buttons. `Title` and
`Description` go inside `Popup`. A dialog may contain another `Dialog.Root`: the inner dialog
opens on top of the outer one.

## Headless

```ts
import { Dialog } from "@lumiose/ui"; // or "@lumiose/ui/dialog"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/dialog.css` entry provides the [scroll lock](how-it-works.md#native-dialogs).

Style `class`, `dialog[open]`, `:modal`, `::backdrop` and `[role="alertdialog"]`.
The script sets `data-nested-dialog-open` and counts open inner dialogs in `--lu-nested-dialogs`.
Without it, use `dialog:has(dialog[open])`.

The [theme](themed-components.md#import-uicss) uses `lu-dialog` on `Popup` and `lu-button`
on `Trigger` and `Close`. The button variants render `data-variant="primary"`,
`data-variant="secondary"` or `data-variant="destructive"`. The theme styles the title,
description, backdrop and `<footer role="none">` with `--lu-` colours and fades and zooms the
popup. See [Fade a dialog](theming.md#fade-a-dialog).

## Keyboard and focus

Follow the [dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

- Enter or Space opens the dialog from its trigger. Focus moves to `autofocus`, the first
  tab stop or the dialog itself. Touch skips the tab stop.
- Tab and Shift+Tab stay inside. Put menus and other popups inside `Popup` too.
- Escape closes only the top dialog, including an alert, unless it ends input composition.
  A click outside dismisses only a regular dialog. Closing also closes nested popovers,
  menus and dialogs and restores focus to the opener or another trigger.

## Without JavaScript, and the client script

The trigger, the close buttons, Escape and outside clicks use native HTML. A live
`aria-expanded`, `open`, `onOpenChange` and `bind:open` need an island.
Even `open={true}` waits for hydration.

> **Script:** 1.65 kB Brotli, once per page without the Lumiose runtime, including in islands.
> It handles [focus, dismissal and nested dialogs](how-it-works.md#native-dialogs) for every `<dialog>`.

## Related

- [UI components](README.md): the approach, styling, the default theme and the other components.
- [Islands](https://lumiose.dev/docs/concepts/islands/): running a component in the browser, for `open` and
  `onOpenChange`.
- [JSX](https://lumiose.dev/docs/concepts/jsx/): native events with `on:` and `ref`.

## API

### Dialog.Root

| Prop           | Type                        | Default    | Description                                                           |
| -------------- | --------------------------- | ---------- | --------------------------------------------------------------------- |
| `open`         | `boolean`                   | —          | Opens or closes the dialog in the browser. Server HTML starts closed. |
| `onOpenChange` | `(open: boolean) => void`   | —          | Runs after any open or close, including changes to `open`.            |
| `bind:open`    | `Signal<boolean>`           | —          | Combines `open` and `onOpenChange`.                                   |
| `role`         | `"dialog" \| "alertdialog"` | `"dialog"` | An alert requires an answer or Escape.                                |

Omit the state props to let the dialog manage itself.

### The other parts

Pass native props, including `class`, `style`, `aria-*`, `data-*`, events and `ref`.
You can override defaults such as `type`, `aria-haspopup`, `aria-expanded`, `closedby`
and the labelling attributes. The parts own `command`, `commandfor` and the
[popup id](README.md#ids) its triggers target.

- **`Trigger`** stays `aria-expanded="false"` in server HTML. An open modal makes it inert.
  The themed trigger and close buttons take `variant="primary"`, `"secondary"` or `"destructive"`.
- **`Popup`** defaults to `closedby="any"`, or `"closerequest"` for alerts. Set `"none"` to
  block both Escape and outside clicks. Cancelling `cancel` can only block the first of
  repeated close requests. Native `on:toggle` runs before `onOpenChange`. After any close,
  `on:close` reads the button value from `event.currentTarget.returnValue`. Escape leaves it unchanged.
- **`Title`** and **`Description`** supply the ids for `aria-labelledby` and `aria-describedby`
  only when present. An island tracks changes. Without a title, give `Popup` an `aria-label`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Close` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `Close` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Title`, `Description` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Dialog.** One component covers both Dialog and AlertDialog through
`role="alertdialog"` on `Dialog.Root`. No `Portal`, `Backdrop`, or `Viewport` parts: native
`<dialog>` renders in the browser's top layer, where `::backdrop` styles the layer behind it.
Dialogs are always modal (`showModal()`), `closedby` (`"any"`, `"closerequest"`, `"none"`)
controls Escape and outside-click dismissal, and native `autofocus` controls initial focus; there
are no `modal`, `disablePointerDismissal`, `initialFocus`, `finalFocus`, `actionsRef`, detached
trigger `handle`/`payload`, `onOpenChangeComplete` props (use `on:close` and
`event.currentTarget.returnValue` on `Dialog.Popup`).
