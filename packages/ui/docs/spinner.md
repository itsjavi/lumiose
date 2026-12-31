# Spinner

> An accessible inline loading indicator: `<span role="status">` with a localized default label, reduced-motion fallback, and forced-colours visibility. Usable standalone or inside buttons and fields; no script.

## Examples

Standalone sizes and a spinner inside a disabled button, styled with the default theme:

```tsx check
import { Button, Spinner } from "@lumiose/ui";

export function LoadingSpinner() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "1rem" }}>
      <Spinner class="lu-spinner" data-size="sm" />
      <Spinner class="lu-spinner" data-size="md" label="Loading workspace" />
      <Spinner class="lu-spinner" data-size="lg" />
      <Button class="lu-button" disabled>
        <Spinner class="lu-spinner" label="" />
        Saving…
      </Button>
    </div>
  );
}
```

Toggling a button between idle and loading in an island without shifting its width:

```tsx check
import { Button, Spinner } from "@lumiose/ui";
import { signal } from "lumiose";

export function SpinnerButton() {
  const busy = signal(false);
  return (
    <Button
      class="lu-button"
      data-variant="primary"
      aria-busy={busy() ? "true" : undefined}
      style={{ "min-inline-size": "9rem" }}
      onClick={() => busy.set(!busy())}
    >
      {busy() ? (
        <>
          <Spinner class="lu-spinner" label="" />
          Saving…
        </>
      ) : (
        "Save changes"
      )}
    </Button>
  );
}
```

## Anatomy

```tsx
<Spinner />
```

| Part      | Renders                                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `Spinner` | `<span role="status">` containing a visually-hidden label span (or `aria-hidden="true"` when decorative). |

`Spinner` renders phrasing content (`<span>`), so it is valid inside `<button>`, `<label>`, and
`<p>` as well as standalone.

## Headless

```ts
import { Spinner } from "@lumiose/ui"; // or "@lumiose/ui/spinner"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/spinner.css` entry sets the inline layout and visually hides the status label.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-spinner` on `Spinner`. It inherits `currentColor` and sizes
itself to `1em` so it fits buttons and inputs automatically; add `data-size="sm"`, `data-size="md"`,
or `data-size="lg"` for fixed standalone sizes (`0.875rem`, `1.25rem`, `1.75rem`).

- **Reduced motion** (`prefers-reduced-motion: reduce`): stops rotating and switches to a static
  dotted ring with a solid top arc.
- **Forced colours** (`forced-colors: active`): keeps `Highlight` and `CanvasText` arcs visible via
  `forced-color-adjust: none`.

**With your own CSS**, use the structural CSS (`lu.core`) to keep the status label
visually hidden, then draw the indicator on your class:

```css
.spinner {
  inline-size: 1rem;
  block-size: 1rem;
}
.spinner::before {
  content: "";
  inline-size: 100%;
  block-size: 100%;
  border: 2px solid color-mix(in srgb, currentColor 25%, transparent);
  border-block-start-color: currentColor;
  border-radius: 50%;
}
```

## Keyboard and focus

A spinner is a passive status indicator: it takes no focus and has no keyboard interaction.

## Without JavaScript

Fully: `Spinner` renders its `<span role="status">` and visually-hidden label in server HTML with
no client script.

> **Browser support:** Standard `<span>`, `role="status"`, CSS animations, `prefers-reduced-motion`, and `forced-colors`:
> every modern browser.

## Related

- [Progress](progress.md): determinate (or indeterminate) `<progress>` bar with a numeric value.
- [Alert](alert.md): persistent inline status banner or callout.
- [Button](button.md): combine with `<Spinner label="" />` for loading actions.

## API

### Spinner

| Prop    | Type     | Default     |                                                                                                                                                      |
| ------- | -------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label` | `string` | `"Loading"` | Uses the page's language by default. Override it with `lang` (`"es"` → `"Cargando"`) or supply your own text. Pass `""` beside visible loading text. |

Every other `<span>` prop passes through: `class`, `style`, `id`, `lang`, `aria-*`, `data-*`.

When `label=""` (with no `aria-label` or `aria-labelledby`) or `aria-hidden="true"` is passed, the
spinner marks itself decorative and omits `role="status"` so surrounding text (such as a button's
label) is not announced twice. For an icon-only loading button, put `aria-label` on the button and
`label=""` on the `Spinner` inside it (`role="status"` does not reliably name a parent button).
