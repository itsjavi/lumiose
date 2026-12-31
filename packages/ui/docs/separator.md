# Separator

> Separator divides related groups of content with a horizontal or vertical line.

## Examples

```sh
npx lumiose ui add separator
```

```tsx check
import { Separator } from "#/components/ui/separator.tsx";

export function FooterLinks() {
  return (
    <nav
      aria-label="Footer"
      style={{ display: "flex", "flex-wrap": "wrap", gap: "0.75rem", "align-items": "center" }}
    >
      <a href="#docs">Docs</a>
      <a href="#blog">Blog</a>
      <Separator orientation="vertical" />
      <a href="#privacy">Privacy</a>
      <a href="#terms">Terms</a>
    </nav>
  );
}
```

### Divide a card into sections

```tsx check
import { Separator } from "#/components/ui/separator.tsx";

export function AccountCard() {
  return (
    <section aria-label="Account">
      <p>Signed in as ada@example.com</p>
      <Separator />
      <p>Plan: Free</p>
    </section>
  );
}
```

## Anatomy

```tsx
<Separator />
```

| Part        | Renders                                                                              |
| ----------- | ------------------------------------------------------------------------------------ |
| `Separator` | `<hr data-orientation="…">`, with `aria-orientation="vertical"` when it is vertical. |

An `<hr>` is a separator for assistive technology with no role to add. It is flow content: it
cannot go inside a `<p>`, a `<span>` or a `<button>`, where the browser would move it out of the
element.

## Headless

```ts
import { Separator } from "@lumiose/ui"; // or "@lumiose/ui/separator"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/separator.css` in `lu.core` removes automatic margins that would
push row items apart. Vertical rules stretch to the row height even in a centred row
(`align-self: stretch`).

Style `class` and `[data-orientation]`. Reset the native border and paint the line with a background.
The [theme](themed-components.md#import-uicss) uses `lu-separator` for a 1px line in `--lu-border`, with margins above and below
a horizontal line.

```css
.separator {
  border: 0;
  background: #e4e4e7;
}
.separator[data-orientation="horizontal"] {
  block-size: 1px;
  margin: 1rem 0;
}
.separator[data-orientation="vertical"] {
  inline-size: 1px;
}
```

## Keyboard and focus

A separator takes no focus and handles no keys.

## Without JavaScript, and the client script

A native `<hr>` works without a script on the server and in islands.

> **Browser support:** Native `<hr>` and `aria-orientation`: every browser.

## Related

- [Menu](menu.md): `Menu.Separator` between a menu's items.
- [Select](select.md): separators between a select's options.
- [UI components](README.md): the approach, styling and the other components.

## API

### Separator

| Prop          | Type                         | Default        |                                                                           |
| ------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Which way it runs: `"vertical"` between the items of a row (a toolbar's). |

Every other native prop passes through: `class`, `style`, `id`, `aria-*`, `data-*`.

**Differences from Base UI's Separator.** It is always an `<hr>`, not a `<div role="separator">`:
no `render`. A horizontal one leaves out `aria-orientation="horizontal"`, an `<hr>`'s default.
