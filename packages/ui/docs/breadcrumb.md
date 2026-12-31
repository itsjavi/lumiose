# Breadcrumb

> A trail of links showing the current page's location, after the WAI-ARIA breadcrumb pattern: a `<nav aria-label="Breadcrumb">` landmark around an ordered `<ol>` list, with `aria-current="page"` on the current page and `aria-hidden="true"` separators that mirror right to left. No script and no CSS of its own.

## Examples

A server-rendered breadcrumb trail with a collapsed middle step, styled by the default theme:

```tsx check
import { Breadcrumb } from "@lumiose/ui";

export function DocsBreadcrumb() {
  return (
    <Breadcrumb.Root class="lu-breadcrumb">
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

With custom slash separators instead of the default chevron:

```tsx check
import { Breadcrumb } from "@lumiose/ui";

export function SlashBreadcrumb() {
  return (
    <Breadcrumb.Root aria-label="File path" class="lu-breadcrumb">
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
[Per-component entries](installation.md#import-the-stylesheets) are optional.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-breadcrumb` on `Root`: a wrapping flex row of 28px-tall links,
the current page in full foreground colour and medium weight, empty separators painted with
`--lu-icon-chevron-right` (mirrored right to left under `[dir="rtl"]`), and empty ellipses painted
with `--lu-icon-ellipsis`.

**With your own CSS**, style the parts through `class`, `[aria-current="page"]` on the current
page, and `li[aria-hidden="true"]` for separators:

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

Breadcrumb ships no core stylesheet: it needs none to work.

## Keyboard and focus

| Key            | Does                                                 |
| -------------- | ---------------------------------------------------- |
| Tab, Shift+Tab | Moves through each `Breadcrumb.Link` in trail order. |
| Enter          | Follows the focused link.                            |

`Breadcrumb.Page`, `Breadcrumb.Separator` and `Breadcrumb.Ellipsis` are not focusable.

## Without JavaScript

Every part is native HTML (`<nav>`, `<ol>`, `<li>`, `<a>`, `<span>`) with ARIA attributes: it works
in server HTML with zero client JavaScript.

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
