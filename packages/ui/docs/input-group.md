# Input Group

> A single bordered frame around an [Input](input.md), a `<textarea>`, or inline [Button](button.md)s, with leading, trailing, or block-aligned addons (icons, text, keyboard hints, toolbars). Focus, invalid, and disabled states live on the outer frame with no nested borders. A script transfers clicks on non-interactive addons to the text control without stealing clicks from buttons.

## Examples

### DocsSearch-style input with icon and keyboard hint

A search field with a leading icon and a trailing `<kbd>` hint in one frame, styled without
JavaScript focus handling:

```tsx check
import { Input, InputGroup } from "@lumiose/ui";
import { signal } from "lumiose";

export function DocsSearchField() {
  const query = signal("");
  return (
    <search style={{ "inline-size": "16rem", "max-inline-size": "100%" }}>
      <InputGroup.Root class="lu-input-group">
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

### Textarea with a block-end toolbar

A message composer with a live character count and a submit button inside a `block-end` addon:

```tsx check
import { Button, InputGroup } from "@lumiose/ui";
import { signal } from "lumiose";

const MAX = 280;

export function MessageComposer() {
  const message = signal("");
  const count = () => message().length;
  return (
    <div style={{ "inline-size": "20rem", "max-inline-size": "100%" }}>
      <InputGroup.Root class="lu-input-group">
        <textarea
          name="message"
          rows={3}
          maxlength={MAX}
          placeholder="Write a note…"
          aria-label="Note"
          value={message()}
          on:input={(event: Event) =>
            message.set((event.currentTarget as HTMLTextAreaElement).value)
          }
        />
        <InputGroup.Addon align="block-end" style={{ "justify-content": "space-between" }}>
          <span>
            {count()} / {MAX}
          </span>
          <Button type="button" class="lu-button" data-variant="primary">
            Send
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
The optional `@lumiose/ui/input-group.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-input-group` on `Root`: one `1px solid var(--lu-input)`
frame with no nested borders or focus rings on inner `input`, `textarea`, `.lu-input`, or
`.lu-textarea` controls. Focusing the text control thickens the outer edge to `2px` via
`:has(:focus-visible)` (`outline-offset: -1px`, zero layout shift). Focusing an interactive button
inside an addon rings that button alone. Invalid state (`[data-invalid]` or
`:has([aria-invalid="true"])`) draws a `2px` frame; disabled state (`[data-disabled]` or a
disabled primary control) shifts the group surface to `--lu-muted` and dims the disabled control
while keeping addon text at AA contrast.

**With your own CSS**, give `Root` a `class` and style it through its state attributes:

- `[data-align="inline-start"]`, `[data-align="inline-end"]`, `[data-align="block-start"]`,
  `[data-align="block-end"]`
- `[data-invalid]` and `[data-disabled]`
- `:has(:focus-visible)` for focus framing

`@lumiose/ui/input-group.css` sits in `@layer lu.core`: it sets flex layout, orders addons by
`data-align`, wraps `block-start` and `block-end` addons onto full-width rows, and keeps inner
controls shrinkable (`min-inline-size: 0`) so groups reflow cleanly down to `320px`.

## Keyboard and focus

The inner text control and any interactive addon controls keep their native tab order and keys.
Clicking non-interactive addon content (icons, prefixes, suffixes, `<kbd>` hints, empty addon
space) focuses the text control without blurring an already-focused field. Clicking buttons,
links, or other interactive elements inside an addon leaves focus and click handling with that
element.

## Without JavaScript

Layout, ordering, focus framing (`:has(:focus-visible)`), invalid styling
(`:has([aria-invalid="true"])`), disabled styling, and native form submission all work without
JavaScript. With the client script, each group handles clicks on non-interactive addons
and updates `data-invalid` and `data-disabled` when its controls change.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-input-group).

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
