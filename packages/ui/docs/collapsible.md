# Collapsible

> Collapsible lets readers show or hide a single panel.

## Examples

```sh
npx lumiose ui add collapsible
```

```tsx check
import { Collapsible } from "#/components/ui/collapsible.tsx";

export function RecoveryKeys() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>Recovery keys</Collapsible.Trigger>
      <Collapsible.Panel>
        <p>Store these keys somewhere safe. Each one lets you back in once.</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
```

### Track the panel in an island

`bind:open={open}` combines `open={open()}` and `onOpenChange={(next) => open.set(next)}`.

```tsx check
import { Collapsible } from "#/components/ui/collapsible.tsx";
import { signal } from "lumiose";

export function AdvancedOptions() {
  const open = signal(false);
  return (
    <>
      <Collapsible.Root bind:open={open}>
        <Collapsible.Trigger>Advanced options</Collapsible.Trigger>
        <Collapsible.Panel>Proxy, timeouts and retries.</Collapsible.Panel>
      </Collapsible.Root>
      <p>{open() ? "Showing the advanced options" : "Advanced options hidden"}</p>
    </>
  );
}
```

## Anatomy

```tsx
<Collapsible.Root>
  <Collapsible.Trigger />
  <Collapsible.Panel />
</Collapsible.Root>
```

| Part      | Renders                                                                                     |
| --------- | ------------------------------------------------------------------------------------------- |
| `Root`    | `<details>`, `open` while the panel shows.                                                  |
| `Trigger` | `<summary aria-controls="…">`, the first child of `Root`: it opens and closes the panel.    |
| `Panel`   | `<div>`, the rest of the `<details>`: the browser hides it while the `<details>` is closed. |

The browser exposes `<summary>` as a button with its expanded state, so it needs no
`aria-expanded`. It can contain one heading, as in [Accordion](accordion.md).

## Headless

```ts
import { Collapsible } from "@lumiose/ui"; // or "@lumiose/ui/collapsible"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/collapsible.css` has one `lu.core` rule. It blocks pointer events
on `summary[aria-disabled="true"]`.

Style `class`, `[aria-disabled]` on triggers and `[open]` on `Root`. For Base UI-style transitions,
use `--lu-collapsible-panel-height` and `--lu-collapsible-panel-width` on `Panel`.
Height is in pixels during motion and `auto` once open. Set the height to zero for
`data-starting-style` and `data-ending-style`. Transition `::details-content` to
[keep the panel visible while it closes](how-it-works.md#lu-accordion).

The [theme](themed-components.md#import-uicss) uses `lu-collapsible` on `Root` for a full-width trigger with a rotating
chevron and a panel that animates in height. A panel that starts open skips the animation.

## Keyboard and focus

Tab and Shift+Tab move through enabled triggers and focusable content in open panels.
Enter or Space toggles the focused trigger.

On submit, [Field](field.md) opens the panel with the first invalid control before focusing it.
This updates `bind:open`. Without JavaScript, keep required controls visible.

## Without JavaScript, and the client script

Opening and closing, the exclusive group set by `name`, find-in-page and links into
closed panels all use native `<details>`. CSS blocks pointer clicks on disabled triggers.
`open`, `onOpenChange` and `bind:open` need an island for updates.

> **Script:** 0.96 kB Brotli.
> Loaded once per page without the Lumiose runtime, including in islands. The
> [shared panel and animation modules](how-it-works.md#lu-accordion) animate panels
> and block keyboard activation of disabled triggers.

> **Browser support:**
>
> - **`<details>` and `<summary>`**: every browser. **`name`** (exclusive groups): Chrome 120, Firefox 130, Safari 17.2.
> - **Find-in-page and links into a closed panel** open it: Chrome 97, Firefox 139. Safari has not
>   shipped it yet (WebKit bug 304174): there, find-in-page skips a closed panel.
> - **`::details-content`**, which the closing transition needs: Chrome 131, Firefox 143, Safari 18.4. Elsewhere the panel disappears at once when it closes.

## Related

- [Accordion](accordion.md): a stack of panels with a heading for each.
- [UI components](README.md): the approach, styling and the other components.
- [Theming](theming.md): the default theme's classes and custom properties.

## API

### Collapsible.Root

| Prop           | Type                      | Default |                                                                                                                                                   |
| -------------- | ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                 |         | Opens or closes the panel when it changes. Server HTML starts as it says.                                                                         |
| `defaultOpen`  | `boolean`                 | `false` | Whether the panel starts open, when there is no `open`.                                                                                           |
| `onOpenChange` | `(open: boolean) => void` |         | Called after the panel opens or closes, whatever did it: the trigger, find-in-page, a link, another item of its `name`; not when it renders open. |
| `bind:open`    | `Signal<boolean>`         |         | Stands in for `open` and `onOpenChange`.                                                                                                          |
| `disabled`     | `boolean`                 | `false` | The trigger takes no focus and does not toggle the panel.                                                                                         |

Without `open`, `onOpenChange` or `bind:open` the element keeps its own state. `Root` takes the
props of a `<details>` too: `name` makes collapsibles with the same name an exclusive group, where
opening one closes the others.

### The other parts

Native props pass through, including `class`, `style`, `aria-*`, `data-*`, handlers and `ref`.
`Trigger` and `Panel` keep their [ids](README.md#ids). The trigger owns `aria-controls`, which points to the panel.

A disabled `Trigger` gets `aria-disabled="true"` and `tabindex="-1"`.
See [Headless](#headless) for the panel's animation hooks.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Panel` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
