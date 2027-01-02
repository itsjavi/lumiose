# Toast

> Toast announces a short notice without moving focus. Use one to confirm a save, report an error or offer a retry.

## Examples

```sh
npx lumiose ui add toast
```

```tsx check
import { Toast } from "#/components/ui/toast.tsx";
import { Button } from "#/components/ui/button.tsx";

export function SaveButton() {
  const toasts = Toast.createToastManager();
  return (
    <Toast.Provider toastManager={toasts}>
      <Button
        variant="primary"
        onClick={() =>
          toasts.add({
            type: "success",
            title: "Saved",
            description: "Your changes are live.",
          })
        }
      >
        Save
      </Button>
      <Toast.Viewport>
        {toasts.toasts().map((toast) => (
          <Toast.Root toast={toast}>
            <Toast.Title />
            <Toast.Description />
            <Toast.Close aria-label="Close" />
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Provider>
  );
}
```

### Show a pending upload and offer a retry

Use `promise` to update one notice in place. Keep an error with an action open
with `timeout: 0` (WCAG 2.2.1).

```tsx check
import { Toast } from "#/components/ui/toast.tsx";
import { Button } from "#/components/ui/button.tsx";

export function UploadButton() {
  const toasts = Toast.createToastManager();
  const upload = () =>
    toasts
      .promise(new Promise((resolve) => setTimeout(resolve, 1000)), {
        loading: "Uploading…",
        success: "Uploaded",
        error: "Upload failed",
      })
      .catch(() => undefined);
  const fail = () =>
    toasts.add({
      title: "Upload failed",
      description: "Check your connection and try again.",
      type: "error",
      priority: "high",
      timeout: 0,
      actionProps: { children: "Retry", onClick: upload },
    });
  return (
    <Toast.Provider toastManager={toasts}>
      <Button onClick={upload}>Upload</Button>
      <Button variant="destructive" onClick={fail}>
        Simulate error
      </Button>
      <Toast.Viewport>
        {toasts.toasts().map((toast) => (
          <Toast.Root toast={toast}>
            <Toast.Title />
            <Toast.Description />
            <Toast.Action variant="primary" />
            <Toast.Close aria-label="Close" />
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Provider>
  );
}
```

### Show a form result without an island

Render a plain toast when the form action succeeds. The viewport script handles timing and dismissal.

```tsx check
import { Toast } from "#/components/ui/toast.tsx";

export function SaveResult(props: { saved: boolean }) {
  return (
    <Toast.Viewport>
      {props.saved && (
        <Toast.Root toast={{ title: "Project saved" }}>
          <Toast.Title />
          <Toast.Close aria-label="Close" />
        </Toast.Root>
      )}
    </Toast.Viewport>
  );
}
```

### Share a manager across islands

Import the same module in each island. One renders `Viewport` from the manager.
The others call `toasts.add()`.

```ts check file=toasts.ts
import { Toast } from "#/components/ui/toast.tsx";

export const toasts = Toast.createToastManager();
```

## Anatomy

```tsx
<Toast.Provider>
  <Toast.Viewport>
    <Toast.Root>
      <Toast.Content>
        <Toast.Title />
        <Toast.Description />
      </Toast.Content>
      <Toast.Action />
      <Toast.Close />
    </Toast.Root>
  </Toast.Viewport>
</Toast.Provider>
```

| Part          | Renders                                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| `Provider`    | No element. Holds the toasts' defaults (`timeout`, `limit`) and a manager for `Toast.useToastManager()`.         |
| `Viewport`    | `<lu-toast-viewport role="region" aria-label="Notifications (F6)" tabindex="-1">`, the toasts' region.           |
| `Root`        | `<div role="status" aria-atomic="true">`, a toast: `role="alert"` for a high-priority one.                       |
| `Content`     | `<div>`, around the text.                                                                                        |
| `Title`       | `<h2>`: its children, or else the toast's `title`; nothing without either.                                       |
| `Description` | `<p>`: its children, or else the toast's `description`; nothing without either.                                  |
| `Action`      | `<button type="button">` with the toast's `actionProps`; nothing without them or children.                       |
| `Close`       | `<button type="button" command="--close-toast" commandfor="…">`: a custom invoker command that closes the toast. |

Like Zag, each toast has its own live region (WCAG 4.1.3). Screen readers announce
`status` when idle and `alert` immediately.

## Headless

```ts
import { Toast } from "@lumiose/ui"; // or "@lumiose/ui/toast"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/toast.css` in `lu.core` fixes the viewport to the bottom end,
resets popover borders, padding and centring, hides excess toasts regardless of `display`
and reserves swipe axes with `touch-action`. Pinch zoom stays available where supported
(except Safari).

Use `class` and these hooks.

- `[data-type]` reflects `type`. `[data-starting-style]` marks the first frame and
  `[data-ending-style]` the exit animation.
- `[data-swiping]` and `--lu-toast-swipe-movement-x` and `--lu-toast-swipe-movement-y` track movement in pixels.
  `[data-swipe-direction]` (`up`, `down`, `left` or `right`) stays through dismissal.
- `--lu-toast-index` starts at 0 on the first visible toast. `[data-limited]` marks hidden ones.
  `[data-expanded]` marks hover or keyboard focus in the viewport. The page uses
  `--lu-toast-stack-block-size` for [scroll padding](how-it-works.md#lu-toast-viewport).

The [theme](themed-components.md#import-uicss) adds `lu-toast-viewport` to `Viewport`, `lu-toast` to `Root` and `lu-button` to
`Action`. Popover surfaces stack in a column with a 28px close button. They slide in and
fade out or follow a swipe. Types `"info"`, `"success"` and `"warning"` use the matching
[Alert colours](alert.md#headless). Type `"error"` uses the danger colours and keeps its
thick leading edge. Without overrides, toasts keep the popover colours and the error edge
uses `--lu-destructive`. The type leaves announcement priority unchanged.

## Keyboard and focus

- F6 moves to the region while a toast shows and back from inside it. Escape or Shift+Tab
  on the region also returns focus. Tab moves through buttons.
- Escape in a toast closes it. Keyboard dismissal of a focused toast moves to the next
  toast's first button or restores prior focus. Pointer dismissal restores prior focus.
- A swipe past 40px closes unless pulled back at least 10px from its farthest point.
  Swipes skip buttons, links and fields. Close and Escape work without dragging
  (WCAG 2.5.1 and 2.5.7).
- Timers pause during hover, keyboard focus, a background window or a hidden page.
  They resume with the remaining time. Like Base UI, pressing to focus pauses only
  while the pointer stays. Use `timeout: 0` for actions or text worth rereading.

Pressing inside a toast leaves menus, popovers and comboboxes open. Toasts remain
usable and announced over a modal dialog.

## Without JavaScript, and the element's script

Server HTML includes the region and its notices, text, roles and buttons at the window's
bottom end. Notices stay until navigation. The close button does nothing.
Use an island to add, update and close notices through a manager.

> **Script:** 2.80 kB Brotli.
> Loaded once per page, including in islands. The [viewport](how-it-works.md#lu-toast-viewport)
> handles the top layer, announcements, modals, timing, limits, dismissal and focus.

> **Browser support:**
>
> - **Popover**: every current browser. Without it, toasts stay out of the top layer.
> - **Invoker commands** (`Toast.Close`): Chrome and Edge 135, Firefox 144, Safari 26.2; elsewhere the
>   script handles the close button's click.

## Related

- [UI components](README.md): the approach, styling and the other components.
- [Dialog](dialog.md): a modal popup, which the toasts' region follows.
- [Data and actions](https://lumiose.dev/docs/concepts/data-and-actions/): a form action's result, for a server-rendered toast.

## API

### Toast.createToastManager

`Toast.createToastManager()` returns a manager that islands can share.

| Method                      | Does                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `toasts()`                  | The open toasts, newest first, read reactively: map them to `Toast.Root`s.                                                          |
| `add(options)`              | Adds a toast and returns its id. With the `id` of an open toast, it updates that one in place.                                      |
| `update(id, options)`       | Changes an open toast in place: the same object, its fields read reactively, so its parts update without a new element.             |
| `close(id?)`                | Closes a toast, or every toast: it gets `transitionStatus: "ending"` and `data-ending-style`, then leaves after its exit animation. |
| `promise(promise, options)` | Shows a loading toast while `promise` runs (it stays), then turns it into a success or an error toast; returns `promise`.           |

Both `add` and `update` take these options.

| Option        | Type                              | Default |                                                                                                                                                                                              |
| ------------- | --------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                          | made up | An id of your own, to update or close the toast later.                                                                                                                                       |
| `title`       | `string`                          |         | Shown by `Toast.Title`.                                                                                                                                                                      |
| `description` | `string`                          |         | Shown by `Toast.Description`.                                                                                                                                                                |
| `type`        | `string`                          |         | A type of your own (`"success"`, `"error"`, `"loading"`): the toast's `data-type`, for styling.                                                                                              |
| `timeout`     | `number`                          | `5000`  | Milliseconds before it closes on its own; `0` keeps it until closed. The provider's `timeout` sets the default.                                                                              |
| `priority`    | `"low" \| "high"`                 | `"low"` | `"high"` announces it at once (`role="alert"`), for errors that need attention.                                                                                                              |
| `actionProps` | `JSX.IntrinsicElements["button"]` |         | Only `children`, `onClick`, `class`, `disabled` and `aria-*` reach the action. Notification payloads cannot set `type`, `formaction` or `style`. Set other props directly on `Toast.Action`. |
| `onClose`     | `() => void`                      |         | Called when it starts closing.                                                                                                                                                               |
| `onRemove`    | `() => void`                      |         | Called once it is removed, after its exit animation.                                                                                                                                         |

`promise`'s options are `loading`, `success` and `error`: options, a title, or (for `success` and
`error`) a function of the result. The loading toast has `type: "loading"` and `timeout: 0`; the
others `type: "success"` or `"error"` and the default timeout.

### Toast.Provider

| Prop           | Type           | Default   |                                                                                                                                      |
| -------------- | -------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `toastManager` | `ToastManager` | a new one | The manager its toasts come from, for `Toast.useToastManager()`.                                                                     |
| `timeout`      | `number`       | `5000`    | Milliseconds before a toast closes on its own; `0` keeps toasts open.                                                                |
| `limit`        | `number`       | `3`       | How many toasts show at once; older ones wait, hidden and paused, until a newer one closes. The toast that holds focus always shows. |

`Toast.useToastManager()` returns the closest provider's manager.

### Toast.Root

| Prop             | Type                                      | Default             |                                                                  |
| ---------------- | ----------------------------------------- | ------------------- | ---------------------------------------------------------------- |
| `toast`          | `ToastObject \| ToastOptions`             |                     | The toast: one from a manager, or a plain object in server HTML. |
| `swipeDirection` | `("up" \| "down" \| "left" \| "right")[]` | `["down", "right"]` | The directions a swipe closes it in; `[]` turns swiping off.     |

### The other parts

Native props pass through, including `class`, `style`, `aria-*`, `data-*`, handlers and `ref`.
Override defaults such as `role`, `aria-label` and `type`. `Close` targets its root's
[id](README.md#ids). The parts own `command` and `commandfor`.

- **`Viewport`** uses the page language. Override it with `lang` or an `aria-label` including F6.
- **`Root`** accepts `on:close`. Call `event.preventDefault()` to keep it open with its timer stopped.
- The themed `Action` takes `variant="primary"`, `"secondary"` or `"destructive"`. Name `Close` with text or `aria-label`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Action`, `Close` | — | A function that forwards props to the native button. |
| `nativeButton` | `Action`, `Close` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Root`, `Content`, `Title`, `Description` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Toast.** Toasts are live regions. Base UI uses non-modal dialogs.
Plain objects work in server HTML without a manager. The viewport uses the top layer without
`Portal` or `Positioner`. No generic `data` payload, collapsed deck expansion (`expanded`).
`actionProps` accepts only the keys listed above.
