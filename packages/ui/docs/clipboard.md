# Clipboard

> Copies a string `value` or a `target` element's text to the clipboard with timed feedback and accessible `role="status"` announcements. Without JavaScript, `Clipboard.Input` remains a selectable readonly text field while `Clipboard.Trigger` stays hidden until its script runs.

## Examples

### Copyable command field

A readonly input and icon copy button inside one outer frame, with zero layout shift during copy:

```tsx check
import { Clipboard } from "@lumiose/ui";

export function InstallCommandClipboard() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Clipboard.Root defaultValue="pnpm add @lumiose/ui" class="lu-clipboard">
        <Clipboard.Label>Install package</Clipboard.Label>
        <Clipboard.Control>
          <Clipboard.Input />
          <Clipboard.Trigger />
        </Clipboard.Control>
      </Clipboard.Root>
    </div>
  );
}
```

### Copying a target element with text indicator

Point `target` at any element `id` (such as a `<code>` snippet) and swap text labels with
`Clipboard.Indicator` without an island:

```tsx check
import { Clipboard } from "@lumiose/ui";

export function CodeBlockClipboard() {
  return (
    <div
      style={{ display: "grid", gap: "0.5rem", "inline-size": "18rem", "max-inline-size": "100%" }}
    >
      <div
        style={{
          display: "flex",
          "align-items": "center",
          "justify-content": "space-between",
          gap: "0.5rem",
          "min-inline-size": 0,
        }}
      >
        <code
          id="lumiose-cli-snippet"
          style={{ "overflow-wrap": "anywhere", "min-inline-size": 0, flex: "1 1 auto" }}
        >
          npx create-lumiose my-app
        </code>
        <Clipboard.Root target="lumiose-cli-snippet" class="lu-clipboard">
          <Clipboard.Trigger>
            <Clipboard.Indicator copied="Copied" failed="Failed">
              Copy
            </Clipboard.Indicator>
          </Clipboard.Trigger>
        </Clipboard.Root>
      </div>
    </div>
  );
}
```

## Anatomy

```tsx
<Clipboard.Root defaultValue="npm install lumiose">
  <Clipboard.Label>Install command</Clipboard.Label>
  <Clipboard.Control>
    <Clipboard.Input />
    <Clipboard.Trigger />
  </Clipboard.Control>
</Clipboard.Root>
```

| Part        | Renders                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| `Root`      | `<lu-clipboard>`, carrying `data-copied`, `data-failed`, `value`, `target`, and `timeout`.           |
| `Label`     | `<label for="…">` wired to `Clipboard.Input` when present.                                           |
| `Control`   | `<div data-control>` framing `Clipboard.Input` (or `Clipboard.Value`) alongside `Clipboard.Trigger`. |
| `Input`     | `<input type="text" readonly>` displaying the copyable value (selectable without JavaScript).        |
| `Value`     | `<span data-value>` displaying the current copyable value (accepts an optional render function).     |
| `Trigger`   | `<button type="button">` with `command="--copy"` / `commandfor` when `target` is set.                |
| `Indicator` | `<span data-indicator>` swapping idle, `copied`, and `failed` content in place without an island.    |
| `Status`    | `<span role="status">` outside the button for visible or custom live status announcements.           |

## Headless

```ts
import { Clipboard } from "@lumiose/ui"; // or "@lumiose/ui/clipboard"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/clipboard.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-clipboard` on `Clipboard.Root`:

- Inside `Clipboard.Control`, `Clipboard.Input` (or `Clipboard.Value`) and `Clipboard.Trigger`
  share one `1px solid var(--lu-input)` outer frame matching [Input Group](input-group.md) and
  [Password Field](password-field.md). Focusing the input thickens the outer border
  (`outline-offset: -1px`); focusing the trigger rings only the button.
- A standalone `Clipboard.Trigger` directly under `Clipboard.Root` gets a bordered `36px` button
  frame with a `2px` outer focus ring.
- Empty triggers and empty `Clipboard.Indicator` slots paint `--lu-icon-copy` at rest,
  `--lu-icon-check` on `[data-copied]`, and `--lu-icon-x` on `[data-failed]` onto `currentColor`
  with `forced-color-adjust: none` in `forced-colors: active`.

**With your own CSS**, give `Clipboard.Root` a `class` and style it through its parts and state
attributes:

- `[data-copied]`, `[data-failed]`
- `[data-label]`, `[data-control]`, `[data-input]`, `[data-value]`, `button[data-trigger]`,
  `[data-indicator]`, `[data-status]`
- `--lu-icon-copy`, `--lu-icon-check`, and `--lu-icon-x` to override the default theme masks

`@lumiose/ui/clipboard.css` sits in `@layer lu.core`: it lays out `[data-control]` in a flex row,
hides `button[data-trigger]` while `:not(:defined)`, stacks `Clipboard.Indicator` slots in one
grid cell so swapping labels causes zero layout shift, keeps a root without `Clipboard.Control`
from shrinking below its trigger in a flex row, and visually hides the `[data-live]` region.

## Keyboard and focus

When `Clipboard.Input` is rendered, there are two tab stops: the readonly input (so keyboard users
can select text directly) and the copy trigger button. Activating the trigger with Enter or Space
copies the text, keeps focus on the button, never disables it, and announces the localized result
through the external `role="status"` live region.

## Without JavaScript

Without JavaScript, `Clipboard.Input` renders a selectable readonly `<input type="text">` whose
value can be copied manually, while `Clipboard.Trigger` stays hidden
(`visibility: hidden; pointer-events: none`) until the script runs so no inert button is
shown or focusable.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-clipboard).

> **Browser support:**
>
> - **Clipboard API (`navigator.clipboard.writeText`)**: requires a secure context (HTTPS or
>   `localhost`). When unavailable or rejected, `<lu-clipboard>` enters `data-failed` and announces
>   the localized failure label.
> - **Invoker Commands (`command="--copy"`, `commandfor`)**: Chrome and Edge 135, Firefox 144, Safari 26.2;
>   earlier browsers use the built-in click listener fallback automatically.
> - **Custom elements and `:has()`**: every supported browser.

## Related

- [Input Group](input-group.md): single-frame composition for inputs and inline actions.
- [Password Field](password-field.md): matching single-frame input with a progressive toggle button.
- [Button](button.md): standalone button primitive.

## API

### Clipboard.Root

| Prop             | Type                                                      | Default |                                                                        |
| ---------------- | --------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `value`          | `string`                                                  |         | Sets the copyable text when it changes. Pair with `onValueChange`.     |
| `defaultValue`   | `string`                                                  | `""`    | Initial copyable text when `value` is left out.                        |
| `onValueChange`  | `(value: string) => void`                                 |         | Called whenever the copyable value changes.                            |
| `bind:value`     | `Signal<string>`                                          |         | Stands in for `value` and `onValueChange`.                             |
| `target`         | `string`                                                  |         | Element `id` to copy from (`input`/`textarea` `.value`, else text).    |
| `timeout`        | `number`                                                  | `2000`  | Milliseconds that `data-copied` or `data-failed` stays active.         |
| `onStatusChange` | `(details: { copied: boolean; failed: boolean }) => void` |         | Called when feedback changes (`statuschange` DOM event).               |
| `lang`           | `string`                                                  | page    | BCP 47 tag. Copy and status labels use the page's language by default. |
| `id`             | `string`                                                  |         | `id` for `Clipboard.Input` and `Clipboard.Label`'s `for`.              |

### Clipboard.Input

A readonly `<input type="text">` wired to `Clipboard.Label` and `Clipboard.Root`'s value. Every
native `<input>` prop passes through except `type`, `value`, and `id`; pass `readonly={false}` to
allow editing.

### Clipboard.Value

| Prop       | Type                                    | Default |                                                             |
| ---------- | --------------------------------------- | ------- | ----------------------------------------------------------- |
| `children` | `JSX.Element \| ((value: string) => …)` |         | Custom content or render function receiving the copy value. |

### Clipboard.Trigger

Every native `<button>` prop passes through. Leave children empty to paint the default theme's
copy, check, and error SVG masks and automatically apply the localized `"Copy"` `aria-label`.
When `target` is set on `Root`, the trigger renders `command="--copy"` and `commandfor={target}`
for native Invoker Commands with a click listener fallback. The trigger is never disabled while
copied or failed feedback is active.

### Clipboard.Indicator

| Prop       | Type          | Default |                                                               |
| ---------- | ------------- | ------- | ------------------------------------------------------------- |
| `children` | `JSX.Element` |         | Idle content (omit all three props to render the theme icon). |
| `copied`   | `JSX.Element` |         | Content shown while `data-copied` is active.                  |
| `failed`   | `JSX.Element` |         | Optional content shown while `data-failed` is active.         |

### Clipboard.Status

An explicit `<span role="status">` placed outside `Clipboard.Trigger`. Leave children empty so
`<lu-clipboard>` writes localized `"Copied"` / `"Copy failed"` announcements into it and clears
them when `timeout` expires. When `Clipboard.Status` is omitted, `<lu-clipboard>` announces
through the visually hidden `<span role="status" data-live>` that `Clipboard.Root` renders last;
with a `Clipboard.Status` that span stays empty and loses its `role`.
