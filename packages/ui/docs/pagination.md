# Pagination

> Page-to-page navigation in a `<nav aria-label="Pagination">` landmark: server-first `<a href>` links with `aria-current="page"` and accessible disabled states that cannot navigate without JavaScript, or interactive `<button>` controls in islands when `href` is omitted. No script and no CSS of its own.

## Examples

Server-first pagination with `<a href>` links and a disabled Previous link on page 1, styled by the
default theme:

```tsx check
import { Pagination } from "@lumiose/ui";

export function ServerPagination() {
  return (
    <Pagination.Root class="lu-pagination">
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href="#page-1" disabled />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-1" active>
            1
          </Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-2">2</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-3">3</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-10">10</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#page-2" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination.Root>
  );
}
```

In an island, omit `href` to render interactive `<button type="button">` controls bound to a signal:

```tsx check
import { Pagination } from "@lumiose/ui";
import { signal } from "lumiose";

export function InteractivePagination() {
  const page = signal(2);
  const pages = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "center" }}>
      <Pagination.Root aria-label="Results pages" class="lu-pagination">
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous
              disabled={page() <= 1}
              onClick={() => page.set(Math.max(1, page() - 1))}
            />
          </Pagination.Item>
          {pages.map((n) => (
            <Pagination.Item>
              <Pagination.Link active={page() === n} onClick={() => page.set(n)}>
                {n}
              </Pagination.Link>
            </Pagination.Item>
          ))}
          <Pagination.Item>
            <Pagination.Next
              disabled={page() >= pages.length}
              onClick={() => page.set(Math.min(pages.length, page() + 1))}
            />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
      <p>
        Page {page()} of {pages.length}
      </p>
    </div>
  );
}
```

## Anatomy

```tsx
<Pagination.Root>
  <Pagination.List>
    <Pagination.Item>
      <Pagination.Previous href="?page=1" />
    </Pagination.Item>
    <Pagination.Item>
      <Pagination.Link href="?page=1">1</Pagination.Link>
    </Pagination.Item>
    <Pagination.Item>
      <Pagination.Link href="?page=2" active>
        2
      </Pagination.Link>
    </Pagination.Item>
    <Pagination.Item>
      <Pagination.Ellipsis />
    </Pagination.Item>
    <Pagination.Item>
      <Pagination.Next href="?page=3" />
    </Pagination.Item>
  </Pagination.List>
</Pagination.Root>
```

| Part       | Renders                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Root`     | `<nav aria-label="Pagination">`, a navigation landmark.                                                                                                       |
| `List`     | `<ul>`, the list of pagination items.                                                                                                                         |
| `Item`     | `<li>`, holding a link, button, or ellipsis.                                                                                                                  |
| `Link`     | `<a>` when `href` is set (omitting `href` with `role="link"` and `aria-disabled="true"` when `disabled`), or `<button type="button">` when `href` is omitted. |
| `Previous` | `Pagination.Link` defaulting its text to `"Previous"` and `rel="prev"` on enabled links.                                                                      |
| `Next`     | `Pagination.Link` defaulting its text to `"Next"` and `rel="next"` on enabled links.                                                                          |
| `Ellipsis` | `<span role="presentation" aria-hidden="true">`, a visual gap indicator for omitted page numbers.                                                             |

## Headless

```ts
import { Pagination } from "@lumiose/ui"; // or "@lumiose/ui/pagination"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
[Per-component entries](installation.md#import-the-stylesheets) are optional.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-pagination` on `Root`: a wrapping flex row of 36×36px controls,
the current page inverted (`--lu-primary` on `--lu-primary-foreground`), disabled controls dimmed,
Previous and Next icons drawn from `--lu-icon-chevron-right` (mirrored in `[dir="rtl"]` and omitted
automatically if you pass an `<svg>` or `<img>`), and empty ellipses drawn from `--lu-icon-ellipsis`.

**With your own CSS**, style the parts through `class`, `[aria-current="page"]`, `[data-active]`,
`:disabled`, `[aria-disabled="true"]` and `[data-disabled]`:

```css
.pager ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pager [aria-current="page"] {
  background: #000;
  color: #fff;
}
.pager :is(:disabled, [aria-disabled="true"]) {
  opacity: 0.5;
  cursor: not-allowed;
}
```

Pagination ships no core stylesheet: it needs none to work.

## Keyboard and focus

| Key            | Does                                                  |
| -------------- | ----------------------------------------------------- |
| Tab, Shift+Tab | Moves through enabled page links, Previous and Next.  |
| Enter          | Follows a focused link or activates a focused button. |
| Space          | Activates a focused button (when `href` is omitted).  |

Disabled links omit `href` and disabled buttons carry `disabled`, so neither enters the tab order
nor navigates when clicked.

## Without JavaScript

With `href` set, every enabled page control is a plain `<a href>` link and every disabled link
omits `href` with `role="link"` and `aria-disabled="true"`, so navigation and disabled states both
work in server HTML with zero client JavaScript. Omitting `href` renders `<button type="button">`
controls for client-side islands.

> **Browser support:** Native `<nav>`, `<ul>`, `<a>`, `<button>`, `aria-current="page"` and `aria-disabled`: every
> browser.

## Related

- [Breadcrumb](breadcrumb.md): hierarchical trail to the current page.
- [Navigation Menu](navigation-menu.md): site navigation with disclosure panels.
- [UI components](README.md): the approach, styling and the other components.

## API

### Pagination.Root

| Prop              | Type     | Default        |                                                                                    |
| ----------------- | -------- | -------------- | ---------------------------------------------------------------------------------- |
| `aria-label`      | `string` | `"Pagination"` | Accessible name of the `<nav>` landmark; omitted when `aria-labelledby` is passed. |
| `aria-labelledby` | `string` |                | ID of a visible heading that names the landmark instead of `aria-label`.           |

The landmark and both controls use the page's language by default. Set `lang` on
`Pagination.Root` to choose another language.

### Pagination.Link

| Prop       | Type      | Default |                                                                                                                 |
| ---------- | --------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `href`     | `string`  |         | Target URL. Renders an `<a>` when present, or a `<button type="button">` for island interactivity when omitted. |
| `active`   | `boolean` | `false` | Marks the current page with `aria-current="page"` and `data-active`.                                            |
| `disabled` | `boolean` | `false` | Omits `href` and sets `role="link"` and `aria-disabled="true"` on links, or native `disabled` on buttons.       |

Every other `<a>` prop (`rel`, `target`, `class`, `style`, `onClick`, `aria-*`, `data-*`) passes
through.

### Pagination.Previous and Pagination.Next

Both accept every `Pagination.Link` prop except `active`. Empty controls use the translated
labels (`"Previous"` and `"Next"` in English). Set `lang` on either control or pass children
for your own wording. Enabled anchor links automatically set
`rel="prev"` and `rel="next"` unless you pass your own `rel`.

### The other parts

`List` (`<ul>`), `Item` (`<li>`) and `Ellipsis` (`<span role="presentation" aria-hidden="true">`)
pass every native prop through. Leave `Ellipsis` empty for the default theme's ellipsis icon, or
pass custom children.
