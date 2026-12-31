# Alert

> A persistent inline status banner or callout: `role="status"` (`live="polite"`, the default), `role="alert"` (`live="assertive"`), or `role="note"` (`live="off"`). Distinct from ephemeral toasts; works in server HTML with no script.

## Examples

Persistent status and callout banners styled with the default theme, where each variant differs by
border weight, border style and icon silhouette:

```tsx check
import { Alert } from "@lumiose/ui";

export function StatusAlert() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(24rem, 100%)" }}>
      <Alert.Root live="off" class="lu-alert">
        <Alert.Title>Scheduled maintenance</Alert.Title>
        <Alert.Description>Read-only mode starts Sunday at 02:00 UTC.</Alert.Description>
      </Alert.Root>
      <Alert.Root live="assertive" class="lu-alert" data-variant="destructive">
        <Alert.Title>Payment failed</Alert.Title>
        <Alert.Description>Update your card to keep deployments running.</Alert.Description>
      </Alert.Root>
    </div>
  );
}
```

All four monochrome variants side by side, plus a live alert triggered in an island:

```tsx check
import { Alert, Button } from "@lumiose/ui";
import { signal } from "lumiose";

export function AlertVariants() {
  const variant = signal<"info" | "success" | "warning" | "destructive">("info");
  const copy = {
    info: { title: "Update available", body: "Version 0.9 is ready to install." },
    success: { title: "Changes saved", body: "Your workspace settings are live." },
    warning: { title: "Storage almost full", body: "Archive old builds to free space." },
    destructive: { title: "Sync failed", body: "Check your token and try again." },
  };
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(24rem, 100%)" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.5rem" }}>
        {(["info", "success", "warning", "destructive"] as const).map((name) => (
          <Button
            class="lu-button"
            data-variant={variant() === name ? "primary" : undefined}
            onClick={() => variant.set(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <Alert.Root
        live={variant() === "destructive" ? "assertive" : "polite"}
        class="lu-alert"
        data-variant={variant()}
      >
        <Alert.Title>{copy[variant()].title}</Alert.Title>
        <Alert.Description>{copy[variant()].body}</Alert.Description>
      </Alert.Root>
    </div>
  );
}
```

## Anatomy

```tsx
<Alert.Root>
  <Alert.Title />
  <Alert.Description />
</Alert.Root>
```

| Part          | Renders                                                                              |
| ------------- | ------------------------------------------------------------------------------------ |
| `Root`        | `<div role="status" aria-atomic="true">`, or `role="alert"`, or `<div role="note">`. |
| `Title`       | `<div>`, the alert's heading text without altering the page's heading outline.       |
| `Description` | `<p>`, the alert's body text.                                                        |

## Headless

```ts
import { Alert } from "@lumiose/ui"; // or "@lumiose/ui/alert"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
[Per-component entries](installation.md#import-the-stylesheets) are optional.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-alert` on `Alert.Root`. Each variant pairs a distinct border
shape with a distinct `16×16` SVG mask mark (`--lu-icon-info`, `--lu-icon-check`,
`--lu-icon-warning`, `--lu-icon-alert`), so variants stay distinguishable in monochrome, colour
blindness and forced colours:

- Default (`data-variant="info"`): 1px solid border and circle `i` mark.
- `data-variant="success"`: 4px solid inline-start bar and checkmark.
- `data-variant="warning"`: dashed border, 4px inline-start bar and triangle `!` mark.
- `data-variant="destructive"`: 2px border, 6px inline-start bar and octagon `!` mark.
- `[role="alert"]` without `data-variant`: 4px inline-start bar and octagon `!` mark.

**With your own CSS**, style `Alert.Root` through `class`, `[role="status"]`, `[role="alert"]`,
`[role="note"]`, and your own `data-variant` attributes:

```css
.alert {
  padding: 0.75rem 1rem;
  border: 1px solid currentColor;
}
.alert[role="alert"] {
  border-inline-start-width: 4px;
}
```

Alert ships no stylesheet: it needs none to work.

## Keyboard and focus

An alert is not interactive and takes no focus. Links or buttons placed inside `Alert.Root` stay in
the normal tab order.

## Without JavaScript

Fully: `Alert` renders semantic HTML (`role="status"`, `role="alert"`, or `role="note"`) with no
client script. Use `live="off"` for static banners present on initial page load, and `live="polite"`
or `live="assertive"` for status banners rendered in response to an action or updated in an island.

> **Browser support:** Standard HTML elements and WAI-ARIA `status`, `alert`, and `note` roles: every browser.

## Related

- [Toast](toast.md): ephemeral notices in a top-layer viewport with timers and swipe dismissal.
- [Spinner](spinner.md): inline loading indicator with `role="status"`.
- [Field](field.md): inline validation messages attached to a form control.

## API

### Alert.Root

| Prop   | Type                               | Default    |                                                                                                           |
| ------ | ---------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `live` | `"polite" \| "assertive" \| "off"` | `"polite"` | `"polite"` (`role="status"`), `"assertive"` (`role="alert"`), or `"off"` (`role="note"`, no live region). |

Every other `<div>` prop passes through: `class`, `style`, `id`, `role`, `aria-*`, `data-*`.

### Alert.Title and Alert.Description

`Alert.Title` renders a `<div>` and takes every `<div>` prop (`class`, `style`, `id`, …).
`Alert.Description` renders a `<p>` and takes every `<p>` prop. Both must render inside
`<Alert.Root>`.
