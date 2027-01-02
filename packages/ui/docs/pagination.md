# Pagination

> Pagination lets readers move between pages of results. Use links for separate URLs or buttons to change pages in place.

## Examples

```sh
npx lumiose ui add pagination
```

```tsx check
import { Pagination } from "#/components/ui/pagination.tsx";

export function ServerPagination() {
  return (
    <Pagination.Root>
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

### Change pages in an island

Omit `href` to render buttons and track the current page with a signal.

```tsx check
import { Pagination } from "#/components/ui/pagination.tsx";
import { signal } from "lumiose";

export function InteractivePagination() {
  const page = signal(2);
  const pages = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "center" }}>
      <Pagination.Root aria-label="Results pages">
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
Per-component CSS is optional. Pagination needs no structural rules and has no `pagination.css`.

Style `class`, `[aria-current="page"]`, `[data-active]`, `:disabled`, `[aria-disabled="true"]` and `[data-disabled]`.

The [theme](themed-components.md#import-uicss) uses `lu-pagination` on `Root` for a wrapping row of controls at least 36×36px.
The current page uses `--lu-selection-foreground` on `--lu-selection`. Disabled controls fade.
Previous and Next use `--lu-icon-chevron-right`, mirrored in `[dir="rtl"]` and omitted
when you supply an `<svg>` or `<img>`. Empty ellipses use `--lu-icon-ellipsis`.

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

## Keyboard and focus

Tab and Shift+Tab move through enabled controls, including Previous and Next.
Enter follows a link or presses a button. Space presses a button.

## Without JavaScript

Links work in server HTML. Disabled links lose `href` and disabled buttons use `disabled`,
so neither takes focus or navigates. Omit `href` to render button controls for client-side islands.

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

`List`, `Item` and `Ellipsis` pass through native props. Leave `Ellipsis` empty for the default theme's ellipsis icon, or
pass custom children.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Link`, `Previous`, `Next` | — | A function that forwards props to the original link or button. |
| `nativeButton` | `Link`, `Previous`, `Next` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Ellipsis` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
