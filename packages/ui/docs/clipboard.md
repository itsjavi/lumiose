# Clipboard

> Clipboard copies text from a field or another element and announces whether the copy succeeded.

## Examples

```sh
npx lumiose ui add clipboard
```

```tsx check
import { Clipboard } from "#/components/ui/clipboard.tsx";

export function InstallCommandClipboard() {
  return (
    <div style={{ "inline-size": "18rem", "max-inline-size": "100%" }}>
      <Clipboard.Root defaultValue="pnpm add @lumiose/ui">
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

### Copy a code snippet

Point `target` at the element’s `id`. `Indicator` changes the button text without an island.

```tsx check
import { Clipboard } from "#/components/ui/clipboard.tsx";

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
        <Clipboard.Root target="lumiose-cli-snippet">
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
The optional `@lumiose/ui/clipboard.css` in `lu.core` lays out `[data-control]` as a flex row,
hides the trigger while `Root` matches `:not(:defined)` and visually hides `[data-live]`.
The root stays at least as wide as a standalone trigger in a flex row. Indicator labels
share a grid cell to avoid layout shifts.

Style `class`, `[data-label]`, `[data-input]`, `[data-value]`, `button[data-trigger]`,
`[data-indicator]` and `[data-status]`. The [theme](themed-components.md#import-uicss) uses `lu-clipboard` on `Root`.

- `Control` frames the input or value and trigger in one 1px solid `--lu-input` border,
  like [Input Group](input-group.md) and [Password Field](password-field.md). Input focus
  thickens it (`outline-offset: -1px`). Trigger focus rings only the button.
- A trigger directly under `Root` has a 36px frame and 2px outer focus ring.
- Empty triggers and indicators use `--lu-icon-copy`, `--lu-icon-check` on `[data-copied]`
  and `--lu-icon-x` on `[data-failed]`. The masks keep `currentColor` in forced colours
  with `forced-color-adjust: none`.

## Keyboard and focus

Tab reaches the selectable input, if present, then the trigger. Enter or Space copies
the text. The button stays focused and enabled while a separate `role="status"` announces
the result in the page's language.

## Without JavaScript

The readonly input stays selectable, so its value can be copied manually. Until the [element](how-it-works.md#lu-clipboard)
is defined, `:not(:defined)` hides the trigger with `visibility: hidden` and `pointer-events: none`,
reserving its space and keeping it out of the tab order.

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

Native button props pass through. An empty trigger gets the theme icons and a localized
`aria-label` (“Copy”). With `target`, `commandfor` points to that element.

### Clipboard.Indicator

| Prop       | Type          | Default |                                                               |
| ---------- | ------------- | ------- | ------------------------------------------------------------- |
| `children` | `JSX.Element` |         | Idle content (omit all three props to render the theme icon). |
| `copied`   | `JSX.Element` |         | Content shown while `data-copied` is active.                  |
| `failed`   | `JSX.Element` |         | Optional content shown while `data-failed` is active.         |

### Clipboard.Status

Place `Status` outside `Trigger`. Leave it empty for localized “Copied” and “Copy failed”
messages that clear after `timeout`. Omit it for [visually hidden feedback](how-it-works.md#lu-clipboard).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Control`, `Value`, `Indicator`, `Status` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
