# Alert

> Alert keeps a message visible beside the content it concerns. Choose how urgently screen readers announce updates.

## Examples

```sh
npx lumiose ui add alert
```

```tsx check
import { Alert } from "#/components/ui/alert.tsx";

export function StatusAlert() {
  return (
    <div style={{ display: "grid", gap: "0.75rem", "inline-size": "min(24rem, 100%)" }}>
      <Alert.Root live="off">
        <Alert.Title>Scheduled maintenance</Alert.Title>
        <Alert.Description>Read-only mode starts Sunday at 02:00 UTC.</Alert.Description>
      </Alert.Root>
      <Alert.Root live="assertive" variant="destructive">
        <Alert.Title>Payment failed</Alert.Title>
        <Alert.Description>Update your card to keep deployments running.</Alert.Description>
      </Alert.Root>
    </div>
  );
}
```

### Announce a change

Add the [themed button](themed-components.md#add-components) with `npx lumiose ui add button`.

```tsx check
import { Alert } from "#/components/ui/alert.tsx";
import { Button } from "#/components/ui/button.tsx";
import type { AlertVariant } from "#/components/ui/alert.tsx";
import { signal } from "lumiose";

export function AlertVariants() {
  const variant = signal<AlertVariant>("info");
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
            variant={variant() === name ? "primary" : undefined}
            onClick={() => variant.set(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <Alert.Root live={variant() === "destructive" ? "assertive" : "polite"} variant={variant()}>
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
Per-component CSS is optional. Alert needs no structural rules and has no `alert.css`.

Use `class`, `[role="status"]`, `[role="alert"]`, `[role="note"]`, `[data-title]` and `[data-variant]`.
The [theme](themed-components.md#import-uicss) adds `lu-alert` to `Root`. Its borders and 16×16 SVG masks distinguish
variants in monochrome and forced colours and for readers with colour blindness.

- `data-variant="info"` has a 1px solid border and a circled i (`--lu-icon-info`).
- `data-variant="success"` has a 1px solid border and a check (`--lu-icon-check`).
- `data-variant="warning"` has a 1px dashed border and a triangle (`--lu-icon-warning`).
- `data-variant="destructive"` has a 2px solid border and an octagon (`--lu-icon-alert`).

Without `data-variant`, `[role="alert"]` gets the octagon and a 1px solid border.
Other roles get the info style. All four edges have the same width.

Set the surface, text and border separately for each status. For example, `--lu-danger`,
`--lu-danger-foreground` and `--lu-danger-border` style destructive alerts and assertive
alerts without a variant. A destructive button keeps its own colours. The same suffixes work
with `--lu-info`, `--lu-success` and `--lu-warning`. The foreground colours the title, icon
and description. Without it, descriptions stay muted. Underlined links use `--lu-link`
when set.

```css
.alert {
  padding: 0.75rem 1rem;
  border: 1px solid currentColor;
}
.alert[data-variant="warning"] {
  border-style: dashed;
}
.alert[data-variant="destructive"] {
  border-width: 2px;
}
```

## Keyboard and focus

Alert takes no focus. Links and buttons inside it keep their normal Tab order.

## Without JavaScript

Alert renders semantic HTML without a script. Use `live="off"` for a static banner present at page load.
Choose `"polite"` or `"assertive"` for messages that appear or change after an action in an island.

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

The themed root accepts `variant="info"`, `"success"`, `"warning"` or `"destructive"`.
Native `<div>` props pass through, including `class`, `style`, `id`, `role`, `aria-*`, `data-*`.

### Alert.Title and Alert.Description

Place both inside `Alert.Root`. They take all `<div>` and `<p>` props respectively.
