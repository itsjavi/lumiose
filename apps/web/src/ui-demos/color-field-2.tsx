// Generated from packages/ui/docs/color-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { ColorField } from "@lumiose/ui";

export function SwatchVariants() {
  return (
    <div style={{ display: "flex", "flex-wrap": "wrap", gap: "0.75rem", "align-items": "center" }}>
      <ColorField.Root
        name="surface"
        defaultValue="#f5a300"
        aria-label="Surface color"
        class="lu-color-field"
      >
        <ColorField.Trigger />
      </ColorField.Root>
      <ColorField.Root
        name="overlay"
        defaultValue="#2563eb"
        alpha
        colorspace="display-p3"
        aria-label="Overlay color"
        class="lu-color-field"
      >
        <ColorField.Trigger>
          <ColorField.Swatch />
          <ColorField.Value />
        </ColorField.Trigger>
      </ColorField.Root>
    </div>
  );
}
