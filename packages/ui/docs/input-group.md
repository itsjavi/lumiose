# Input Group

> Use an input group to put an icon, a keyboard hint or an action in the same frame as a text field.

## Examples

```sh
npx lumiose ui add input-group
```

Add the search input with `npx lumiose ui add input`.

```tsx check
import { Input } from "#/components/ui/input.tsx";
import { InputGroup } from "#/components/ui/input-group.tsx";
import { signal } from "lumiose";

export function DocsSearchField() {
  const query = signal("");
  return (
    <search style={{ "inline-size": "16rem", "max-inline-size": "100%" }}>
      <InputGroup.Root>
        <InputGroup.Addon align="inline-start">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
        </InputGroup.Addon>
        <Input
          type="search"
          placeholder="Search the docs"
          aria-label="Search the docs"
          bind:value={query}
        />
        <InputGroup.Addon align="inline-end">
          <kbd aria-hidden="true">/</kbd>
        </InputGroup.Addon>
      </InputGroup.Root>
    </search>
  );
}
```

### Count characters below a message

Add the toolbar controls with `npx lumiose ui add textarea button`.

```tsx check
import { Textarea } from "#/components/ui/textarea.tsx";
import { Button } from "#/components/ui/button.tsx";
import { InputGroup } from "#/components/ui/input-group.tsx";
import { signal } from "lumiose";

const MAX = 280;

export function MessageComposer() {
  const message = signal("");
  const count = () => message().length;
  return (
    <div style={{ "inline-size": "20rem", "max-inline-size": "100%" }}>
      <InputGroup.Root>
        <Textarea
          name="message"
          rows={3}
          maxlength={MAX}
          placeholder="Write a note…"
          aria-label="Note"
          bind:value={message}
        />
        <InputGroup.Addon align="block-end" style={{ "justify-content": "space-between" }}>
          <span>
            {count()} / {MAX}
          </span>
          <Button type="button" variant="primary" onClick={() => message.set("")}>
            Clear
          </Button>
        </InputGroup.Addon>
      </InputGroup.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<InputGroup.Root>
  <InputGroup.Addon align="inline-start" />
  <Input />
  <InputGroup.Addon align="inline-end" />
</InputGroup.Root>
```

| Part    | Renders                                                                              |
| ------- | ------------------------------------------------------------------------------------ |
| `Root`  | `<lu-input-group>`, with `data-invalid` and `data-disabled` from a `Field.Root`.     |
| `Addon` | `<div data-align="…">` for icons, text prefixes/suffixes, `<kbd>` hints, or buttons. |

Place an [Input](input.md), a `<textarea>`, or another text control directly inside `Root`.
Wrap trailing actions or toolbars in `InputGroup.Addon`.

## Headless

```ts
import { InputGroup } from "@lumiose/ui"; // or "@lumiose/ui/input-group"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/input-group.css` entry uses flex in `lu.core`.
The `data-align` attribute orders addons. Style `[data-align="inline-start"]` and
`[data-align="inline-end"]` beside the control, `[data-align="block-start"]` and
`[data-align="block-end"]` on full-width rows. Controls shrink with `min-inline-size: 0` down to a 320px layout.

The [theme](themed-components.md#import-uicss) uses `lu-input-group` on `Root` for one `1px solid var(--lu-input)` frame.
Inner `input`, `textarea`, `.lu-input` and `.lu-textarea` have no border or ring.

- `:has(:focus-visible)` thickens the frame to 2px for text focus without moving it
  (`outline-offset: -1px`). Date, time and local date-time inputs use `:focus` as well.
  An addon button gets its own ring instead.
- `[data-invalid]` or `:has([aria-invalid="true"])` draws a 2px frame.
- `[data-disabled]` or a disabled primary control sets a `--lu-muted` background.
  Only the control dims so addon text keeps AA contrast.

## Keyboard and focus

Controls keep native keys and tab order. Clicking a prefix, suffix, icon, hint or blank
addon space focuses the text control without blurring it first. Buttons and links
keep their own clicks and focus.

## Without JavaScript

Layout, addon order, focus and state styles and native form submission all work.
The [script](how-it-works.md#lu-input-group) redirects addon clicks and updates
`data-invalid` and `data-disabled` as controls change.

> **Script:** 0.82 kB Brotli.

> **Browser support:**
>
> - **`:has()`**: Chrome and Edge 105, Firefox 121, Safari 15.4.
> - **Logical flex properties and `MutationObserver`**: every supported browser.

## Related

- [Input](input.md): the native text input used inside `InputGroup`.
- [Field](field.md): label, description, and validation errors around an `InputGroup`.
- [Number Field](number-field.md): a single-frame numeric input with stepper buttons.
- [Button](button.md): action buttons inside `InputGroup.Addon`.

## API

### InputGroup.Root

`Root` passes every element prop (`class`, `style`, `id`, `aria-*`, `data-*`) to
`<lu-input-group>`. Inside a [Field](field.md), it inherits `data-invalid` and `data-disabled`
from `Field.Root` while the inner [Input](input.md) receives `id`, `name`, `disabled`,
`aria-describedby`, and `aria-invalid`.

### InputGroup.Addon

| Prop    | Type                                                             | Default          |                                           |
| ------- | ---------------------------------------------------------------- | ---------------- | ----------------------------------------- |
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` | Which edge of the frame the addon sits on |

Every native `<div>` prop passes through: `class`, `style`, `id`, `role`, `aria-*`, `data-*`.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Addon` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
