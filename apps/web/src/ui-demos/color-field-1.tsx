// Generated from packages/ui/docs/color-field.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { ColorField } from "../../../../packages/ui/themed/color-field.tsx";
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { signal } from "lumiose";

const BRAND_PRESETS = ["#000000", "#2563eb", "#16a34a", "#f5a300", "#dc2626"];

export function AccentColorField() {
  const accent = signal("#2563eb");
  return (
    <div style={{ "inline-size": "14rem", "max-inline-size": "100%" }}>
      <Field.Root name="accent">
        <Field.Label>Accent color</Field.Label>
        <ColorField.Root bind:value={accent} presets={BRAND_PRESETS}>
          <ColorField.Trigger>
            <ColorField.Swatch />
            <ColorField.Value />
          </ColorField.Trigger>
        </ColorField.Root>
      </Field.Root>
    </div>
  );
}
