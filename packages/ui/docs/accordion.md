# Accordion

> Accordion lets readers expand one section at a time. Set `multiple` to keep several open.

## Examples

```sh
npx lumiose ui add accordion
```

```tsx check
import { Accordion } from "#/components/ui/accordion.tsx";

export function ShippingFaq() {
  return (
    <Accordion.Root defaultValue={["shipping"]}>
      <Accordion.Item value="shipping">
        <Accordion.Header>
          <Accordion.Trigger>When will my order ship?</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel>Within two working days.</Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="returns">
        <Accordion.Header>
          <Accordion.Trigger>Can I return it?</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel>Yes, within 30 days, for free.</Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="gifts" disabled>
        <Accordion.Header>
          <Accordion.Trigger>Gift cards</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel>Coming soon.</Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  );
}
```

### Keep several sections open

In an island, `bind:value={open}` combines `value={open()}` and `onValueChange={(next) => open.set(next)}`.

```tsx check
import { Accordion } from "#/components/ui/accordion.tsx";
import { signal } from "lumiose";

export function SettingsSections() {
  const open = signal(["profile"]);
  return (
    <>
      <Accordion.Root multiple bind:value={open}>
        <Accordion.Item value="profile">
          <Accordion.Header>
            <Accordion.Trigger>Profile</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel>Your name and photo.</Accordion.Panel>
        </Accordion.Item>
        <Accordion.Item value="security">
          <Accordion.Header>
            <Accordion.Trigger>Security</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel>Password and recovery keys.</Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>
      <p>Open: {open().join(", ") || "none"}</p>
    </>
  );
}
```

### Choose the heading level

Use a heading that fits the surrounding page. The trigger stays a native summary.

```tsx check
import { Accordion } from "#/components/ui/accordion.tsx";

export function DeliveryHeading() {
  return (
    <Accordion.Root defaultValue={["delivery"]}>
      <Accordion.Item value="delivery">
        <Accordion.Header render="h2">
          <Accordion.Trigger>Delivery options</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel>Choose pickup or home delivery at checkout.</Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  );
}
```

## Anatomy

```tsx
<Accordion.Root>
  <Accordion.Item>
    <Accordion.Header>
      <Accordion.Trigger />
    </Accordion.Header>
    <Accordion.Panel />
  </Accordion.Item>
</Accordion.Root>
```

| Part      | Renders                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------ |
| `Root`    | `<lu-accordion>`, around the items.                                                                                |
| `Item`    | `<details name="…">`, right inside `Root`, `open` while its panel shows; no `name` when several may be open.       |
| `Header`  | `<h3>` around the trigger's label: inside the `<summary>`, where HTML allows a heading.                            |
| `Trigger` | `<summary aria-controls="…">`, the first child of `Item`: it opens and closes the panel.                           |
| `Panel`   | `<div role="region" aria-labelledby="…">`, labelled by its trigger; the browser hides it while the item is closed. |

The browser exposes `<summary>` as a button with its expanded state. HTML allows a heading
inside it, so `Header` puts the trigger label in an `<h3>` there. Use `render="h2"` for a different heading or `aria-level` to override the announced level.

## Headless

```ts
import { Accordion } from "@lumiose/ui"; // or "@lumiose/ui/accordion"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/accordion.css` in `lu.core` makes `Root` a block, keeps the heading
inline with the summary marker and blocks pointer events on disabled triggers.

Style `class`, `[aria-disabled]` on triggers and `[open]` on items. For Base UI-style transitions,
use `--lu-accordion-panel-height` and `--lu-accordion-panel-width` on `Panel`.
Height is in pixels during motion and `auto` once open. Set the height to zero for
`data-starting-style` and `data-ending-style`. Transition `::details-content` to
[keep the panel visible while it closes](how-it-works.md#lu-accordion).

The [theme](themed-components.md#import-uicss) uses `lu-accordion` on `Root` for bordered items, a full-width trigger with a rotating
chevron and a panel that animates in height. Both items animate when one replaces another.

## Keyboard and focus

Accordion follows the [accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/).
Like Base UI 1.6, it keeps normal Tab order and leaves arrows for scrolling.

Tab and Shift+Tab move through enabled triggers and focusable content in open panels.
Enter or Space toggles the focused trigger.

On submit, [Field](field.md) opens the panel with the first invalid control before focusing it.
The single-item rule and `bind:value` still apply. Without JavaScript, keep required controls visible.

## Without JavaScript, and the element's script

Opening and closing, one open item at a time through `name`, find-in-page and links into
closed panels all use native `<details>`. CSS blocks pointer clicks on disabled triggers.
`value`, `onValueChange` and `bind:value` need an island for updates.

> **Script:** 1.02 kB Brotli.
> Loaded once per page without the Lumiose runtime, including in islands. The
> [shared panel and animation modules](how-it-works.md#lu-accordion) animate panels
> and block keyboard activation of disabled triggers.

> **Browser support:**
>
> - **`<details name>`** (one open item at a time): Chrome 120, Firefox 130, Safari 17.2. Older
>   browsers let several items open.
> - **Find-in-page and links into a closed item** open it: Chrome 97, Firefox 139. Safari has not
>   shipped it yet (WebKit bug 304174): there, find-in-page skips a closed item.
> - **`::details-content`**, which the closing transition needs: Chrome 131, Firefox 143, Safari 18.4. Elsewhere a panel disappears at once when its item closes.

## Related

- [Collapsible](collapsible.md): one panel and its trigger.
- [Tabs](tabs.md): one panel at a time, from a tab list.
- [UI components](README.md): the approach, styling and the other components.

## API

### Accordion.Root

| Prop            | Type                         | Default |                                                                                                                   |
| --------------- | ---------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| `value`         | `string[]`                   |         | The values of the open items: opens and closes them when it changes. Server HTML starts as it says.               |
| `defaultValue`  | `string[]`                   | `[]`    | The items open at first, when there is no `value`.                                                                |
| `onValueChange` | `(value: string[]) => void`  |         | Called after an item opens or closes, with the values of the open items.                                          |
| `bind:value`    | `Signal<string[]>`           |         | Stands in for `value` and `onValueChange`.                                                                        |
| `multiple`      | `boolean`                    | `false` | Several items may be open at once. By default opening one closes the other, and only the first value starts open. |
| `disabled`      | `boolean`                    | `false` | Every item is disabled.                                                                                           |
| `orientation`   | `"vertical" \| "horizontal"` |         | Deprecated no-op; triggers follow normal Tab order.                                                               |
| `loopFocus`     | `boolean`                    |         | Deprecated no-op; triggers follow normal Tab order.                                                               |

Without `value`, `onValueChange` or `bind:value` the items keep their own state.

### Accordion.Item

| Prop           | Type                      | Default          |                                                                  |
| -------------- | ------------------------- | ---------------- | ---------------------------------------------------------------- |
| `value`        | `string`                  | an id of its own | Identifies the item in the root's `value`.                       |
| `disabled`     | `boolean`                 | `false`          | Its trigger takes no focus and does not toggle the panel.        |
| `onOpenChange` | `(open: boolean) => void` |                  | Called after the item opens or closes; not when it renders open. |

### The other parts

Native props pass through, including `class`, `style`, `aria-*`, `data-*`, handlers and `ref`.
`Trigger` and `Panel` keep their [ids](README.md#ids). The parts own `name`, `aria-controls` and `aria-labelledby`.

A disabled `Trigger` gets `aria-disabled="true"` and `tabindex="-1"`.
See [Headless](#headless) for the panel's animation hooks.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Header`, `Panel` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
