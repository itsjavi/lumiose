# Spinner

> Spinner shows that work is still in progress. Use it alone or inside a button or field.

## Examples

```sh
npx lumiose ui add spinner
```

```tsx check
import { Button } from "#/components/ui/button.tsx";
import { Spinner } from "#/components/ui/spinner.tsx";

export function LoadingSpinner() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "1rem" }}>
      <Spinner size="sm" />
      <Spinner size="md" label="Loading workspace" />
      <Spinner size="lg" />
      <Button disabled>
        <Spinner label="" />
        Saving…
      </Button>
    </div>
  );
}
```

Add the [themed button](themed-components.md#add-components) with `npx lumiose ui add button`.

### Keep the button width steady

In an island, toggle the loading state without moving nearby controls.

```tsx check
import { Button } from "#/components/ui/button.tsx";
import { Spinner } from "#/components/ui/spinner.tsx";
import { signal } from "lumiose";

export function SpinnerButton() {
  const busy = signal(false);
  return (
    <Button
      variant="primary"
      aria-busy={busy() ? "true" : undefined}
      style={{ "min-inline-size": "9rem" }}
      onClick={() => busy.set(!busy())}
    >
      {busy() ? (
        <>
          <Spinner label="" />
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
The optional `@lumiose/ui/spinner.css` in `lu.core` sets the inline layout and visually hides the status label.

Draw the indicator on your class. The [theme](themed-components.md#import-uicss) uses `lu-spinner` for a `1em` ring in `currentColor`.
Fixed sizes are `data-size="sm"` (0.875rem), `data-size="md"` (1.25rem) and
`data-size="lg"` (1.75rem).

With reduced motion the ring stays still, dotted with a solid top arc. In forced colours,
`forced-color-adjust: none` preserves the `Highlight` and `CanvasText` arcs.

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

Spinner takes no focus and handles no keys.

## Without JavaScript

Server HTML includes the status and its visually-hidden label. Spinner needs no script.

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

The themed spinner takes `size="sm"`, `"md"` or `"lg"`. Native `<span>` props pass through, including `class`, `style`, `id`, `lang`, `aria-*`, `data-*`.

When `label=""` (with no `aria-label` or `aria-labelledby`) or `aria-hidden="true"` is passed, the
spinner marks itself decorative and omits `role="status"` so surrounding text (such as a button's
label) is not announced twice. For an icon-only loading button, put `aria-label` on the button and
`label=""` on the `Spinner` inside it (`role="status"` does not reliably name a parent button).

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Spinner` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
