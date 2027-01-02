# Breadcrumb

> Breadcrumb shows where the current page sits in a site and links to its parent pages.

## Examples

```sh
npx lumiose ui add breadcrumb
```

```tsx check
import { Breadcrumb } from "#/components/ui/breadcrumb.tsx";

export function DocsBreadcrumb() {
  return (
    <Breadcrumb.Root>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#home">Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Ellipsis />
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#components">Components</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}
```

### Use slashes between folders

```tsx check
import { Breadcrumb } from "#/components/ui/breadcrumb.tsx";

export function SlashBreadcrumb() {
  return (
    <Breadcrumb.Root aria-label="File path">
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#workspace">Workspace</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator>/</Breadcrumb.Separator>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#packages">packages</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator>/</Breadcrumb.Separator>
        <Breadcrumb.Item>
          <Breadcrumb.Page>ui</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
  );
}
```

## Anatomy

```tsx
<Breadcrumb.Root>
  <Breadcrumb.List>
    <Breadcrumb.Item>
      <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item>
      <Breadcrumb.Ellipsis />
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Item>
      <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
    </Breadcrumb.Item>
  </Breadcrumb.List>
</Breadcrumb.Root>
```

| Part        | Renders                                                                                            |
| ----------- | -------------------------------------------------------------------------------------------------- |
| `Root`      | `<nav aria-label="Breadcrumb">`, a navigation landmark.                                            |
| `List`      | `<ol>`, an ordered list of the trail's items and separators.                                       |
| `Item`      | `<li>`, holding a link, the current page, or an ellipsis.                                          |
| `Link`      | `<a>`, a link to an ancestor page.                                                                 |
| `Page`      | `<span aria-current="page">`, the non-interactive current page at the end of the trail.            |
| `Separator` | `<li role="presentation" aria-hidden="true">`, hidden from assistive technology between items.     |
| `Ellipsis`  | `<span role="presentation" aria-hidden="true">`, a gap indicator for collapsed intermediate steps. |

Separators render as `<li role="presentation" aria-hidden="true">` so the `<ol>` stays valid HTML
while screen readers count only the real trail items.

## Headless

```ts
import { Breadcrumb } from "@lumiose/ui"; // or "@lumiose/ui/breadcrumb"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
Per-component CSS is optional. Breadcrumb needs no structural rules and has no `breadcrumb.css`.

Use `class`, `[aria-current="page"]` and `li[aria-hidden="true"]` for separators.
The [theme](themed-components.md#import-uicss) adds `lu-breadcrumb` to `Root` for a wrapping flex row of 28px links.
The current page uses full foreground colour and medium weight. Empty separators use
`--lu-icon-chevron-right`, mirrored in `[dir="rtl"]`, and empty ellipses use `--lu-icon-ellipsis`.

```css
.trail ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.trail [aria-current="page"] {
  font-weight: 600;
}
```

## Keyboard and focus

In the [breadcrumb pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/),
Tab and Shift+Tab move through links in trail order. Enter follows the focused link.
The current page, separators and ellipses take no focus.

## Without JavaScript

Every part is native HTML with ARIA attributes. No script is needed.

> **Browser support:** Native `<nav>`, `<ol>`, `aria-current="page"` and `aria-hidden`: every browser.

## Related

- [Pagination](pagination.md): page-to-page navigation with previous/next controls.
- [Navigation Menu](navigation-menu.md): site navigation with disclosure panels.
- [UI components](README.md): the approach, styling and the other components.

## API

### Breadcrumb.Root

| Prop              | Type     | Default        |                                                                                    |
| ----------------- | -------- | -------------- | ---------------------------------------------------------------------------------- |
| `aria-label`      | `string` | `"Breadcrumb"` | Accessible name of the `<nav>` landmark; omitted when `aria-labelledby` is passed. |
| `aria-labelledby` | `string` |                | ID of a visible heading that names the landmark instead of `aria-label`.           |

The landmark name uses the page's language by default. Set `lang` on `Breadcrumb.Root` to
choose another language.

Every other `<nav>` prop (`class`, `style`, `id`, `data-*`) passes through.

### Breadcrumb.Page

| Prop           | Type     | Default  |                                                          |
| -------------- | -------- | -------- | -------------------------------------------------------- |
| `aria-current` | `string` | `"page"` | Marks the current item in the trail; override if needed. |

### The other parts

Each part renders its native HTML element and passes every prop through: `href` and `target` on
`Link`, `class` and `style` on any part. Leave `Separator` empty for the default theme's chevron or
pass custom text or an icon (`<Breadcrumb.Separator>/</Breadcrumb.Separator>`). Leave `Ellipsis`
empty for the default theme's ellipsis icon or place it inside a menu trigger to reveal collapsed
items.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Link` | — | A function that forwards props to the native link. |
| `render` | `Page`, `Ellipsis` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
